const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
};

const USER_STATUS = {
  INVITED: 'invited',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

const PAYMENT_MODES = ['cash', 'card', 'upi', 'bank_transfer'];

const PAYMENT_MODE_LABELS = {
  cash: 'Cash',
  card: 'Card',
  upi: 'UPI',
  bank_transfer: 'Bank Transfer',
};

module.exports = {
  ROLES,
  USER_STATUS,
  PAYMENT_MODES,
  PAYMENT_MODE_LABELS,
};
