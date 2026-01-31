const fs = require('fs');
const path = require('path');
const transporter = require('../config/mail');
const env = require('../config/env');
const logger = require('../utils/logger');

function loadTemplate(templateName, variables) {
  const filePath = path.join(__dirname, '../../templates', `${templateName}.html`);
  let html = fs.readFileSync(filePath, 'utf-8');
  for (const [key, value] of Object.entries(variables)) {
    html = html.replace(new RegExp(`{{${key}}}`, 'g'), value);
  }
  return html;
}

async function sendInvitationEmail(user, token) {
  const link = `${env.frontendUrl}/set-password?token=${token}`;
  const html = loadTemplate('invitation', { name: user.name, link });

  try {
    await transporter.sendMail({
      from: env.mail.from,
      to: user.email,
      subject: 'You\'re Invited to Expense Tracker',
      html,
    });
    logger.info(`Invitation email sent to ${user.email}`);
  } catch (error) {
    logger.error(`Failed to send invitation email to ${user.email}:`, error.message);
    throw error;
  }
}

async function sendResetPasswordEmail(user, token) {
  const link = `${env.frontendUrl}/reset-password?token=${token}`;
  const html = loadTemplate('reset-password', { name: user.name, link });

  try {
    await transporter.sendMail({
      from: env.mail.from,
      to: user.email,
      subject: 'Reset Your Password - Expense Tracker',
      html,
    });
    logger.info(`Reset password email sent to ${user.email}`);
  } catch (error) {
    logger.error(`Failed to send reset email to ${user.email}:`, error.message);
    throw error;
  }
}

module.exports = {
  sendInvitationEmail,
  sendResetPasswordEmail,
};
