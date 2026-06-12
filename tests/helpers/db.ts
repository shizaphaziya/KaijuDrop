import { db } from '../../server/database/client';

/**
 * Resets the SQLite test database by deleting all rows
 * and seeding it with a standard set of test products and variants.
 */
export function resetAndSeedDatabase() {
  db.transaction(() => {
    // 1. Create tables if they don't exist
    db.exec(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        franchise TEXT NOT NULL,
        category TEXT NOT NULL,
        price INTEGER NOT NULL,
        description TEXT NOT NULL,
        imageUrl TEXT,
        gallery TEXT
      );

      CREATE TABLE IF NOT EXISTS product_variants (
        id INTEGER PRIMARY KEY,
        productId INTEGER NOT NULL,
        variantName TEXT NOT NULL,
        stock INTEGER NOT NULL,
        FOREIGN KEY (productId) REFERENCES products(id)
      );

      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customerName TEXT NOT NULL,
        customerEmail TEXT NOT NULL,
        totalPrice INTEGER NOT NULL,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        orderId INTEGER NOT NULL,
        variantId INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        unitPrice INTEGER NOT NULL,
        FOREIGN KEY (orderId) REFERENCES orders(id),
        FOREIGN KEY (variantId) REFERENCES product_variants(id)
      );
  `);
  
    // 2. Clean existing data in reverse relation order
    db.prepare('DELETE FROM order_items').run();
    db.prepare('DELETE FROM orders').run();
    db.prepare('DELETE FROM product_variants').run();
    db.prepare('DELETE FROM products').run();

    // 3. Prepare insert statements
    const insertProduct = db.prepare(
      'INSERT INTO products (id, title, franchise, category, price, description, imageUrl, gallery) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    const insertVariant = db.prepare(
      'INSERT INTO product_variants (id, productId, variantName, stock) VALUES (?, ?, ?, ?)'
    );

    // 4. Insert standard test merch items
    const merch = [
      {
        id: 1,
        title: 'Сатору Годжо: Hollow Purple Ver.',
        franchise: 'Магическая Битва',
        category: 'figure',
        price: 18900,
        description: 'Потрясающая фигурка в масштабе 1/7, запечатлевшая легендарную технику Hollow Purple.',
        imageUrl: '/images/gojo.png',
        gallery: ['/images/gojo.png', '/images/gojo2.png'],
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
        gallery: ['/images/asuka.png', '/images/asuka2.png'],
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
        gallery: ['/images/guts.png', '/images/guts2.png'],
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
        item.imageUrl,
        JSON.stringify(item.gallery || [])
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
  })();
}