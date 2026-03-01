import db from '../config/database';
import { User } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class UserModel {
  /** create(name, email, passwordHash, role) to match authController */
  static async create(
    name: string,
    email: string,
    passwordHash: string,
    role: 'admin' | 'staff' | 'user'
  ): Promise<User> {
    const id = uuidv4();
    await db.run(
      `INSERT INTO users (id, email, password, name, role, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
      [id, email, passwordHash, name, role]
    );
    const newUser = await db.get<Record<string, unknown>>('SELECT * FROM users WHERE id = $1', [id]);
    return this.mapRowToUser(newUser!);
  }

  static async findByEmail(email: string): Promise<User | null> {
    const row = await db.get<Record<string, unknown>>('SELECT * FROM users WHERE email = $1', [email]);
    return row ? this.mapRowToUser(row) : null;
  }

  static async findById(id: string): Promise<User | null> {
    const row = await db.get<Record<string, unknown>>('SELECT * FROM users WHERE id = $1', [id]);
    return row ? this.mapRowToUser(row) : null;
  }

  private static mapRowToUser(row: Record<string, unknown>): User {
    return {
      id: row.id as string,
      email: row.email as string,
      password: row.password as string,
      name: row.name as string,
      role: row.role as User['role'],
      createdAt: row.created_at as Date,
      updatedAt: row.updated_at as Date,
    };
  }
}
