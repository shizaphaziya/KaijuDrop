import { db } from '../../database/client';

export default defineEventHandler(async (event) => {
  console.log('Seeding database...');

  try {
    db.transaction(() => {
      // 1. Clean existing data
      db.prepare('DELETE FROM order_items').run();
      db.prepare('DELETE FROM orders').run();
      db.prepare('DELETE FROM product_variants').run();
      db.prepare('DELETE FROM products').run();

      // 2. Prepare insert statements
      const insertProduct = db.prepare(
        'INSERT INTO products (id, title, franchise, category, price, description, imageUrl) VALUES (?, ?, ?, ?, ?, ?, ?)'
      );
      const insertVariant = db.prepare(
        'INSERT INTO product_variants (id, productId, variantName, stock) VALUES (?, ?, ?, ?)'
      );

      // 3. Insert data
      const merch = [
        {
          id: 1,
          title: 'Сатору Годжо: Hollow Purple Ver.',
          franchise: 'Магическая Битва',
          category: 'figure',
          price: 18900,
          description: 'Потрясающая фигурка в масштабе 1/7, запечатлевшая легендарную технику Hollow Purple.',
          imageUrl: '/images/gojo.png',
          variants: [
            { id: 11, name: 'Масштаб 1/7', stock: 5 },
            { id: 12, name: 'Специальное изд.', stock: 2 }
          ]
        },
        {
          id: 2,
          title: 'Аска Лэнгли (Test Suit Ver.)',
          franchise: 'Евангелион',
          category: 'figure',
          price: 15500,
          description: 'Детализированная фигурка Аски в ее культовом красном тестовом костюме.',
          imageUrl: '/images/asuka.png',
          variants: [
            { id: 21, name: 'Стандарт', stock: 10 },
            { id: 22, name: 'Металлик', stock: 0 } // Sold out variant
          ]
        },
        {
          id: 3,
          title: 'Худи "Доспехи Берсерка"',
          franchise: 'Берсерк',
          category: 'apparel',
          price: 6500,
          description: 'Тяжелое хлопковое худи с качественным принтом Гатса в доспехах Берсерка.',
          imageUrl: '/images/guts.png',
          variants: [
            { id: 31, name: 'M', stock: 15 },
            { id: 32, name: 'L', stock: 10 },
            { id: 33, name: 'XL', stock: 5 }
          ]
        }
      ];

      for (const item of merch) {
        insertProduct.run(
          item.id,
          item.title,
          item.franchise,
          item.category,
          item.price,
          item.description,
          item.imageUrl
        );

        for (const variant of item.variants) {
          insertVariant.run(
            variant.id,
            item.id,
            variant.name,
            variant.stock
          );
        }
      }
    })(); // Immediately invoke the transaction

    return { success: true, message: 'Database seeded successfully' };
  } catch (error) {
    console.error('Seeding failed:', error);
    throw createError({ statusCode: 500, statusMessage: 'Seeding failed' });
  }
});