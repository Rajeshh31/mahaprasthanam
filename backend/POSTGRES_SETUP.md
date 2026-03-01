# PostgreSQL Setup (Local)

The backend uses **PostgreSQL** (replaced SQLite). Use one of the options below to run it locally.

## Option 1: Docker (recommended)

```bash
docker run -d --name mahaprasthanam-pg ^
  -e POSTGRES_USER=postgres ^
  -e POSTGRES_PASSWORD=postgres ^
  -e POSTGRES_DB=mahaprasthanam ^
  -p 5432:5432 ^
  postgres:16-alpine
```

On Linux/macOS use backslashes instead of `^`:

```bash
docker run -d --name mahaprasthanam-pg \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=mahaprasthanam \
  -p 5432:5432 \
  postgres:16-alpine
```

## Option 2: Install PostgreSQL on Windows

1. Download from [postgresql.org](https://www.postgresql.org/download/windows/) and run the installer.
2. During setup, set password for user `postgres` (e.g. `postgres`).
3. Create the database (e.g. in pgAdmin or psql):

   ```sql
   CREATE DATABASE mahaprasthanam;
   ```

## Environment

Copy `.env.example` to `.env` and set:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/mahaprasthanam
```

Or use:

```env
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=postgres
PGDATABASE=mahaprasthanam
```

## Run backend

```bash
cd backend
npm run dev
```

Tables are created on first run. Seed admin user:

```bash
npm run seed
```

Default admin: `admin@mahaprasthanam.com` / `admin123`.
