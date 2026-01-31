const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const CategoryBudget = sequelize.define('CategoryBudget', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'categories',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    subcategoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'subcategories',
        key: 'id',
      },
      onDelete: 'SET NULL',
    },
    monthlyLimit: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  }, {
    tableName: 'category_budgets',
  });

  CategoryBudget.associate = (models) => {
    CategoryBudget.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    CategoryBudget.belongsTo(models.Category, { foreignKey: 'categoryId', as: 'category' });
    CategoryBudget.belongsTo(models.Subcategory, { foreignKey: 'subcategoryId', as: 'subcategory' });
  };

  return CategoryBudget;
};
