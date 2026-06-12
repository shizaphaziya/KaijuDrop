import { db } from '../database/client';

/**
 * POST /api/checkout
 * Handles order creation and inventory management in a single atomic operation.
 * 
 * Flow:
 * 1. Validate incoming items.
 * 2. Start transaction.
 * 3. Calculate totals.
 * 4. Create order record.
 * 5. Iterate through items:
 *    a. Check current stock level.
 *    b. Deduct quantity from stock.
 *    c. Create order item record.
 * 6. Return order details on success.
 * 
 * Error Handling:
 * - If any item is out of stock, throws a 'SOLDOUT' prefixed error which is
 *   parsed and returned as a 400 Bad Request to the client.
 */
export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { customerName, customerEmail, items } = body;

  if (!items || items.length === 0) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Cart is empty',
    });
  }

  try {
    const result = db.transaction(() => {
      // 1. Calculate total price
      const totalPrice = items.reduce((acc: number, i: any) => acc + (i.price * i.quantity), 0);

      // 2. Create the Order record
      const orderInsertSql = `
        INSERT INTO orders (customerName, customerEmail, totalPrice, status, createdAt)
        VALUES (?, ?, ?, ?, ?)
      `;
      const orderInfo = db.prepare(orderInsertSql).run(
        customerName,
        customerEmail,
        totalPrice,
        'pending',
        new Date().toISOString()
      );
      const newOrderId = orderInfo.lastInsertRowid;

      if (!newOrderId) {
        throw new Error('Failed to create order record');
      }

      // 3. Process each item
      const selectVariantSql = 'SELECT * FROM product_variants WHERE id = ?';
      const updateStockSql = 'UPDATE product_variants SET stock = ? WHERE id = ?';
      const insertOrderItemSql = `
        INSERT INTO order_items (orderId, variantId, quantity, unitPrice)
        VALUES (?, ?, ?, ?)
      `;
      
      const selectVariant = db.prepare(selectVariantSql);
      const updateStock = db.prepare(updateStockSql);
      const insertOrderItem = db.prepare(insertOrderItemSql);

      for (const item of items) {
        const variant: any = selectVariant.get(item.variantId);

        if (!variant) {
          throw new Error(`Variant ${item.variantId} not found`);
        }

        if (variant.stock < item.quantity) {
          throw new Error(`SOLDOUT:${item.title} (${item.variantName})`);
        }

        updateStock.run(variant.stock - item.quantity, item.variantId);
        insertOrderItem.run(newOrderId, item.variantId, item.quantity, item.price);
      }

      const selectOrderSql = 'SELECT * FROM orders WHERE id = ?';
      return db.prepare(selectOrderSql).get(newOrderId);
    })();

    return { success: true, order: result };
  } catch (error: any) {
    console.error('Checkout Error (Full):', error);
    
    if (error.message.startsWith('SOLDOUT:')) {
      throw createError({
        statusCode: 400,
        statusMessage: error.message.split(':')[1],
      });
    }

    throw createError({
      statusCode: 500,
      statusMessage: 'Transaction failed during checkout',
    });
  }
});