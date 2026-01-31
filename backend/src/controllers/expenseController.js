const expenseService = require('../services/expenseService');

async function listExpenses(req, res, next) {
  try {
    const result = await expenseService.listExpenses(req.query, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getExpense(req, res, next) {
  try {
    const expense = await expenseService.getExpenseById(req.params.id, req.user.id);
    res.json({ data: expense });
  } catch (error) {
    next(error);
  }
}

async function createExpense(req, res, next) {
  try {
    const data = { ...req.body };
    if (req.file) {
      data.invoiceImagePath = `/uploads/${req.file.filename}`;
    }
    const expense = await expenseService.createExpense(data, req.user.id);
    res.status(201).json({ data: expense });
  } catch (error) {
    next(error);
  }
}

async function updateExpense(req, res, next) {
  try {
    const data = { ...req.body };
    if (req.file) {
      data.invoiceImagePath = `/uploads/${req.file.filename}`;
    }
    const expense = await expenseService.updateExpense(req.params.id, data, req.user.id);
    res.json({ data: expense });
  } catch (error) {
    next(error);
  }
}

async function deleteExpense(req, res, next) {
  try {
    const result = await expenseService.deleteExpense(req.params.id, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function listAllExpenses(req, res, next) {
  try {
    const result = await expenseService.listAllExpenses(req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  listAllExpenses,
};
