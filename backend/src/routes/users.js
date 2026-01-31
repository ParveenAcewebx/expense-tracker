const { Router } = require('express');
const userController = require('../controllers/userController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/rbac');
const validate = require('../middleware/validate');
const { inviteUserValidation } = require('../validations/user');
const { ROLES } = require('../utils/constants');

const router = Router();

router.use(authenticate, authorize(ROLES.ADMIN));

router.get('/', userController.listUsers);
router.post('/invite', inviteUserValidation, validate, userController.inviteUser);
router.patch('/:id/activate', userController.activateUser);
router.patch('/:id/deactivate', userController.deactivateUser);
router.patch('/:id/resend-invite', userController.resendInvitation);

module.exports = router;
