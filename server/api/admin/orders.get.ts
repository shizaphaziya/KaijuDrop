import { db } from '../../database/client';

/**
 * GET /api/admin/orders
 * 
 * Retrieves all order records from the database using SQL queries.
 * The results are sorted chronologically (newest first).
 * 
 * Data includes:
 * - Order base info (Customer, Total, Status).
 * - Nested OrderItems.
 * - Nested ProductVariants for each item.
 * - Nested Product (Parent) details for full display context.
 */
export default defineEventHandler(() => {
  try {
    const sql = `
      SELECT
        o.id as orderId,
        o.customerName,
        o.customerEmail,
        o.totalPrice,
        o.createdAt,
        oi.id as orderItemId,
        oi.quantity,
        oi.unitPrice,
        pv.id as variantId,
        pv.variantName,
        p.id as productId,
        p.title,
        p.franchise,
        p.category,
        p.imageUrl
      FROM orders o
      JOIN order_items oi ON o.id = oi.orderId
      JOIN product_variants pv ON oi.variantId = pv.id
      JOIN products p ON pv.productId = p.id
      ORDER BY o.createdAt DESC
    `;

    const rows = db.prepare(sql).all();

    const ordersMap = new Map();

    for (const row of rows) {
      if (!ordersMap.has(row.orderId)) {
        ordersMap.set(row.orderId, {
          id: row.orderId,
          customerName: row.customerName,
          customerEmail: row.customerEmail,
          totalPrice: row.totalPrice,
          createdAt: row.createdAt,
          items: [],
        });
      }

      const order = ordersMap.get(row.orderId);
      order.items.push({
        id: row.orderItemId,
        quantity: row.quantity,
        unitPrice: row.unitPrice,
        variant: {
          id: row.variantId,
          variantName: row.variantName,
          product: {
            id: row.productId,
            title: row.title,
            franchise: row.franchise,
            category: row.category,
            imageUrl: row.imageUrl,
          },
        },
      });
    }

    return Array.from(ordersMap.values());
  } catch (error) {
    console.error('Admin API Error:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fetch orders',
    });
  }
});