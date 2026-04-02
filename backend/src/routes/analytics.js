const router = require('express').Router();
const ctrl = require('../controllers/analyticsController');
const { authenticate } = require('../middlewares/auth');


router.use(authenticate);

router.get('/summary', ctrl.getSummary);
router.get('/categories', ctrl.getCategoryBreakdown);
router.get('/monthly', ctrl.getMonthlyTrends);
router.get('/recent', ctrl.getRecentTransactions);

module.exports = router;
