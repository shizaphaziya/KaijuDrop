import { db } from '../database/client';

/**
 * GET /api/merch
 * 
 * Retrieves the product catalog.
 * Supports filtering by franchise and category via query parameters.
 * 
 * @param franchise - Optional franchise filter (e.g., 'Evangelion').
 * @param category - Optional category filter (e.g., 'figure').
 * @returns Array of products with nested variants.
 */
export default defineEventHandler((event) => {
  const query = getQuery(event);
  const franchise = query.franchise as string;
  const category = query.category as string;

  let sql = `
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
  `;

  const conditions = [];
  const params: any[] = [];
  if (franchise) {
    conditions.push('p.franchise = ?');
    params.push(franchise);
  }
  if (category) {
    conditions.push('p.category = ?');
    params.push(category);
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  try {
    const rows = db.prepare(sql).all(...params);

    const productsMap = new Map();

    for (const row of rows) {
      if (!productsMap.has(row.productId)) {
        productsMap.set(row.productId, {
          id: row.productId,
          title: row.title,
          franchise: row.franchise,
          category: row.category,
          price: row.price,
          description: row.description,
          imageUrl: row.imageUrl,
          gallery: row.gallery ? JSON.parse(row.gallery) : [],
          variants: [],
        });
      }

      const product = productsMap.get(row.productId);
      if (row.variantId) {
        product.variants.push({
          id: row.variantId,
          productId: row.productId,
          variantName: row.variantName,
          stock: row.stock,
        });
      }
    }

    return Array.from(productsMap.values());
  } catch (error) {
    console.error('API Error (merch):', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch merchandise data',
    });
  }
});