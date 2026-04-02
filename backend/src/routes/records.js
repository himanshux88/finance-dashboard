const router = require('express').Router();
const { body, param } = require('express-validator');
const ctrl = require('../controllers/recordController');
const { authenticate, authorize } = require('../middlewares/auth');
const { handleValidationErrors } = require('../middlewares/validate');

const recordValidation = [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('note').optional().isLength({ max: 500 }).withMessage('Note cannot exceed 500 characters'),
];


router.get('/', authenticate, authorize('analyst', 'admin','viewer'), ctrl.getRecords);


router.post(
  '/',
  authenticate,
  authorize('admin'),
  recordValidation,
  handleValidationErrors,
  ctrl.createRecord
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  [param('id').isMongoId().withMessage('Invalid record ID'), ...recordValidation],
  handleValidationErrors,
  ctrl.updateRecord
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  [param('id').isMongoId().withMessage('Invalid record ID')],
  handleValidationErrors,
  ctrl.deleteRecord
);

module.exports = router;
