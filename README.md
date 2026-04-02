# FinanceIQ — Finance Data Processing & Access Control Dashboard

A production-quality MERN stack application for managing financial records with role-based access control, analytics dashboards, and secure JWT authentication.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Recharts, Axios, react-hot-toast |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (Bearer tokens) |
| Validation | express-validator |
| Styling | Custom CSS Modules (dark theme) |

---

## Project Structure

```
finance-dashboard/
├── backend/
│   └── src/
│       ├── config/
│       │   └── database.js          # MongoDB connection
│       ├── controllers/
│       │   ├── authController.js    # Register, Login, Me
│       │   ├── userController.js    # List, Role, Status
│       │   ├── recordController.js  # CRUD records
│       │   └── analyticsController.js
│       ├── middlewares/
│       │   ├── auth.js              # authenticate + authorize()
│       │   ├── validate.js          # express-validator error collector
│       │   └── errorHandler.js      # Centralized error handling
│       ├── models/
│       │   ├── User.js              # User schema + bcrypt
│       │   └── Record.js            # Record schema + soft delete
│       ├── routes/
│       │   ├── auth.js
│       │   ├── users.js
│       │   ├── records.js
│       │   └── analytics.js
│       ├── services/
│       │   ├── authService.js       # Business logic: auth
│       │   ├── userService.js       # Business logic: users
│       │   ├── recordService.js     # Business logic: records
│       │   └── analyticsService.js  # Aggregation pipelines
│       ├── utils/
│       │   ├── logger.js
│       │   ├── apiResponse.js
│       │   └── seeder.js
│       ├── app.js
│       └── server.js
│
└── frontend/
    └── src/
        ├── api/
        │   ├── index.js             # Axios instance + interceptors
        │   └── modules.js           # Per-resource API functions
        ├── context/
        │   └── AuthContext.jsx      # Auth state + login/logout
        ├── hooks/
        │   └── index.js             # useFetch, useDebounce
        ├── components/
        │   ├── Layout.jsx
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── StatCard.jsx
        │   ├── Modal.jsx
        │   └── Pagination.jsx
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── Dashboard.jsx        # Summary, charts, recent tx
            ├── Records.jsx          # Filtered table + CRUD modal
            └── Users.jsx            # User management (admin)
```

---

## Setup Instructions

### Prerequisites
- Node.js >= 18
- MongoDB (local or MongoDB Atlas)

---

### 1. Clone the repository

```bash
git clone <repo-url>
cd finance-dashboard
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/finance_dashboard
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

Seed the database with demo users and 50 sample records:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev      # development (nodemon)
npm start        # production
```

Backend runs at: `http://localhost:5000`

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

### 4. Demo Accounts (after seeding)

| Email | Password | Role |
|---|---|---|
| admin@demo.com | password123 | Admin |
| analyst@demo.com | password123 | Analyst |
| viewer@demo.com | password123 | Viewer |

---

## API Endpoints

### Auth — Public

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user profile |

**Register body:**
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "password123",
  "role": "viewer"
}
```

**Login body:**
```json
{
  "email": "jane@example.com",
  "password": "password123"
}
```

---

### Users — Admin only

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | List all users (paginated) |
| GET | `/api/users/:id` | Get single user |
| PATCH | `/api/users/:id/role` | Update user role |
| PATCH | `/api/users/:id/status` | Activate / deactivate user |

**Query params for GET /api/users:**
```
?page=1&limit=10&role=analyst&status=active
```

---

### Records — Analyst + Admin (read), Admin (write)

| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/api/records` | analyst, admin | List records |
| POST | `/api/records` | admin | Create record |
| PUT | `/api/records/:id` | admin | Update record |
| DELETE | `/api/records/:id` | admin | Soft delete |

**Query params for GET /api/records:**
```
?type=expense&category=Food&startDate=2024-01-01&endDate=2024-12-31&page=1&limit=12
```

**Create/Update body:**
```json
{
  "amount": 1500.00,
  "type": "income",
  "category": "Salary",
  "date": "2024-03-15",
  "note": "March salary payment"
}
```

**Available categories:**
`Salary, Freelance, Investment, Business, Rental, Food, Transport, Healthcare, Education, Entertainment, Utilities, Shopping, Insurance, Tax, Other`

---

### Analytics — All authenticated users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/analytics/summary` | Total income, expenses, net balance |
| GET | `/api/analytics/categories` | Totals grouped by category |
| GET | `/api/analytics/monthly` | 12-month income vs expense trend |
| GET | `/api/analytics/recent` | Recent transactions |

**GET /api/analytics/recent:**
```
?limit=10
```

**Example summary response:**
```json
{
  "success": true,
  "data": {
    "totalIncome": 45200.00,
    "totalExpenses": 18750.00,
    "netBalance": 26450.00
  }
}
```

---

## Role-Based Access Control

### Role Hierarchy

```
viewer < analyst < admin
```

### Permissions Matrix

| Feature | Viewer | Analyst | Admin |
|---|---|---|---|
| View dashboard & analytics | ✅ | ✅ | ✅ |
| View financial records | ❌ | ✅ | ✅ |
| Filter records | ❌ | ✅ | ✅ |
| Create records | ❌ | ❌ | ✅ |
| Edit records | ❌ | ❌ | ✅ |
| Delete records | ❌ | ❌ | ✅ |
| View user list | ❌ | ❌ | ✅ |
| Change user roles | ❌ | ❌ | ✅ |
| Activate / deactivate users | ❌ | ❌ | ✅ |

### How it's enforced

**Backend:** Every protected route uses the `authenticate` middleware (validates JWT) followed by `authorize(...roles)` which checks `req.user.role` against the allowed roles list. Unauthorized requests receive:
- `401` — missing or invalid token
- `403` — authenticated but insufficient role

**Frontend:** `ProtectedRoute` wraps pages and redirects unauthenticated users to `/login`. Role-specific pages (Records, Users) also pass a `roles` prop — users without the required role are redirected to `/dashboard`. UI elements (Add/Edit/Delete buttons) are conditionally rendered based on `isAdmin`.

---

## Data Models

### User
```js
{
  name: String,           // required
  email: String,          // unique, required
  password: String,       // bcrypt hashed, not returned in queries
  role: enum,             // viewer | analyst | admin
  status: enum,           // active | inactive
  createdAt, updatedAt    // auto timestamps
}
```

### Record
```js
{
  amount: Number,         // positive, required
  type: enum,             // income | expense
  category: String,       // required
  date: Date,             // required
  note: String,           // optional, max 500 chars
  createdBy: ObjectId,    // ref: User
  isDeleted: Boolean,     // soft delete flag (hidden from queries)
  createdAt, updatedAt
}
```

---

## Key Architecture Decisions

### MVC + Service Layer
Controllers handle HTTP request/response. Business logic lives in services. This separation makes logic testable independently of Express.

### Soft Delete
Records are never permanently removed. `isDeleted: true` is set on delete, and a Mongoose pre-find hook automatically excludes soft-deleted documents from all queries.

### MongoDB Aggregation
Analytics endpoints use aggregation pipelines rather than loading all records into JavaScript — this keeps analytics efficient even with large datasets.

### Centralized Error Handling
All unhandled errors bubble to `errorHandler.js` which maps Mongoose errors (duplicate key, validation, cast errors) to clean API responses with appropriate HTTP status codes.

### Standardized API Responses
All responses follow the same shape:
```json
{
  "success": true | false,
  "message": "...",
  "data": { ... },
  "pagination": { ... }   // paginated endpoints only
}
```

---

## Assumptions Made

1. **Role assignment on register** — The register endpoint accepts a `role` field. In a stricter production system you'd remove this and have admins assign roles separately. It's included here for demo convenience.

2. **Single JWT token** — Refresh tokens are not implemented to keep scope manageable. The access token has a 7-day expiry. Adding refresh token rotation would be a natural next step.

3. **Soft delete only** — Records are never hard deleted. This preserves audit history and supports potential recovery features.

4. **Category is a string** — Categories are validated on the frontend via a dropdown but stored as a plain string in MongoDB (not an enum). This allows custom categories to be added without a schema migration.

5. **All analytics are global** — Analytics show data across all users. A per-user analytics filter could be added as an enhancement.

---

## Environment Variables Reference

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | 5000 | Backend server port |
| `MONGODB_URI` | Yes | — | MongoDB connection string |
| `JWT_SECRET` | Yes | — | Secret for signing JWTs |
| `JWT_EXPIRES_IN` | No | 7d | JWT expiry duration |
| `NODE_ENV` | No | development | Enables production optimizations |
| `CLIENT_URL` | No | http://localhost:3000 | CORS allowed origin |
| `REACT_APP_API_URL` | No | http://localhost:5000/api | Frontend API base URL |
