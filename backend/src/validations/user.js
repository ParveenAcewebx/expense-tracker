const { body } = require('express-validator');

const inviteUserValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 100 }).withMessage('Name must be 100 characters or less'),
  body('email')
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  body('role')
    .optional()
    .isIn(['admin', 'user']).withMessage('Role must be admin or user'),
];

module.exports = { inviteUserValidation };
