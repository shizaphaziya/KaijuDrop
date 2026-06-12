import { db } from '../../../database/client';

export default defineEventHandler(async (event) => {
  const idStr = getRouterParam(event, 'id');
  if (!idStr) throw createError({ statusCode: 400, statusMessage: 'Product ID required' });
  const productId = parseInt(idStr);
  const body = await readBody(event);

  try {
    db.transaction(() => {
      // 1. Update product base info
      const updateFields: string[] = [];
      const params: any[] = [];
      
      if (body.title !== undefined) { updateFields.push('title = ?'); params.push(body.title); }
      if (body.franchise !== undefined) { updateFields.push('franchise = ?'); params.push(body.franchise); }
      if (body.category !== undefined) { updateFields.push('category = ?'); params.push(body.category); }
      if (body.price !== undefined) { updateFields.push('price = ?'); params.push(body.price); }
      if (body.description !== undefined) { updateFields.push('description = ?'); params.push(body.description); }
      if (body.imageUrl !== undefined) { updateFields.push('imageUrl = ?'); params.push(body.imageUrl); }
      if (body.gallery !== undefined) { updateFields.push('gallery = ?'); params.push(JSON.stringify(body.gallery)); }

      if (updateFields.length > 0) {
        const sql = `UPDATE products SET ${updateFields.join(', ')} WHERE id = ?`;
        params.push(productId);
        db.prepare(sql).run(...params);
      }

      // 2. Sync variants
      if (body.variants && Array.isArray(body.variants)) {
        const existingVariants = db.prepare('SELECT id FROM product_variants WHERE productId = ?').all(productId);
        const existingVariantIds = new Set(existingVariants.map((v: any) => v.id));
        
        const incomingVariantIds = new Set();

        for (const variant of body.variants) {
          if (variant.id) {
            const variantId = variant.id;
            incomingVariantIds.add(variantId);
            if (existingVariantIds.has(variantId)) {
              // Update existing
              db.prepare('UPDATE product_variants SET variantName = ?, stock = ? WHERE id = ?')
                .run(variant.variantName, variant.stock, variantId);
            }
          } else if (variant.variantName && variant.stock !== undefined) {
            // Create new
            const info = db.prepare('INSERT INTO product_variants (productId, variantName, stock) VALUES (?, ?, ?)')
              .run(productId, variant.variantName, variant.stock);
            incomingVariantIds.add(info.lastInsertRowid);
          }
        }

        // Delete variants not in the incoming list
        for (const oldId of existingVariantIds) {
          if (!incomingVariantIds.has(oldId)) {
            db.prepare('DELETE FROM product_variants WHERE id = ?').run(oldId);
          }
        }
      }
    })(); // Immediately invoke the transaction

    return { success: true };
  } catch (error) {
    console.error('Update Product Error:', error);
    throw createError({ statusCode: 500, statusMessage: 'Failed to update product' });
  }
});