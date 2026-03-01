import db from './database';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

async function seed() {
  try {
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const id = uuidv4();

    await db.run(
      `INSERT INTO users (id, email, password, name, role, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       ON CONFLICT (email) DO NOTHING`,
      [id, 'admin@mahaprasthanam.com', hashedPassword, 'Admin User', 'admin']
    );

    console.log('Database seeded successfully (PostgreSQL)');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

seed();
