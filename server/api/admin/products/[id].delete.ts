import { db } from '../../../database/client';

export default defineEventHandler((event) => {
  const idStr = getRouterParam(event, 'id');
  if (!idStr) throw createError({ statusCode: 400, statusMessage: 'Product ID required' });
  const productId = parseInt(idStr);

  try {
    // Сначала удаляем связанные варианты
    const deleteVariantsSql = 'DELETE FROM product_variants WHERE productId = ?';
    db.prepare(deleteVariantsSql).run(productId);

    // Затем удаляем сам продукт
    const deleteProductSql = 'DELETE FROM products WHERE id = ?';
    const info = db.prepare(deleteProductSql).run(productId);

    if (info.changes === 0) {
      throw createError({ statusCode: 404, statusMessage: 'Product not found' });
    }

    return { success: true };
  } catch (error: any) {
    if (error.statusCode) throw error;
    console.error('Delete Product Error:', error);
    throw createError({ statusCode: 500, statusMessage: 'Failed to delete product' });
  }
});