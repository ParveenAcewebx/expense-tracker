const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { User } = require('../models');
const env = require('../config/env');
const { generateToken, generateTokenExpiry } = require('../utils/helpers');
const { sendResetPasswordEmail } = require('./mailService');

function generateJWT(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

async function login(email, password) {
  const user = await User.findOne({ where: { email } });

  if (!user) {
    throw Object.assign(new Error('Invalid email or password'), { status: 401 });
  }

  if (user.status === 'inactive') {
    throw Object.assign(new Error('Account is deactivated. Contact admin.'), { status: 403 });
  }

  if (user.status === 'invited' || !user.password) {
    throw Object.assign(new Error('Please set your password first using the invitation link'), { status: 403 });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw Object.assign(new Error('Invalid email or password'), { status: 401 });
  }

  const token = generateJWT(user);
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

async function setPassword(token, password) {
  const user = await User.findOne({
    where: {
      invitationToken: token,
      invitationTokenExpires: { [Op.gt]: new Date() },
    },
  });

  if (!user) {
    throw Object.assign(new Error('Invalid or expired invitation token'), { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await user.update({
    password: hashedPassword,
    status: 'active',
    invitationToken: null,
    invitationTokenExpires: null,
  });

  const jwtToken = generateJWT(user);
  return {
    token: jwtToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

async function forgotPassword(email) {
  const user = await User.findOne({ where: { email } });

  // Always return success to prevent email enumeration
  if (!user || user.status === 'inactive') {
    return;
  }

  const token = generateToken();
  const expires = generateTokenExpiry(1); // 1 hour

  await user.update({
    resetToken: token,
    resetTokenExpires: expires,
  });

  await sendResetPasswordEmail(user, token);
}

async function resetPassword(token, password) {
  const user = await User.findOne({
    where: {
      resetToken: token,
      resetTokenExpires: { [Op.gt]: new Date() },
    },
  });

  if (!user) {
    throw Object.assign(new Error('Invalid or expired reset token'), { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await user.update({
    password: hashedPassword,
    status: 'active',
    resetToken: null,
    resetTokenExpires: null,
  });

  return { message: 'Password reset successfully' };
}

async function changePassword(userId, currentPassword, newPassword) {
  const user = await User.findByPk(userId);

  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    throw Object.assign(new Error('Current password is incorrect'), { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);
  await user.update({ password: hashedPassword });

  return { message: 'Password changed successfully' };
}

async function getCurrentUser(userId) {
  const user = await User.findByPk(userId, {
    attributes: ['id', 'name', 'email', 'role', 'status'],
  });

  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  return user;
}

module.exports = {
  login,
  setPassword,
  forgotPassword,
  resetPassword,
  changePassword,
  getCurrentUser,
};
