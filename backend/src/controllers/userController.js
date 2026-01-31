const userService = require('../services/userService');

async function listUsers(req, res, next) {
  try {
    const result = await userService.listUsers(req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function inviteUser(req, res, next) {
  try {
    const user = await userService.inviteUser(req.body);
    res.status(201).json({ data: user });
  } catch (error) {
    next(error);
  }
}

async function activateUser(req, res, next) {
  try {
    const result = await userService.activateUser(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function deactivateUser(req, res, next) {
  try {
    const result = await userService.deactivateUser(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function resendInvitation(req, res, next) {
  try {
    const result = await userService.resendInvitation(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listUsers,
  inviteUser,
  activateUser,
  deactivateUser,
  resendInvitation,
};
