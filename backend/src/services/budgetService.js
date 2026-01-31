const { Op, fn, col, literal } = require('sequelize');
const { CategoryBudget, Category, Subcategory, Expense } = require('../models');

async function getUserBudgets(userId) {
  return CategoryBudget.findAll({
    where: { userId },
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: Subcategory, as: 'subcategory', attributes: ['id', 'name', 'slug'] },
    ],
    order: [['createdAt', 'DESC']],
  });
}

async function upsertBudget(userId, { categoryId, subcategoryId, monthlyLimit }) {
  const where = {
    userId,
    categoryId,
    subcategoryId: subcategoryId || null,
  };

  let budget = await CategoryBudget.findOne({ where });

  if (budget) {
    budget.monthlyLimit = monthlyLimit;
    budget.isActive = true;
    await budget.save();
  } else {
    budget = await CategoryBudget.create({
      userId,
      categoryId,
      subcategoryId: subcategoryId || null,
      monthlyLimit,
    });
  }

  return CategoryBudget.findByPk(budget.id, {
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: Subcategory, as: 'subcategory', attributes: ['id', 'name', 'slug'] },
    ],
  });
}

async function updateBudget(id, userId, { monthlyLimit }) {
  const budget = await CategoryBudget.findByPk(id);
  if (!budget) {
    const err = new Error('Budget not found');
    err.status = 404;
    throw err;
  }
  if (budget.userId !== userId) {
    const err = new Error('Not authorized');
    err.status = 403;
    throw err;
  }

  budget.monthlyLimit = monthlyLimit;
  await budget.save();

  return CategoryBudget.findByPk(budget.id, {
    include: [
      { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: Subcategory, as: 'subcategory', attributes: ['id', 'name', 'slug'] },
    ],
  });
}

async function deleteBudget(id, userId) {
  const budget = await CategoryBudget.findByPk(id);
  if (!budget) {
    const err = new Error('Budget not found');
    err.status = 404;
    throw err;
  }
  if (budget.userId !== userId) {
    const err = new Error('Not authorized');
    err.status = 403;
    throw err;
  }
  await budget.destroy();
}

function getCurrentMonthRange() {
  const now = new Date();
  const start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const end = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  return { start, end };
}

async function getBudgetStatus(userId) {
  const budgets = await getUserBudgets(userId);
  const { start, end } = getCurrentMonthRange();

  const results = await Promise.all(
    budgets.map(async (budget) => {
      const where = {
        userId,
        categoryId: budget.categoryId,
        date: { [Op.between]: [start, end] },
      };
      if (budget.subcategoryId) {
        where.subcategoryId = budget.subcategoryId;
      }

      const result = await Expense.findOne({
        where,
        attributes: [[fn('COALESCE', fn('SUM', col('cost')), 0), 'totalSpent']],
        raw: true,
      });

      const spent = parseFloat(result.totalSpent) || 0;
      const limit = parseFloat(budget.monthlyLimit);
      const percentage = limit > 0 ? Math.round((spent / limit) * 100) : 0;

      let status = 'ok';
      if (percentage >= 100) status = 'exceeded';
      else if (percentage >= 80) status = 'warning';

      return {
        id: budget.id,
        categoryId: budget.categoryId,
        subcategoryId: budget.subcategoryId,
        category: budget.category,
        subcategory: budget.subcategory,
        monthlyLimit: limit,
        spent,
        percentage,
        status,
        isActive: budget.isActive,
      };
    })
  );

  return results;
}

async function checkBudgetForExpense(userId, categoryId, subcategoryId, cost, excludeExpenseId) {
  const warnings = [];
  const { start, end } = getCurrentMonthRange();

  // Check category-level budget
  const categoryBudget = await CategoryBudget.findOne({
    where: { userId, categoryId, subcategoryId: null, isActive: true },
    include: [{ model: Category, as: 'category', attributes: ['name'] }],
  });

  if (categoryBudget) {
    const where = {
      userId,
      categoryId,
      date: { [Op.between]: [start, end] },
    };
    if (excludeExpenseId) {
      where.id = { [Op.ne]: excludeExpenseId };
    }

    const result = await Expense.findOne({
      where,
      attributes: [[fn('COALESCE', fn('SUM', col('cost')), 0), 'totalSpent']],
      raw: true,
    });

    const currentSpent = parseFloat(result.totalSpent) || 0;
    const projectedTotal = currentSpent + parseFloat(cost);
    const limit = parseFloat(categoryBudget.monthlyLimit);

    if (projectedTotal > limit) {
      warnings.push({
        type: 'category',
        categoryName: categoryBudget.category.name,
        limit,
        currentSpent,
        projectedTotal,
        overBy: Math.round((projectedTotal - limit) * 100) / 100,
      });
    }
  }

  // Check subcategory-level budget
  if (subcategoryId) {
    const subBudget = await CategoryBudget.findOne({
      where: { userId, categoryId, subcategoryId, isActive: true },
      include: [
        { model: Category, as: 'category', attributes: ['name'] },
        { model: Subcategory, as: 'subcategory', attributes: ['name'] },
      ],
    });

    if (subBudget) {
      const where = {
        userId,
        categoryId,
        subcategoryId,
        date: { [Op.between]: [start, end] },
      };
      if (excludeExpenseId) {
        where.id = { [Op.ne]: excludeExpenseId };
      }

      const result = await Expense.findOne({
        where,
        attributes: [[fn('COALESCE', fn('SUM', col('cost')), 0), 'totalSpent']],
        raw: true,
      });

      const currentSpent = parseFloat(result.totalSpent) || 0;
      const projectedTotal = currentSpent + parseFloat(cost);
      const limit = parseFloat(subBudget.monthlyLimit);

      if (projectedTotal > limit) {
        warnings.push({
          type: 'subcategory',
          categoryName: subBudget.category.name,
          subcategoryName: subBudget.subcategory.name,
          limit,
          currentSpent,
          projectedTotal,
          overBy: Math.round((projectedTotal - limit) * 100) / 100,
        });
      }
    }
  }

  return warnings;
}

module.exports = {
  getUserBudgets,
  upsertBudget,
  updateBudget,
  deleteBudget,
  getBudgetStatus,
  checkBudgetForExpense,
};
