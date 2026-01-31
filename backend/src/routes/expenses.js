const { Router } = require('express');
const expenseController = require('../controllers/expenseController');
const authenticate = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const { expenseValidation } = require('../validations/expense');

const router = Router();

router.get('/', authenticate, expenseController.listExpenses);
router.get('/:id', authenticate, expenseController.getExpense);
router.post('/', authenticate, upload.single('invoice'), expenseValidation, validate, expenseController.createExpense);
router.put('/:id', authenticate, upload.single('invoice'), expenseValidation, validate, expenseController.updateExpense);
router.delete('/:id', authenticate, expenseController.deleteExpense);

module.exports = router;
