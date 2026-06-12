import { db } from '../../database/client';

export default defineEventHandler(() => {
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
      ORDER BY p.id DESC
    `;

    const rows = db.prepare(sql).all();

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
    console.error('Admin Products API Error:', error);
    throw createError({ statusCode: 500, statusMessage: 'Failed to fetch products' });
  }
});