const sequelize = require('../config/database');
const UserFactory = require('./User');
const CategoryFactory = require('./Category');
const SubcategoryFactory = require('./Subcategory');
const ExpenseFactory = require('./Expense');
const CategoryBudgetFactory = require('./CategoryBudget');

const User = UserFactory(sequelize);
const Category = CategoryFactory(sequelize);
const Subcategory = SubcategoryFactory(sequelize);
const Expense = ExpenseFactory(sequelize);
const CategoryBudget = CategoryBudgetFactory(sequelize);

const models = { User, Category, Subcategory, Expense, CategoryBudget };

// Set up associations
Object.values(models).forEach((model) => {
  if (model.associate) {
    model.associate(models);
  }
});

module.exports = {
  sequelize,
  ...models,
};
