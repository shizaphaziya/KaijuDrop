import { db } from '../../../database/client';
import { products, productVariants } from '../../../database/schema';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  if (!body.title || !body.franchise || !body.category || body.price === undefined || !body.description || !body.imageUrl) {
    throw createError({ statusCode: 400, statusMessage: 'Missing required product fields' });
  }

  try {
    const insertedProducts = await db.insert(products).values({
      title: body.title,
      franchise: body.franchise,
      category: body.category,
      price: body.price,
      description: body.description,
      imageUrl: body.imageUrl,
      gallery: body.gallery || [],
    }).returning();

    const newProduct = insertedProducts[0];

    if (body.variants && Array.isArray(body.variants)) {
      for (const variant of body.variants) {
        if (variant.variantName && variant.stock !== undefined) {
           await db.insert(productVariants).values({
             productId: newProduct.id,
             variantName: variant.variantName,
             stock: variant.stock
           });
        }
      }
    }

    return newProduct;
  } catch (error) {
    console.error('Create Product Error:', error);
    throw createError({ statusCode: 500, statusMessage: 'Failed to create product' });
  }
});
