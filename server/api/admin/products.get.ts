import { db } from '../../database/client';
import { products } from '../../database/schema';
import { desc } from 'drizzle-orm';

export default defineEventHandler(async () => {
  try {
    const results = await db.query.products.findMany({
      orderBy: [desc(products.id)],
      with: {
        variants: true
      }
    });

    return results;
  } catch (error) {
    console.error('Admin Products API Error:', error);
    throw createError({ statusCode: 500, statusMessage: 'Failed to fetch products' });
  }
});
