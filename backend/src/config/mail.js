const nodemailer = require('nodemailer');
const env = require('./env');

let transporter;

if (env.mail.host && env.mail.user) {
  transporter = nodemailer.createTransport({
    host: env.mail.host,
    port: env.mail.port,
    secure: env.mail.port === 465,
    auth: {
      user: env.mail.user,
      pass: env.mail.password,
    },
  });
} else {
  // Use a test account in development when no SMTP configured
  transporter = {
    sendMail: async (options) => {
      console.log('--- EMAIL (no SMTP configured) ---');
      console.log('To:', options.to);
      console.log('Subject:', options.subject);
      console.log('Body:', options.html || options.text);
      console.log('--- END EMAIL ---');
      return { messageId: 'dev-no-smtp' };
    },
  };
}

module.exports = transporter;
