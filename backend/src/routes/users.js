const router = require('express').Router();
const { body, param } = require('express-validator');
const ctrl = require('../controllers/userController');
const { authenticate, authorize } = require('../middlewares/auth');
const { handleValidationErrors } = require('../middlewares/validate');


router.use(authenticate, authorize('admin'));

router.get('/', ctrl.getAllUsers);
router.get('/:id', [param('id').isMongoId().withMessage('Invalid user ID')], handleValidationErrors, ctrl.getUserById);

router.patch(
  '/:id/role',
  [
    param('id').isMongoId().withMessage('Invalid user ID'),
    body('role').isIn(['viewer', 'analyst', 'admin']).withMessage('Invalid role'),
  ],
  handleValidationErrors,
  ctrl.updateUserRole
);

router.patch(
  '/:id/status',
  [
    param('id').isMongoId().withMessage('Invalid user ID'),
    body('status').isIn(['active', 'inactive']).withMessage('Invalid status'),
  ],
  handleValidationErrors,
  ctrl.updateUserStatus
);

module.exports = router;
