import { db } from '../../database/client';

/**
 * GET /api/merch/:id
 * Returns details for a single product.
 */
export default defineEventHandler((event) => {
  const idParam = event.context.params?.id;
  const id = parseInt(idParam || '');

  if (isNaN(id)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid product ID',
    });
  }

  try {
    const sql = `
      SELECT
        p.id as productId,
        p.title,
        p.franchise,
        p.category,
        p.price,
        p.description,
        p.imageUrl,
        p.gallery,
        pv.id as variantId,
        pv.variantName,
        pv.stock
      FROM products p
      LEFT JOIN product_variants pv ON p.id = pv.productId
      WHERE p.id = ?
    `;

    const rows = db.prepare(sql).all(id);

    if (rows.length === 0) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Product not found',
      });
    }

    const product = {
      id: rows[0].productId,
      title: rows[0].title,
      franchise: rows[0].franchise,
      category: rows[0].category,
      price: rows[0].price,
      description: rows[0].description,
      imageUrl: rows[0].imageUrl,
      gallery: rows[0].gallery ? JSON.parse(rows[0].gallery) : [],
      variants: [],
    };

    for (const row of rows) {
      if (row.variantId) {
        (product.variants as any).push({
          id: row.variantId,
          productId: row.productId,
          variantName: row.variantName,
          stock: row.stock,
        });
      }
    }

    return product;
  } catch (error: any) {
    if (error.statusCode) throw error;
    console.error('API Error (merch id):', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal Server Error',
    });
  }
});