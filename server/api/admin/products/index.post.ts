import { db } from '../../../database/client';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  if (!body.title || !body.franchise || !body.category || body.price === undefined || !body.description || !body.imageUrl) {
    throw createError({ statusCode: 400, statusMessage: 'Missing required product fields' });
  }

  try {
    const newProduct = db.transaction(() => {
      const productInsertSql = `
        INSERT INTO products (title, franchise, category, price, description, imageUrl, gallery)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;
      const productInfo = db.prepare(productInsertSql).run(
        body.title,
        body.franchise,
        body.category,
        body.price,
        body.description,
        body.imageUrl,
        JSON.stringify(body.gallery || [])
      );

      const newProductId = productInfo.lastInsertRowid;

      if (body.variants && Array.isArray(body.variants)) {
        const variantInsertSql = `
          INSERT INTO product_variants (productId, variantName, stock)
          VALUES (?, ?, ?)
        `;
        const insertVariant = db.prepare(variantInsertSql);
        for (const variant of body.variants) {
          if (variant.variantName && variant.stock !== undefined) {
            insertVariant.run(newProductId, variant.variantName, variant.stock);
          }
        }
      }
      
      const selectSql = 'SELECT * FROM products WHERE id = ?';
      return db.prepare(selectSql).get(newProductId);
    })();

    return newProduct;
  } catch (error) {
    console.error('Create Product Error:', error);
    throw createError({ statusCode: 500, statusMessage: 'Failed to create product' });
  }
});