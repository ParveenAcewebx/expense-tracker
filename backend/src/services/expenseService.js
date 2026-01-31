const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const { Expense, Category, Subcategory, User } = require('../models');
const { paginate, formatPaginationResponse } = require('../utils/helpers');

function buildWhereClause(filters, userId) {
  const where = {};

  if (userId) {
    where.userId = userId;
  }

  if (filters.startDate && filters.endDate) {
    where.date = { [Op.between]: [filters.startDate, filters.endDate] };
  } else if (filters.startDate) {
    where.date = { [Op.gte]: filters.startDate };
  } else if (filters.endDate) {
    where.date = { [Op.lte]: filters.endDate };
  }

  if (filters.categoryId) {
    where.categoryId = filters.categoryId;
  }

  if (filters.paymentMode) {
    where.paymentMode = filters.paymentMode;
  }

  if (filters.search) {
    where.title = { [Op.like]: `%${filters.search}%` };
  }

  return where;
}

function buildOrder(sortBy, sortOrder) {
  const validFields = ['date', 'cost', 'title', 'createdAt'];
  const field = validFields.includes(sortBy) ? sortBy : 'date';
  const direction = sortOrder === 'ASC' ? 'ASC' : 'DESC';
  return [[field, direction]];
}

async function listExpenses(query, userId) {
  const { page, limit, offset } = paginate(query);
  const where = buildWhereClause(query, userId);
  const order = buildOrder(query.sortBy, query.sortOrder);

  const { rows, count } = await Expense.findAndCountAll({
    where,
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name'] },
      { model: Subcategory, as: 'subcategory', attributes: ['id', 'name'] },
    ],
    order,
    limit,
    offset,
  });

  return formatPaginationResponse(rows, count, page, limit);
}

async function listAllExpenses(query) {
  const { page, limit, offset } = paginate(query);
  const where = buildWhereClause(query, null);
  const order = buildOrder(query.sortBy, query.sortOrder);

  const { rows, count } = await Expense.findAndCountAll({
    where,
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name'] },
      { model: Subcategory, as: 'subcategory', attributes: ['id', 'name'] },
      { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
    ],
    order,
    limit,
    offset,
  });

  return formatPaginationResponse(rows, count, page, limit);
}

async function getExpenseById(id, userId) {
  const expense = await Expense.findByPk(id, {
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name'] },
      { model: Subcategory, as: 'subcategory', attributes: ['id', 'name'] },
    ],
  });

  if (!expense) {
    throw Object.assign(new Error('Expense not found'), { status: 404 });
  }

  if (userId && expense.userId !== userId) {
    throw Object.assign(new Error('Access denied'), { status: 403 });
  }

  return expense;
}

async function createExpense(data, userId) {
  const expense = await Expense.create({
    ...data,
    userId,
  });

  return getExpenseById(expense.id, null);
}

async function updateExpense(id, data, userId) {
  const expense = await Expense.findByPk(id);

  if (!expense) {
    throw Object.assign(new Error('Expense not found'), { status: 404 });
  }

  if (expense.userId !== userId) {
    throw Object.assign(new Error('Access denied'), { status: 403 });
  }

  // If updating image, delete old one
  if (data.invoiceImagePath && expense.invoiceImagePath) {
    deleteImageFile(expense.invoiceImagePath);
  }

  await expense.update(data);
  return getExpenseById(id, null);
}

async function deleteExpense(id, userId) {
  const expense = await Expense.findByPk(id);

  if (!expense) {
    throw Object.assign(new Error('Expense not found'), { status: 404 });
  }

  if (expense.userId !== userId) {
    throw Object.assign(new Error('Access denied'), { status: 403 });
  }

  if (expense.invoiceImagePath) {
    deleteImageFile(expense.invoiceImagePath);
  }

  await expense.destroy();
  return { message: 'Expense deleted successfully' };
}

function deleteImageFile(imagePath) {
  try {
    const fullPath = path.join(__dirname, '../../uploads', path.basename(imagePath));
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch (err) {
    // Log but don't throw - image deletion is not critical
    console.error('Failed to delete image:', err.message);
  }
}

module.exports = {
  listExpenses,
  listAllExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
};
