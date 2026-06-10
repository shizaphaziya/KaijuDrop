import { db } from '../../../database/client';
import { products, productVariants } from '../../../database/schema';
import { eq } from 'drizzle-orm';

export default defineEventHandler(async (event) => {
  const idStr = getRouterParam(event, 'id');
  if (!idStr) throw createError({ statusCode: 400, statusMessage: 'Product ID required' });
  const productId = parseInt(idStr);
  const body = await readBody(event);

  try {
    // 1. Update product base info
    const updateData: any = {};
    if (body.title) updateData.title = body.title;
    if (body.franchise) updateData.franchise = body.franchise;
    if (body.category) updateData.category = body.category;
    if (body.price !== undefined) updateData.price = body.price;
    if (body.description) updateData.description = body.description;
    if (body.imageUrl) updateData.imageUrl = body.imageUrl;
    if (body.gallery !== undefined) updateData.gallery = body.gallery;

    if (Object.keys(updateData).length > 0) {
      await db.update(products).set(updateData).where(eq(products.id, productId)).run();
    }

    // 2. Sync variants
    if (body.variants && Array.isArray(body.variants)) {
      // First, get existing variants
      const existingVariants = await db.select().from(productVariants).where(eq(productVariants.productId, productId)).all();

      const variantIdsToKeep = [];
      for (const variant of body.variants) {
        if (variant.id) {
          // Update existing
          await db.update(productVariants)
            .set({ variantName: variant.variantName, stock: variant.stock })
            .where(eq(productVariants.id, variant.id))
            .run();
          variantIdsToKeep.push(variant.id);
        } else if (variant.variantName && variant.stock !== undefined) {
          // Create new
          const inserted = await db.insert(productVariants).values({
            productId: productId,
            variantName: variant.variantName,
            stock: variant.stock
          }).returning().get();
          if (inserted) variantIdsToKeep.push(inserted.id);
        }
      }

      // Delete variants not in the list
      for (const oldVariant of existingVariants) {
        if (!variantIdsToKeep.includes(oldVariant.id)) {
          await db.delete(productVariants).where(eq(productVariants.id, oldVariant.id)).run();
        }
      }
    }

    return { success: true };
  } catch (error) {
    console.error('Update Product Error:', error);
    throw createError({ statusCode: 500, statusMessage: 'Failed to update product' });
  }
});
