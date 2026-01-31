const { Op } = require('sequelize');
const { User } = require('../models');
const { generateToken, generateTokenExpiry, paginate, formatPaginationResponse } = require('../utils/helpers');
const { sendInvitationEmail } = require('./mailService');

async function listUsers(query) {
  const { page, limit, offset } = paginate(query);

  const where = {};
  if (query.status) {
    where.status = query.status;
  }
  if (query.search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${query.search}%` } },
      { email: { [Op.like]: `%${query.search}%` } },
    ];
  }

  const { rows, count } = await User.findAndCountAll({
    where,
    attributes: ['id', 'name', 'email', 'role', 'status', 'createdAt'],
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });

  return formatPaginationResponse(rows, count, page, limit);
}

async function inviteUser(data) {
  const existing = await User.findOne({ where: { email: data.email } });
  if (existing) {
    throw Object.assign(new Error('User with this email already exists'), { status: 409 });
  }

  const token = generateToken();
  const tokenExpires = generateTokenExpiry(168); // 7 days

  const user = await User.create({
    name: data.name,
    email: data.email,
    role: data.role || 'user',
    status: 'invited',
    invitationToken: token,
    invitationTokenExpires: tokenExpires,
  });

  await sendInvitationEmail(user, token);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
  };
}

async function activateUser(id) {
  const user = await User.findByPk(id);
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  await user.update({ status: 'active' });
  return { message: 'User activated successfully' };
}

async function deactivateUser(id) {
  const user = await User.findByPk(id);
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  await user.update({ status: 'inactive' });
  return { message: 'User deactivated successfully' };
}

async function resendInvitation(id) {
  const user = await User.findByPk(id);
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  if (user.status !== 'invited') {
    throw Object.assign(new Error('User has already set their password'), { status: 400 });
  }

  const token = generateToken();
  const tokenExpires = generateTokenExpiry(168); // 7 days

  await user.update({
    invitationToken: token,
    invitationTokenExpires: tokenExpires,
  });

  await sendInvitationEmail(user, token);

  return { message: 'Invitation resent successfully' };
}

module.exports = {
  listUsers,
  inviteUser,
  activateUser,
  deactivateUser,
  resendInvitation,
};
