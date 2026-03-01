import { initializeDatabase } from './database';

async function migrate() {
  await initializeDatabase();
  console.log('Migration (table init) complete.');
  process.exit(0);
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});
