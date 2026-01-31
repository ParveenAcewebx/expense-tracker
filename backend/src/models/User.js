const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    role: {
      type: DataTypes.ENUM('admin', 'user'),
      defaultValue: 'user',
    },
    status: {
      type: DataTypes.ENUM('invited', 'active', 'inactive'),
      defaultValue: 'invited',
    },
    invitationToken: {
      type: DataTypes.STRING(255),
    },
    invitationTokenExpires: {
      type: DataTypes.DATE,
    },
    resetToken: {
      type: DataTypes.STRING(255),
    },
    resetTokenExpires: {
      type: DataTypes.DATE,
    },
  }, {
    tableName: 'users',
  });

  User.associate = (models) => {
    User.hasMany(models.Expense, { foreignKey: 'userId', as: 'expenses' });
    User.hasMany(models.CategoryBudget, { foreignKey: 'userId', as: 'categoryBudgets' });
  };

  return User;
};
