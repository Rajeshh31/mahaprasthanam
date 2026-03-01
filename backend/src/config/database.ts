import { Pool, QueryResult } from 'pg';
import BetterSqlite3 from 'better-sqlite3';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

dotenv.config();

type DbMode = 'pg' | 'sqlite';

let mode: DbMode = 'pg';
let pool: Pool | null = null;
let sqlite: BetterSqlite3.Database | null = null;

/** Convert pg-style $1,$2 params to sqlite ? and return ordered array */
function pgToSqliteParams(text: string, params?: unknown[]): [string, unknown[]] {
  if (!params?.length) return [text, []];
  const ordered: unknown[] = [];
  const newText = text.replace(/\$(\d+)/g, (_, n) => {
    const i = parseInt(n, 10) - 1;
    if (params[i] !== undefined) ordered.push(params[i]);
    return '?';
  });
  return [newText, ordered];
}

/** Run a parameterized query. Use $1, $2, ... for parameters. */
export async function query(text: string, params?: unknown[]): Promise<QueryResult> {
  if (mode === 'sqlite' && sqlite) {
    const [sql, p] = pgToSqliteParams(text, params);
    const stmt = sqlite.prepare(sql);
    const rows = p.length ? stmt.all(...p) : stmt.all();
    return { rows: rows as Record<string, unknown>[], rowCount: (rows as unknown[]).length } as QueryResult;
  }
  return pool!.query(text, params);
}

/** Get one row or undefined. */
export async function get<T = Record<string, unknown>>(
  text: string,
  params?: unknown[]
): Promise<T | undefined> {
  if (mode === 'sqlite' && sqlite) {
    const [sql, p] = pgToSqliteParams(text, params);
    const stmt = sqlite.prepare(sql);
    const row = p.length ? stmt.get(...p) : stmt.get();
    return (row as T) ?? undefined;
  }
  const result = await pool!.query(text, params);
  return (result.rows[0] as T) ?? undefined;
}

/** Get all rows. */
export async function all<T = Record<string, unknown>>(
  text: string,
  params?: unknown[]
): Promise<T[]> {
  if (mode === 'sqlite' && sqlite) {
    const [sql, p] = pgToSqliteParams(text, params);
    const stmt = sqlite.prepare(sql);
    const rows = p.length ? stmt.all(...p) : stmt.all();
    return (rows as T[]) ?? [];
  }
  const result = await pool!.query(text, params);
  return (result.rows as T[]) ?? [];
}

/** Run INSERT/UPDATE/DELETE and return rowCount. */
export async function run(text: string, params?: unknown[]): Promise<{ rowCount: number }> {
  if (mode === 'sqlite' && sqlite) {
    const [sql, p] = pgToSqliteParams(text, params);
    const stmt = sqlite.prepare(sql);
    const info = p.length ? stmt.run(...p) : stmt.run();
    return { rowCount: info.changes };
  }
  const result = await pool!.query(text, params);
  return { rowCount: result.rowCount ?? 0 };
}

function initSqlite(): void {
  const dbPath = path.join(__dirname, '../../database.sqlite');
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });
  sqlite = new BetterSqlite3(dbPath);
  sqlite.pragma('journal_mode = WAL');
  mode = 'sqlite';
}

function initSqliteTables(): void {
  if (!sqlite) return;
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY NOT NULL,
      booking_number TEXT UNIQUE NOT NULL,
      deceased_name TEXT NOT NULL,
      deceased_age INTEGER NOT NULL,
      deceased_gender TEXT NOT NULL,
      death_type TEXT NOT NULL,
      cremation_method TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      relationship TEXT,
      phone TEXT NOT NULL,
      email TEXT,
      address TEXT NOT NULL,
      vehicle_type TEXT,
      vehicle_needed_now INTEGER DEFAULT 0,
      priest_service TEXT,
      vip_service INTEGER DEFAULT 0,
      preferred_date TEXT NOT NULL,
      preferred_time_slot TEXT NOT NULL,
      confirmed_date TEXT,
      confirmed_time TEXT,
      documents TEXT,
      total_amount REAL DEFAULT 0,
      payment_status TEXT DEFAULT 'pending',
      payment_method TEXT,
      payment_id TEXT,
      status TEXT DEFAULT 'pending',
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY NOT NULL,
      booking_id TEXT REFERENCES bookings(id) ON DELETE CASCADE,
      amount REAL NOT NULL,
      currency TEXT DEFAULT 'INR',
      payment_method TEXT NOT NULL,
      payment_gateway TEXT,
      transaction_id TEXT,
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'staff',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_bookings_booking_number ON bookings(booking_number);
    CREATE INDEX IF NOT EXISTS idx_bookings_phone ON bookings(phone);
    CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
    CREATE INDEX IF NOT EXISTS idx_bookings_preferred_date ON bookings(preferred_date);
    CREATE INDEX IF NOT EXISTS idx_payments_booking_id ON payments(booking_id);
  `);
}

export async function initializeDatabase(): Promise<void> {
  const usePg = process.env.DATABASE_URL?.startsWith('postgresql');
  if (usePg) {
    const poolConfig = process.env.DATABASE_URL
      ? { connectionString: process.env.DATABASE_URL }
      : {
          host: process.env.PGHOST || 'localhost',
          port: parseInt(process.env.PGPORT || '5432', 10),
          user: process.env.PGUSER || 'postgres',
          password: process.env.PGPASSWORD || 'postgres',
          database: process.env.PGDATABASE || 'mahaprasthanam',
        };
    pool = new Pool(poolConfig);
    try {
      const client = await pool.connect();
      try {
        await client.query(`
          CREATE TABLE IF NOT EXISTS bookings (
            id TEXT PRIMARY KEY NOT NULL,
            booking_number TEXT UNIQUE NOT NULL,
            deceased_name TEXT NOT NULL,
            deceased_age INTEGER NOT NULL,
            deceased_gender TEXT NOT NULL,
            death_type TEXT NOT NULL,
            cremation_method TEXT NOT NULL,
            contact_name TEXT NOT NULL,
            relationship TEXT,
            phone TEXT NOT NULL,
            email TEXT,
            address TEXT NOT NULL,
            vehicle_type TEXT,
            vehicle_needed_now INTEGER DEFAULT 0,
            priest_service TEXT,
            vip_service INTEGER DEFAULT 0,
            preferred_date TEXT NOT NULL,
            preferred_time_slot TEXT NOT NULL,
            confirmed_date TEXT,
            confirmed_time TEXT,
            documents TEXT,
            total_amount REAL DEFAULT 0,
            payment_status TEXT DEFAULT 'pending',
            payment_method TEXT,
            payment_id TEXT,
            status TEXT DEFAULT 'pending',
            notes TEXT,
            created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
          );
          CREATE TABLE IF NOT EXISTS payments (
            id TEXT PRIMARY KEY NOT NULL,
            booking_id TEXT REFERENCES bookings(id) ON DELETE CASCADE,
            amount REAL NOT NULL,
            currency TEXT DEFAULT 'INR',
            payment_method TEXT NOT NULL,
            payment_gateway TEXT,
            transaction_id TEXT,
            status TEXT DEFAULT 'pending',
            created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
          );
          CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            name TEXT NOT NULL,
            role TEXT DEFAULT 'staff',
            created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
          );
          CREATE INDEX IF NOT EXISTS idx_bookings_booking_number ON bookings(booking_number);
          CREATE INDEX IF NOT EXISTS idx_bookings_phone ON bookings(phone);
          CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
          CREATE INDEX IF NOT EXISTS idx_bookings_preferred_date ON bookings(preferred_date);
          CREATE INDEX IF NOT EXISTS idx_payments_booking_id ON payments(booking_id);
        `);
        console.log('Database tables initialized successfully (PostgreSQL)');
        return;
      } finally {
        client.release();
      }
    } catch (err) {
      console.warn('PostgreSQL connection failed, falling back to SQLite:', (err as Error).message);
      pool = null;
    }
  }

  initSqlite();
  initSqliteTables();
  console.log('Database tables initialized successfully (SQLite fallback)');
}

const db = {
  query,
  get,
  all,
  run,
  get pool() {
    return pool;
  },
  initializeDatabase,
};
export default db;
