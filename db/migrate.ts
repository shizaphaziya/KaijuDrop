import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/kaijudrop';

// For migrations we need to connect bypassing pg bouncer or connection pooling in production, usually it's better.
// Assuming the url works for migrations as well.
// max: 1 is important for migrations.
const migrationClient = postgres(connectionString, { max: 1 });
const db = drizzle(migrationClient);

async function main() {
  console.log('Running migrations...');
  try {
    await migrate(db, { migrationsFolder: './drizzle' });
    console.log('Migrations completed successfully!');
  } catch (error) {
    console.error('Migration failed!', error);
    process.exit(1);
  } finally {
    await migrationClient.end();
  }
}

main();
