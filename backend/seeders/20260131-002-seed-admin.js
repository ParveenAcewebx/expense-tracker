'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@expensetracker.com';
    const adminName = process.env.ADMIN_NAME || 'Admin User';
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      console.error('\n[SEED ERROR] ADMIN_PASSWORD env variable is required to seed admin user.\n');
      return;
    }

    // Check if admin already exists
    const [existing] = await queryInterface.sequelize.query(
      `SELECT id FROM users WHERE email = '${adminEmail}' LIMIT 1`
    );
    if (existing.length > 0) return;

    const now = new Date();
    const hashedPassword = await bcrypt.hash(adminPassword, 12);

    await queryInterface.bulkInsert('users', [
      {
        name: adminName,
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        status: 'active',
        invitation_token: null,
        invitation_token_expires: null,
        created_at: now,
        updated_at: now,
      },
    ]);

    console.log(`\n=== Admin user created ===`);
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: (from ADMIN_PASSWORD env)`);
    console.log(`Status: active`);
    console.log(`===========================\n`);
  },

  async down(queryInterface) {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@expensetracker.com';
    await queryInterface.bulkDelete('users', { email: adminEmail });
  },
};
