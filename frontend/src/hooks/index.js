/**
 * ============================================================
 * CUSTOM HOOKS
 * ============================================================
 *
 * What are custom hooks?
 * Custom hooks are reusable functions that use React's built-in
 * hooks (useState, useEffect, etc.) to share logic between components.
 * They always start with the word "use" — that's a React convention.
 *
 * This file exports two hooks:
 *   1. useFetch  — Fetches data from the API with loading/error states
 *   2. useDebounce — Delays a value update (useful for search inputs)
 * ============================================================
 */

import { useState, useEffect, useCallback } from 'react';

/**
 * useFetch — Generic data fetching hook.
 *
 * This hook handles the common pattern of:
 *   1. Start loading
 *   2. Call an API
 *   3. Set the data OR set an error
 *   4. Stop loading
 *
 * It also provides a `refetch` function to re-fetch the data manually
 * (e.g., after creating or deleting a record).
 *
 * @param {Function} fetchFunction — A function that returns an API call (e.g., () => recordsAPI.getAll())
 * @param {Array} dependencies — When any value in this array changes, the data is re-fetched
 *
 * @returns {Object} — { data, loading, error, refetch }
 *
 * Usage example:
 *   const { data, loading, error, refetch } = useFetch(
 *     () => recordsAPI.getAll({ page: 1 }),
 *     [page]  // re-fetch when 'page' changes
 *   );
 */
export function useFetch(fetchFunction, dependencies = []) {
  // State to store the fetched data (starts as null = no data yet)
  const [data, setData] = useState(null);

  // State to track whether the API call is in progress
  const [loading, setLoading] = useState(true);

  // State to store any error message if the API call fails
  const [error, setError] = useState(null);

  // The actual function that performs the API call.
  // useCallback ensures this function is only recreated when
  // the dependencies change (not on every render).
  const execute = useCallback(async () => {
    // Step 1: Reset the state before fetching
    setLoading(true);
    setError(null);

    try {
      // Step 2: Call the API function passed by the component
      const response = await fetchFunction();

      // Step 3a: Success! Store the full response body.
      // Our backend sends two response shapes:
      //   sendSuccess:   { success, message, data: { ...actualData } }
      //   sendPaginated: { success, message, data: [...records], pagination: {...} }
      // We store the entire response body (response.data) so that
      // pages can access both .data and .pagination when needed.
      setData(response.data);
    } catch (err) {
      // Step 3b: Error! Extract the error message.
      // Try to use the backend's error message, or fall back to a generic one.
      const errorMessage = err.response?.data?.message || 'Something went wrong';
      setError(errorMessage);
    } finally {
      // Step 4: Always stop loading, whether it succeeded or failed.
      setLoading(false);
    }
  }, dependencies); // eslint-disable-line

  // Automatically run the fetch function whenever `execute` changes.
  // This happens on initial mount AND whenever the dependencies change.
  useEffect(() => {
    execute();
  }, [execute]);

  // Return the state and the refetch function.
  // Components can use `refetch` to manually re-fetch data after mutations.
  return { data, loading, error, refetch: execute };
}

/**
 * useDebounce — Delays updating a value until the user stops changing it.
 *
 * This is useful for search/filter inputs where you don't want to
 * make an API call on every single keystroke. Instead, it waits
 * until the user stops typing for `delay` milliseconds.
 *
 * How it works:
 *   1. User types "H" → timer starts (300ms)
 *   2. User types "He" (before 300ms) → timer resets
 *   3. User types "Hel" (before 300ms) → timer resets
 *   4. User stops typing → 300ms passes → debounced value becomes "Hel"
 *
 * @param {any} value — The value to debounce (e.g., a search input string)
 * @param {number} delay — How long to wait in milliseconds (default: 300)
 *
 * @returns {any} — The debounced value (updates after the delay)
 *
 * Usage example:
 *   const [search, setSearch] = useState('');
 *   const debouncedSearch = useDebounce(search, 300);
 *   // Use debouncedSearch for API calls instead of search
 */
export function useDebounce(value, delay = 300) {
  // State to store the debounced (delayed) value
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Start a timer that will update the debounced value after `delay` ms.
    const timer = setTimeout(() => setDebouncedValue(value), delay);

    // Cleanup function: if `value` changes before the timer fires,
    // cancel the old timer. This is what creates the "debounce" effect.
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
