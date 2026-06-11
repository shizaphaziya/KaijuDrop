import { db } from '../../../database/client';
import { products } from '../../../database/schema';
import { eq } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const idStr = getRouterParam(event, 'id');
  if (!idStr) throw createError({ statusCode: 400, statusMessage: 'Product ID required' });
  const productId = parseInt(idStr);

  try {
    const deleted = await db.delete(products).where(eq(products.id, productId)).returning();

    if (!deleted || deleted.length === 0) {
      throw createError({ statusCode: 404, statusMessage: 'Product not found' });
    }

    return { success: true };
  } catch (error: any) {
    if (error.statusCode) throw error;
    console.error('Delete Product Error:', error);
    throw createError({ statusCode: 500, statusMessage: 'Failed to delete product' });
  }
});
