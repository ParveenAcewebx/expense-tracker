const { Router } = require('express');
const categoryController = require('../controllers/categoryController');
const authenticate = require('../middleware/auth');

const router = Router();

router.get('/', authenticate, categoryController.getAllCategories);
router.get('/all', authenticate, categoryController.getCategoriesWithSubcategories);
router.get('/:id/subcategories', authenticate, categoryController.getSubcategories);

module.exports = router;
