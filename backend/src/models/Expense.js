const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Expense = sequelize.define('Expense', {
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
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'categories',
        key: 'id',
      },
      onDelete: 'RESTRICT',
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
    paymentMode: {
      type: DataTypes.ENUM('cash', 'card', 'upi', 'bank_transfer'),
      allowNull: false,
    },
    cost: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    invoiceImagePath: {
      type: DataTypes.STRING(500),
    },
  }, {
    tableName: 'expenses',
  });

  Expense.associate = (models) => {
    Expense.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    Expense.belongsTo(models.Category, { foreignKey: 'categoryId', as: 'category' });
    Expense.belongsTo(models.Subcategory, { foreignKey: 'subcategoryId', as: 'subcategory' });
  };

  return Expense;
};
