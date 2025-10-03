const db = require('../config/database');
const bcrypt = require('bcryptjs');

const seedDatabase = async () => {
  try {
    console.log('Starting database seeding...');

    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    await db.execute(
      'INSERT IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Admin User', 'admin@skillswap.com', hashedPassword, 'admin']
    );

    // Create test users
    const testUsers = [
      { name: 'John Doe', email: 'john@example.com', location: 'New York' },
      { name: 'Jane Smith', email: 'jane@example.com', location: 'Los Angeles' },
      { name: 'Bob Johnson', email: 'bob@example.com', location: 'Chicago' }
    ];

    for (const user of testUsers) {
      const hashedPwd = await bcrypt.hash('password123', 10);
      await db.execute(
        'INSERT IGNORE INTO users (name, email, password, location) VALUES (?, ?, ?, ?)',
        [user.name, user.email, hashedPwd, user.location]
      );
    }

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();