'use strict';

module.exports = {
  async up(queryInterface) {
    // Get admin user
    const [users] = await queryInterface.sequelize.query(
      `SELECT id FROM users WHERE role = 'admin' LIMIT 1`
    );
    if (users.length === 0) {
      console.error('[SEED] No admin user found. Run admin seeder first.');
      return;
    }
    const userId = users[0].id;

    // Get categories and subcategories
    const [categories] = await queryInterface.sequelize.query(
      `SELECT id, slug FROM categories ORDER BY id`
    );
    const [subcategories] = await queryInterface.sequelize.query(
      `SELECT id, category_id, slug FROM subcategories ORDER BY id`
    );

    const catMap = {};
    categories.forEach((c) => { catMap[c.slug] = c.id; });

    const subMap = {};
    subcategories.forEach((s) => {
      if (!subMap[s.category_id]) subMap[s.category_id] = [];
      subMap[s.category_id].push(s.id);
    });

    function pickSub(catSlug) {
      const catId = catMap[catSlug];
      const subs = subMap[catId];
      return subs ? subs[Math.floor(Math.random() * subs.length)] : null;
    }

    const now = new Date();

    // Generate 6 months of expenses (Aug 2025 - Jan 2026)
    const expenses = [
      // --- August 2025 ---
      { date: '2025-08-02', title: 'Weekly groceries', cat: 'food-dining', mode: 'upi', cost: 2350 },
      { date: '2025-08-05', title: 'Electricity bill', cat: 'utilities', mode: 'bank_transfer', cost: 1820 },
      { date: '2025-08-07', title: 'Uber to office', cat: 'transport', mode: 'upi', cost: 280 },
      { date: '2025-08-10', title: 'Movie tickets', cat: 'entertainment', mode: 'card', cost: 650 },
      { date: '2025-08-12', title: 'Lunch with team', cat: 'food-dining', mode: 'card', cost: 1450 },
      { date: '2025-08-15', title: 'Internet bill', cat: 'utilities', mode: 'bank_transfer', cost: 999 },
      { date: '2025-08-18', title: 'Fuel', cat: 'transport', mode: 'upi', cost: 3200 },
      { date: '2025-08-20', title: 'T-shirt shopping', cat: 'shopping', mode: 'card', cost: 1899 },
      { date: '2025-08-22', title: 'Doctor checkup', cat: 'healthcare', mode: 'cash', cost: 800 },
      { date: '2025-08-25', title: 'Coffee & snacks', cat: 'food-dining', mode: 'upi', cost: 320 },
      { date: '2025-08-28', title: 'Online course', cat: 'education', mode: 'card', cost: 4999 },
      { date: '2025-08-30', title: 'House repair', cat: 'housing', mode: 'cash', cost: 5500 },

      // --- September 2025 ---
      { date: '2025-09-01', title: 'Rent payment', cat: 'housing', mode: 'bank_transfer', cost: 15000 },
      { date: '2025-09-03', title: 'Groceries', cat: 'food-dining', mode: 'upi', cost: 2780 },
      { date: '2025-09-05', title: 'Netflix subscription', cat: 'entertainment', mode: 'card', cost: 649 },
      { date: '2025-09-08', title: 'Auto rickshaw', cat: 'transport', mode: 'cash', cost: 150 },
      { date: '2025-09-10', title: 'Medicine', cat: 'healthcare', mode: 'upi', cost: 560 },
      { date: '2025-09-12', title: 'Pizza dinner', cat: 'food-dining', mode: 'card', cost: 890 },
      { date: '2025-09-14', title: 'Water bill', cat: 'utilities', mode: 'bank_transfer', cost: 450 },
      { date: '2025-09-17', title: 'Gym membership', cat: 'healthcare', mode: 'card', cost: 2500 },
      { date: '2025-09-19', title: 'Birthday gift', cat: 'shopping', mode: 'upi', cost: 1200 },
      { date: '2025-09-22', title: 'Book purchase', cat: 'education', mode: 'upi', cost: 599 },
      { date: '2025-09-24', title: 'Fuel', cat: 'transport', mode: 'upi', cost: 2800 },
      { date: '2025-09-27', title: 'Takeout food', cat: 'food-dining', mode: 'cash', cost: 450 },
      { date: '2025-09-30', title: 'Phone bill', cat: 'utilities', mode: 'bank_transfer', cost: 599 },

      // --- October 2025 ---
      { date: '2025-10-01', title: 'Rent payment', cat: 'housing', mode: 'bank_transfer', cost: 15000 },
      { date: '2025-10-03', title: 'Diwali shopping', cat: 'shopping', mode: 'card', cost: 8500 },
      { date: '2025-10-05', title: 'Sweets & snacks', cat: 'food-dining', mode: 'cash', cost: 1800 },
      { date: '2025-10-07', title: 'Cab to airport', cat: 'transport', mode: 'upi', cost: 950 },
      { date: '2025-10-10', title: 'Electricity bill', cat: 'utilities', mode: 'bank_transfer', cost: 2100 },
      { date: '2025-10-12', title: 'Restaurant dinner', cat: 'food-dining', mode: 'card', cost: 2350 },
      { date: '2025-10-15', title: 'Spotify yearly', cat: 'entertainment', mode: 'card', cost: 1189 },
      { date: '2025-10-18', title: 'Groceries', cat: 'food-dining', mode: 'upi', cost: 3100 },
      { date: '2025-10-20', title: 'Donation', cat: 'other', mode: 'bank_transfer', cost: 2000 },
      { date: '2025-10-23', title: 'Parking fee', cat: 'transport', mode: 'cash', cost: 200 },
      { date: '2025-10-25', title: 'Eye checkup', cat: 'healthcare', mode: 'card', cost: 1500 },
      { date: '2025-10-28', title: 'Home supplies', cat: 'shopping', mode: 'upi', cost: 750 },
      { date: '2025-10-30', title: 'Gas bill', cat: 'utilities', mode: 'bank_transfer', cost: 680 },

      // --- November 2025 ---
      { date: '2025-11-01', title: 'Rent payment', cat: 'housing', mode: 'bank_transfer', cost: 15000 },
      { date: '2025-11-03', title: 'Weekly groceries', cat: 'food-dining', mode: 'upi', cost: 2650 },
      { date: '2025-11-06', title: 'Fuel', cat: 'transport', mode: 'upi', cost: 3000 },
      { date: '2025-11-08', title: 'Concert tickets', cat: 'entertainment', mode: 'card', cost: 3500 },
      { date: '2025-11-10', title: 'Internet bill', cat: 'utilities', mode: 'bank_transfer', cost: 999 },
      { date: '2025-11-13', title: 'Coffee catch-up', cat: 'food-dining', mode: 'upi', cost: 480 },
      { date: '2025-11-15', title: 'Winter jacket', cat: 'shopping', mode: 'card', cost: 3999 },
      { date: '2025-11-18', title: 'Dentist visit', cat: 'healthcare', mode: 'cash', cost: 2200 },
      { date: '2025-11-20', title: 'Uber rides', cat: 'transport', mode: 'upi', cost: 620 },
      { date: '2025-11-22', title: 'Lunch buffet', cat: 'food-dining', mode: 'card', cost: 1100 },
      { date: '2025-11-25', title: 'Udemy course', cat: 'education', mode: 'card', cost: 449 },
      { date: '2025-11-28', title: 'Charity donation', cat: 'other', mode: 'bank_transfer', cost: 1000 },
      { date: '2025-11-30', title: 'Phone bill', cat: 'utilities', mode: 'bank_transfer', cost: 599 },

      // --- December 2025 ---
      { date: '2025-12-01', title: 'Rent payment', cat: 'housing', mode: 'bank_transfer', cost: 15000 },
      { date: '2025-12-03', title: 'Christmas gifts', cat: 'shopping', mode: 'card', cost: 6500 },
      { date: '2025-12-05', title: 'Groceries', cat: 'food-dining', mode: 'upi', cost: 3400 },
      { date: '2025-12-07', title: 'Party dinner', cat: 'food-dining', mode: 'card', cost: 3200 },
      { date: '2025-12-10', title: 'Electricity bill', cat: 'utilities', mode: 'bank_transfer', cost: 1950 },
      { date: '2025-12-12', title: 'Cab rides', cat: 'transport', mode: 'upi', cost: 870 },
      { date: '2025-12-14', title: 'Movie night', cat: 'entertainment', mode: 'upi', cost: 550 },
      { date: '2025-12-16', title: 'Fuel', cat: 'transport', mode: 'upi', cost: 3100 },
      { date: '2025-12-18', title: 'Health insurance', cat: 'healthcare', mode: 'bank_transfer', cost: 5000 },
      { date: '2025-12-20', title: 'Furniture repair', cat: 'housing', mode: 'cash', cost: 2800 },
      { date: '2025-12-23', title: 'Year-end party', cat: 'food-dining', mode: 'card', cost: 4500 },
      { date: '2025-12-25', title: 'Electronics purchase', cat: 'shopping', mode: 'card', cost: 12999 },
      { date: '2025-12-28', title: 'Stationery', cat: 'education', mode: 'cash', cost: 350 },
      { date: '2025-12-30', title: 'Water bill', cat: 'utilities', mode: 'bank_transfer', cost: 480 },
      { date: '2025-12-31', title: 'New Year takeout', cat: 'food-dining', mode: 'upi', cost: 1600 },

      // --- January 2026 ---
      { date: '2026-01-01', title: 'Rent payment', cat: 'housing', mode: 'bank_transfer', cost: 15000 },
      { date: '2026-01-03', title: 'Groceries', cat: 'food-dining', mode: 'upi', cost: 2900 },
      { date: '2026-01-05', title: 'Gym renewal', cat: 'healthcare', mode: 'card', cost: 2500 },
      { date: '2026-01-07', title: 'Metro pass', cat: 'transport', mode: 'upi', cost: 1250 },
      { date: '2026-01-09', title: 'Brunch outing', cat: 'food-dining', mode: 'card', cost: 1750 },
      { date: '2026-01-11', title: 'Electricity bill', cat: 'utilities', mode: 'bank_transfer', cost: 1780 },
      { date: '2026-01-13', title: 'Amazon order', cat: 'shopping', mode: 'card', cost: 2499 },
      { date: '2026-01-15', title: 'Internet bill', cat: 'utilities', mode: 'bank_transfer', cost: 999 },
      { date: '2026-01-17', title: 'Fuel', cat: 'transport', mode: 'upi', cost: 2950 },
      { date: '2026-01-19', title: 'Medicine', cat: 'healthcare', mode: 'upi', cost: 420 },
      { date: '2026-01-21', title: 'Coffee & pastry', cat: 'food-dining', mode: 'cash', cost: 350 },
      { date: '2026-01-23', title: 'OTT subscriptions', cat: 'entertainment', mode: 'card', cost: 899 },
      { date: '2026-01-25', title: 'Book set', cat: 'education', mode: 'upi', cost: 1299 },
      { date: '2026-01-27', title: 'Salon visit', cat: 'other', mode: 'cash', cost: 700 },
      { date: '2026-01-29', title: 'Dinner date', cat: 'food-dining', mode: 'card', cost: 2800 },
      { date: '2026-01-31', title: 'Phone bill', cat: 'utilities', mode: 'bank_transfer', cost: 599 },
    ];

    const rows = expenses.map((e) => ({
      user_id: userId,
      date: e.date,
      title: e.title,
      category_id: catMap[e.cat],
      subcategory_id: pickSub(e.cat),
      payment_mode: e.mode,
      cost: e.cost,
      description: null,
      invoice_image_path: null,
      created_at: now,
      updated_at: now,
    }));

    await queryInterface.bulkInsert('expenses', rows);

    console.log(`\n=== Seeded ${rows.length} dummy expenses (Aug 2025 - Jan 2026) ===\n`);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('expenses', null, {});
  },
};
