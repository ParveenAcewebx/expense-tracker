'use strict';

module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // Check if categories already exist
    const [existing] = await queryInterface.sequelize.query(
      `SELECT id FROM categories LIMIT 1`
    );
    if (existing.length > 0) return;

    const categories = [
      { name: 'Food & Dining',  slug: 'food-dining',    sort_order: 0 },
      { name: 'Transport',      slug: 'transport',      sort_order: 1 },
      { name: 'Utilities',      slug: 'utilities',      sort_order: 2 },
      { name: 'Housing',        slug: 'housing',        sort_order: 3 },
      { name: 'Shopping',       slug: 'shopping',       sort_order: 4 },
      { name: 'Healthcare',     slug: 'healthcare',     sort_order: 5 },
      { name: 'Entertainment',  slug: 'entertainment',  sort_order: 6 },
      { name: 'Education',      slug: 'education',      sort_order: 7 },
      { name: 'Other',          slug: 'other',          sort_order: 8 },
    ];

    await queryInterface.bulkInsert(
      'categories',
      categories.map((c) => ({
        ...c,
        is_active: true,
        created_at: now,
        updated_at: now,
      }))
    );

    // Fetch inserted category ids by slug
    const [cats] = await queryInterface.sequelize.query(
      `SELECT id, slug FROM categories ORDER BY id`
    );
    const catMap = {};
    cats.forEach((c) => { catMap[c.slug] = c.id; });

    const subcategories = [
      // Food & Dining
      { category_id: catMap['food-dining'], name: 'Groceries',       slug: 'groceries' },
      { category_id: catMap['food-dining'], name: 'Restaurants',     slug: 'restaurants' },
      { category_id: catMap['food-dining'], name: 'Takeout',         slug: 'takeout' },
      { category_id: catMap['food-dining'], name: 'Snacks & Coffee', slug: 'snacks-coffee' },

      // Transport
      { category_id: catMap['transport'], name: 'Fuel',          slug: 'fuel' },
      { category_id: catMap['transport'], name: 'Cab / Ride',    slug: 'cab-ride' },
      { category_id: catMap['transport'], name: 'Public Transit', slug: 'public-transit' },
      { category_id: catMap['transport'], name: 'Parking',       slug: 'parking' },

      // Utilities
      { category_id: catMap['utilities'], name: 'Electricity', slug: 'electricity' },
      { category_id: catMap['utilities'], name: 'Water',       slug: 'water' },
      { category_id: catMap['utilities'], name: 'Internet',    slug: 'internet' },
      { category_id: catMap['utilities'], name: 'Phone',       slug: 'phone' },
      { category_id: catMap['utilities'], name: 'Gas',         slug: 'gas' },

      // Housing
      { category_id: catMap['housing'], name: 'Rent',       slug: 'rent' },
      { category_id: catMap['housing'], name: 'Repairs',    slug: 'repairs' },
      { category_id: catMap['housing'], name: 'Furniture',  slug: 'furniture' },

      // Shopping
      { category_id: catMap['shopping'], name: 'Clothing',     slug: 'clothing' },
      { category_id: catMap['shopping'], name: 'Electronics',  slug: 'electronics' },
      { category_id: catMap['shopping'], name: 'Home Supplies', slug: 'home-supplies' },
      { category_id: catMap['shopping'], name: 'Gifts',        slug: 'gifts' },

      // Healthcare
      { category_id: catMap['healthcare'], name: 'Doctor Visits', slug: 'doctor-visits' },
      { category_id: catMap['healthcare'], name: 'Medicine',      slug: 'medicine' },
      { category_id: catMap['healthcare'], name: 'Gym / Fitness', slug: 'gym-fitness' },
      { category_id: catMap['healthcare'], name: 'Insurance',     slug: 'insurance' },

      // Entertainment
      { category_id: catMap['entertainment'], name: 'Movies',        slug: 'movies' },
      { category_id: catMap['entertainment'], name: 'Subscriptions', slug: 'subscriptions' },
      { category_id: catMap['entertainment'], name: 'Events',        slug: 'events' },

      // Education
      { category_id: catMap['education'], name: 'Courses',     slug: 'courses' },
      { category_id: catMap['education'], name: 'Books',       slug: 'books' },
      { category_id: catMap['education'], name: 'Stationery',  slug: 'stationery' },

      // Other
      { category_id: catMap['other'], name: 'Donations',     slug: 'donations' },
      { category_id: catMap['other'], name: 'Personal Care', slug: 'personal-care' },
      { category_id: catMap['other'], name: 'Miscellaneous', slug: 'miscellaneous' },
    ];

    await queryInterface.bulkInsert(
      'subcategories',
      subcategories.map((s) => ({
        ...s,
        is_active: true,
        created_at: now,
        updated_at: now,
      }))
    );

    console.log(`\n=== Seeded ${categories.length} categories and ${subcategories.length} subcategories ===\n`);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('subcategories', null, {});
    await queryInterface.bulkDelete('categories', null, {});
  },
};
