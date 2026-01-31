const { Router } = require('express');
const expenseController = require('../controllers/expenseController');
const reportController = require('../controllers/reportController');
const adminCategoryController = require('../controllers/adminCategoryController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const validate = require('../middleware/validate');
const { ROLES } = require('../utils/constants');
const {
  createCategoryValidation,
  updateCategoryValidation,
  createSubcategoryValidation,
  updateSubcategoryValidation,
  reorderCategoriesValidation,
} = require('../validations/category');

const router = Router();

router.use(authenticate, authorize(ROLES.ADMIN));

// Admin expenses
router.get('/expenses', expenseController.listAllExpenses);

// Admin reports
router.get('/reports/summary', reportController.getAdminSummary);
router.get('/reports/by-category', reportController.getAdminByCategory);
router.get('/reports/by-payment-mode', reportController.getAdminByPaymentMode);
router.get('/reports/monthly-trend', reportController.getAdminMonthlyTrend);
router.get('/reports/category-detail', reportController.getAdminCategoryDetail);
router.get('/reports/itemwise', reportController.getAdminItemwise);
router.get('/reports/daily-trend', reportController.getAdminDailyTrend);

// Admin category management
router.get('/categories', adminCategoryController.listCategories);
router.post('/categories', createCategoryValidation, validate, adminCategoryController.createCategory);
router.put('/categories/reorder', reorderCategoriesValidation, validate, adminCategoryController.reorderCategories);
router.put('/categories/:id', updateCategoryValidation, validate, adminCategoryController.updateCategory);
router.patch('/categories/:id/toggle-active', adminCategoryController.toggleCategoryActive);

// Admin subcategory management
router.post('/categories/:categoryId/subcategories', createSubcategoryValidation, validate, adminCategoryController.createSubcategory);
router.put('/subcategories/:id', updateSubcategoryValidation, validate, adminCategoryController.updateSubcategory);
router.patch('/subcategories/:id/toggle-active', adminCategoryController.toggleSubcategoryActive);

module.exports = router;
