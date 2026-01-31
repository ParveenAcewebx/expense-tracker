const { Op } = require('sequelize');
const { sequelize, Expense, Category } = require('../models');

function buildDateFilter(startDate, endDate) {
  const where = {};
  if (startDate && endDate) {
    where.date = { [Op.between]: [startDate, endDate] };
  } else if (startDate) {
    where.date = { [Op.gte]: startDate };
  } else if (endDate) {
    where.date = { [Op.lte]: endDate };
  }
  return where;
}

async function getSummary({ startDate, endDate, userId }) {
  const where = { ...buildDateFilter(startDate, endDate) };
  if (userId) where.userId = userId;

  const result = await Expense.findOne({
    where,
    attributes: [
      [sequelize.fn('SUM', sequelize.col('cost')), 'totalExpenses'],
      [sequelize.fn('COUNT', sequelize.col('Expense.id')), 'totalCount'],
      [sequelize.fn('AVG', sequelize.col('cost')), 'averageExpense'],
      [sequelize.fn('MAX', sequelize.col('cost')), 'maxExpense'],
      [sequelize.fn('MIN', sequelize.col('cost')), 'minExpense'],
    ],
    raw: true,
  });

  return {
    totalExpenses: parseFloat(result.totalExpenses) || 0,
    totalCount: parseInt(result.totalCount, 10) || 0,
    averageExpense: parseFloat(result.averageExpense) || 0,
    maxExpense: parseFloat(result.maxExpense) || 0,
    minExpense: parseFloat(result.minExpense) || 0,
  };
}

async function getByCategory({ startDate, endDate, userId }) {
  const where = { ...buildDateFilter(startDate, endDate) };
  if (userId) where.userId = userId;

  const results = await Expense.findAll({
    where,
    attributes: [
      'categoryId',
      [sequelize.fn('SUM', sequelize.col('cost')), 'total'],
      [sequelize.fn('COUNT', sequelize.col('Expense.id')), 'count'],
    ],
    include: [
      { model: Category, as: 'category', attributes: ['name'] },
    ],
    group: ['categoryId', 'category.id', 'category.name'],
    order: [[sequelize.fn('SUM', sequelize.col('cost')), 'DESC']],
    raw: true,
    nest: true,
  });

  return results.map((r) => ({
    categoryId: r.categoryId,
    categoryName: r.category.name,
    total: parseFloat(r.total) || 0,
    count: parseInt(r.count, 10) || 0,
  }));
}

async function getByPaymentMode({ startDate, endDate, userId }) {
  const where = { ...buildDateFilter(startDate, endDate) };
  if (userId) where.userId = userId;

  const results = await Expense.findAll({
    where,
    attributes: [
      'paymentMode',
      [sequelize.fn('SUM', sequelize.col('cost')), 'total'],
      [sequelize.fn('COUNT', sequelize.col('Expense.id')), 'count'],
    ],
    group: ['paymentMode'],
    order: [[sequelize.fn('SUM', sequelize.col('cost')), 'DESC']],
    raw: true,
  });

  return results.map((r) => ({
    paymentMode: r.paymentMode,
    total: parseFloat(r.total) || 0,
    count: parseInt(r.count, 10) || 0,
  }));
}

async function getMonthlyTrend({ startDate, endDate, userId }) {
  const where = { ...buildDateFilter(startDate, endDate) };
  if (userId) where.userId = userId;

  const results = await Expense.findAll({
    where,
    attributes: [
      [sequelize.fn('YEAR', sequelize.col('date')), 'year'],
      [sequelize.fn('MONTH', sequelize.col('date')), 'month'],
      [sequelize.fn('SUM', sequelize.col('cost')), 'total'],
      [sequelize.fn('COUNT', sequelize.col('Expense.id')), 'count'],
    ],
    group: [
      sequelize.fn('YEAR', sequelize.col('date')),
      sequelize.fn('MONTH', sequelize.col('date')),
    ],
    order: [
      [sequelize.fn('YEAR', sequelize.col('date')), 'ASC'],
      [sequelize.fn('MONTH', sequelize.col('date')), 'ASC'],
    ],
    raw: true,
  });

  const monthNames = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return results.map((r) => ({
    year: parseInt(r.year, 10),
    month: parseInt(r.month, 10),
    monthName: monthNames[parseInt(r.month, 10)],
    label: `${monthNames[parseInt(r.month, 10)]} ${r.year}`,
    total: parseFloat(r.total) || 0,
    count: parseInt(r.count, 10) || 0,
  }));
}

async function getCategoryDetail({ startDate, endDate, userId }) {
  const where = { ...buildDateFilter(startDate, endDate) };
  if (userId) where.userId = userId;

  const { Subcategory } = require('../models');

  const results = await Expense.findAll({
    where,
    attributes: [
      'categoryId',
      'subcategoryId',
      [sequelize.fn('SUM', sequelize.col('cost')), 'total'],
      [sequelize.fn('COUNT', sequelize.col('Expense.id')), 'count'],
      [sequelize.fn('AVG', sequelize.col('cost')), 'avg'],
      [sequelize.fn('MAX', sequelize.col('cost')), 'max'],
      [sequelize.fn('MIN', sequelize.col('cost')), 'min'],
    ],
    include: [
      { model: Category, as: 'category', attributes: ['name'] },
      { model: Subcategory, as: 'subcategory', attributes: ['name'] },
    ],
    group: ['categoryId', 'subcategoryId', 'category.id', 'category.name', 'subcategory.id', 'subcategory.name'],
    order: [
      [sequelize.fn('SUM', sequelize.col('cost')), 'DESC'],
    ],
    raw: true,
    nest: true,
  });

  // Group subcategories under their parent category
  const catMap = {};
  for (const r of results) {
    if (!catMap[r.categoryId]) {
      catMap[r.categoryId] = {
        categoryId: r.categoryId,
        categoryName: r.category.name,
        total: 0,
        count: 0,
        subcategories: [],
      };
    }
    const cat = catMap[r.categoryId];
    const rowTotal = parseFloat(r.total) || 0;
    const rowCount = parseInt(r.count, 10) || 0;
    cat.total += rowTotal;
    cat.count += rowCount;
    cat.subcategories.push({
      subcategoryId: r.subcategoryId,
      subcategoryName: r.subcategory?.name || 'Uncategorized',
      total: rowTotal,
      count: rowCount,
      avg: parseFloat(r.avg) || 0,
      max: parseFloat(r.max) || 0,
      min: parseFloat(r.min) || 0,
    });
  }

  return Object.values(catMap).sort((a, b) => b.total - a.total);
}

async function getItemwise({ startDate, endDate, userId, categoryId, paymentMode, page = 1, limit = 50 }) {
  const where = { ...buildDateFilter(startDate, endDate) };
  if (userId) where.userId = userId;
  if (categoryId) where.categoryId = categoryId;
  if (paymentMode) where.paymentMode = paymentMode;

  const { Subcategory, User } = require('../models');
  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

  const { rows, count } = await Expense.findAndCountAll({
    where,
    include: [
      { model: Category, as: 'category', attributes: ['name'] },
      { model: Subcategory, as: 'subcategory', attributes: ['name'] },
      { model: User, as: 'user', attributes: ['name'] },
    ],
    order: [['date', 'DESC'], ['cost', 'DESC']],
    limit: parseInt(limit, 10),
    offset,
  });

  return {
    data: rows,
    pagination: {
      total: count,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      totalPages: Math.ceil(count / parseInt(limit, 10)),
    },
  };
}

async function getDailyTrend({ startDate, endDate, userId }) {
  const where = { ...buildDateFilter(startDate, endDate) };
  if (userId) where.userId = userId;

  const results = await Expense.findAll({
    where,
    attributes: [
      'date',
      [sequelize.fn('SUM', sequelize.col('cost')), 'total'],
      [sequelize.fn('COUNT', sequelize.col('Expense.id')), 'count'],
    ],
    group: ['date'],
    order: [['date', 'ASC']],
    raw: true,
  });

  return results.map((r) => ({
    date: r.date,
    total: parseFloat(r.total) || 0,
    count: parseInt(r.count, 10) || 0,
  }));
}

module.exports = {
  getSummary,
  getByCategory,
  getByPaymentMode,
  getMonthlyTrend,
  getCategoryDetail,
  getItemwise,
  getDailyTrend,
};
