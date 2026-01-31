const budgetService = require('../services/budgetService');

async function listBudgets(req, res, next) {
  try {
    const budgets = await budgetService.getUserBudgets(req.user.id);
    res.json({ data: budgets });
  } catch (err) {
    next(err);
  }
}

async function upsertBudget(req, res, next) {
  try {
    const { categoryId, subcategoryId, monthlyLimit } = req.body;
    const budget = await budgetService.upsertBudget(req.user.id, {
      categoryId,
      subcategoryId,
      monthlyLimit,
    });
    res.status(201).json({ data: budget });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
}

async function updateBudget(req, res, next) {
  try {
    const { monthlyLimit } = req.body;
    const budget = await budgetService.updateBudget(req.params.id, req.user.id, { monthlyLimit });
    res.json({ data: budget });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
}

async function deleteBudget(req, res, next) {
  try {
    await budgetService.deleteBudget(req.params.id, req.user.id);
    res.json({ message: 'Budget deleted' });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ error: err.message });
    next(err);
  }
}

async function getBudgetStatus(req, res, next) {
  try {
    const status = await budgetService.getBudgetStatus(req.user.id);
    res.json({ data: status });
  } catch (err) {
    next(err);
  }
}

async function checkBudget(req, res, next) {
  try {
    const { categoryId, subcategoryId, cost, excludeExpenseId } = req.query;
    if (!categoryId || !cost) {
      return res.status(400).json({ error: 'categoryId and cost are required' });
    }
    const warnings = await budgetService.checkBudgetForExpense(
      req.user.id,
      parseInt(categoryId),
      subcategoryId ? parseInt(subcategoryId) : null,
      parseFloat(cost),
      excludeExpenseId ? parseInt(excludeExpenseId) : null
    );
    res.json({ data: warnings });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listBudgets,
  upsertBudget,
  updateBudget,
  deleteBudget,
  getBudgetStatus,
  checkBudget,
};
