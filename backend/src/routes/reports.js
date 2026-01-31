const { Router } = require('express');
const reportController = require('../controllers/reportController');
const authenticate = require('../middleware/auth');

const router = Router();

router.get('/summary', authenticate, reportController.getSummary);
router.get('/by-category', authenticate, reportController.getByCategory);
router.get('/by-payment-mode', authenticate, reportController.getByPaymentMode);
router.get('/monthly-trend', authenticate, reportController.getMonthlyTrend);
router.get('/category-detail', authenticate, reportController.getCategoryDetail);
router.get('/itemwise', authenticate, reportController.getItemwise);
router.get('/daily-trend', authenticate, reportController.getDailyTrend);

module.exports = router;
