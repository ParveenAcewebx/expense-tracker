const { Router } = require('express');
const budgetController = require('../controllers/budgetController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');
const { upsertBudgetValidation, updateBudgetValidation } = require('../validations/budget');

const router = Router();

router.use(authenticate);

router.get('/', budgetController.listBudgets);
router.get('/status', budgetController.getBudgetStatus);
router.get('/check', budgetController.checkBudget);
router.post('/', upsertBudgetValidation, validate, budgetController.upsertBudget);
router.put('/:id', updateBudgetValidation, validate, budgetController.updateBudget);
router.delete('/:id', budgetController.deleteBudget);

module.exports = router;
