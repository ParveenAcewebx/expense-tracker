const { body } = require('express-validator');
const { PAYMENT_MODES } = require('../utils/constants');

const expenseValidation = [
  body('date')
    .notEmpty().withMessage('Date is required')
    .isDate().withMessage('Valid date is required'),
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ max: 255 }).withMessage('Title must be 255 characters or less'),
  body('categoryId')
    .notEmpty().withMessage('Category is required')
    .isInt({ min: 1 }).withMessage('Valid category is required'),
  body('subcategoryId')
    .optional({ nullable: true })
    .isInt({ min: 1 }).withMessage('Valid subcategory is required'),
  body('paymentMode')
    .notEmpty().withMessage('Payment mode is required')
    .isIn(PAYMENT_MODES).withMessage(`Payment mode must be one of: ${PAYMENT_MODES.join(', ')}`),
  body('cost')
    .notEmpty().withMessage('Cost is required')
    .isFloat({ min: 0.01 }).withMessage('Cost must be greater than 0'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Description must be 1000 characters or less'),
];

module.exports = { expenseValidation };
