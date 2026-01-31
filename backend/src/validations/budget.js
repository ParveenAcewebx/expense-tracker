const { body } = require('express-validator');

const upsertBudgetValidation = [
  body('categoryId')
    .notEmpty().withMessage('Category is required')
    .isInt({ min: 1 }).withMessage('Valid category is required'),
  body('subcategoryId')
    .optional({ nullable: true })
    .isInt({ min: 1 }).withMessage('Valid subcategory is required'),
  body('monthlyLimit')
    .notEmpty().withMessage('Monthly limit is required')
    .isFloat({ min: 0.01 }).withMessage('Monthly limit must be greater than 0'),
];

const updateBudgetValidation = [
  body('monthlyLimit')
    .notEmpty().withMessage('Monthly limit is required')
    .isFloat({ min: 0.01 }).withMessage('Monthly limit must be greater than 0'),
];

module.exports = {
  upsertBudgetValidation,
  updateBudgetValidation,
};
