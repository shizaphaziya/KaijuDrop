import { defineConfig } from 'drizzle-kit';

/**
 * Drizzle ORM Configuration.
 * 
 * Defines the schema path, output directory for migrations, and database credentials.
 * Configured for PostgreSQL using the 'postgresql' dialect.
 */
export default defineConfig({
  schema: './server/database/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/kaijudrop',
  },
});
