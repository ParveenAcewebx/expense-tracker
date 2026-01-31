const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Category = sequelize.define('Category', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    slug: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  }, {
    tableName: 'categories',
  });

  Category.associate = (models) => {
    Category.hasMany(models.Subcategory, { foreignKey: 'categoryId', as: 'subcategories' });
    Category.hasMany(models.Expense, { foreignKey: 'categoryId', as: 'expenses' });
    Category.hasMany(models.CategoryBudget, { foreignKey: 'categoryId', as: 'categoryBudgets' });
  };

  return Category;
};
