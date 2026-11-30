import { Router } from 'express';
import { query, withTransaction } from '../config/db.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { createNotification } from '../utils/notify.js';

const router = Router();
router.use(authenticate, requireRole('seller'));

async function getSellerIdByUser(userId) {
  const { rows } = await query('SELECT id FROM sellers WHERE user_id = $1', [userId]);
  return rows[0]?.id || null;
}

router.get('/overview', async (req, res, next) => {
  try {
    const sellerId = await getSellerIdByUser(req.user.id);
    if (!sellerId) {
      return res.status(404).json({ success: false, message: 'ملف الورشة غير موجود' });
    }
    const seller = await query('SELECT * FROM sellers WHERE id = $1', [sellerId]);
    const topProducts = await query(
      'SELECT id, name, price, stock, units_sold FROM products WHERE seller_id = $1 ORDER BY units_sold DESC LIMIT 5',
      [sellerId]
    );
    return res.json({
      success: true,
      data: { seller: seller.rows[0], topProducts: topProducts.rows },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/products', async (req, res, next) => {
  try {
    const sellerId = await getSellerIdByUser(req.user.id);
    const { rows } = await query(
      `SELECT p.*, (SELECT image_file_id FROM product_images pi WHERE pi.product_id = p.id ORDER BY is_primary DESC LIMIT 1) AS primary_image_file_id
       FROM products p WHERE p.seller_id = $1 ORDER BY p.created_at DESC`,
      [sellerId]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/products', async (req, res, next) => {
  try {
    const sellerId = await getSellerIdByUser(req.user.id);
    const {
      name,
      categoryId,
      price,
      originalPrice,
      stock,
      description,
      material,
      dimensions,
      imageFileId,
      imageFileIds,
    } = req.body || {};
    if (!name || !categoryId || !price) {
      return res.status(400).json({ success: false, message: 'اسم المنتج والفئة والسعر مطلوبة' });
    }
    const resolvedImages =
      Array.isArray(imageFileIds) && imageFileIds.length > 0
        ? imageFileIds.filter(Boolean)
        : imageFileId
        ? [imageFileId]
        : [];
    const productId = `prd_${Date.now()}`;
    await withTransaction(async (client) => {
      await client.query(
        `INSERT INTO products (id, seller_id, category_id, name, description, price, original_price, stock, material, dimensions)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          productId,
          sellerId,
          categoryId,
          name,
          description || '',
          Number(price),
          originalPrice ? Number(originalPrice) : null,
          Number(stock || 1),
          material || null,
          dimensions || null,
        ]
      );
      for (let idx = 0; idx < resolvedImages.length; idx += 1) {
        await client.query(
          'INSERT INTO product_images (id, product_id, image_file_id, is_primary, sort_order) VALUES ($1, $2, $3, $4, $5)',
          [`pimg_${Date.now()}_${idx}`, productId, resolvedImages[idx], idx === 0, idx + 1]
        );
      }
    });
    return res.status(201).json({ success: true, data: { id: productId } });
  } catch (err) {
    return next(err);
  }
});

router.patch('/products/:id', async (req, res, next) => {
  try {
    const sellerId = await getSellerIdByUser(req.user.id);
    const {
      name,
      categoryId,
      price,
      originalPrice,
      stock,
      material,
      dimensions,
      status,
      description,
      imageFileId,
      imageFileIds,
    } = req.body || {};
    await withTransaction(async (client) => {
      await client.query(
        `UPDATE products
         SET name = COALESCE($1, name),
             category_id = COALESCE($2, category_id),
             price = COALESCE($3, price),
             original_price = COALESCE($4, original_price),
             stock = COALESCE($5, stock),
             material = COALESCE($6, material),
             dimensions = COALESCE($7, dimensions),
             status = COALESCE($8, status),
             description = COALESCE($9, description),
             updated_at = NOW()
         WHERE id = $10 AND seller_id = $11`,
        [
          name || null,
          categoryId || null,
          price !== undefined ? Number(price) : null,
          originalPrice !== undefined && originalPrice !== '' ? Number(originalPrice) : null,
          stock !== undefined ? Number(stock) : null,
          material || null,
          dimensions || null,
          status || null,
          description ?? null,
          req.params.id,
          sellerId,
        ]
      );

      const hasNewImages = Array.isArray(imageFileIds) || Boolean(imageFileId);
      if (hasNewImages) {
        const resolved =
          Array.isArray(imageFileIds) && imageFileIds.length > 0
            ? imageFileIds.filter(Boolean)
            : imageFileId
            ? [imageFileId]
            : [];
        const ownsRes = await client.query(
          'SELECT id FROM products WHERE id = $1 AND seller_id = $2',
          [req.params.id, sellerId]
        );
        if (ownsRes.rows.length > 0 && resolved.length > 0) {
          await client.query('DELETE FROM product_images WHERE product_id = $1', [
            req.params.id,
          ]);
          for (let idx = 0; idx < resolved.length; idx += 1) {
            await client.query(
              'INSERT INTO product_images (id, product_id, image_file_id, is_primary, sort_order) VALUES ($1, $2, $3, $4, $5)',
              [
                `pimg_${Date.now()}_${idx}`,
                req.params.id,
                resolved[idx],
                idx === 0,
                idx + 1,
              ]
            );
          }
        }
      }
    });
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/products/:id', async (req, res, next) => {
  try {
    const sellerId = await getSellerIdByUser(req.user.id);
    await query('DELETE FROM products WHERE id = $1 AND seller_id = $2', [
      req.params.id,
      sellerId,
    ]);
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/orders', async (req, res, next) => {
  try {
    const sellerId = await getSellerIdByUser(req.user.id);
    const { rows } = await query(
      `SELECT o.id, o.order_number, o.status, o.created_at, o.shipping_address,
              oi.product_name, oi.quantity, oi.line_total, oi.seller_status,
              u.name AS customer_name, u.phone AS customer_phone
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       JOIN users u ON u.id = o.customer_id
       WHERE oi.seller_id = $1
       ORDER BY o.created_at DESC`,
      [sellerId]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.patch('/orders/:orderId/status', async (req, res, next) => {
  try {
    const sellerId = await getSellerIdByUser(req.user.id);
    const { status } = req.body || {};
    await withTransaction(async (client) => {
      await client.query(
        'UPDATE order_items SET seller_status = $1 WHERE order_id = $2 AND seller_id = $3',
        [status, req.params.orderId, sellerId]
      );

      if (status === 'ready_for_pickup') {
        const ordRes = await client.query(
          `UPDATE orders
           SET status = 'ready_for_pickup',
               courier_request_status = 'pending',
               courier_id = NULL
           WHERE id = $1
           RETURNING order_number, shipping_address, customer_id`,
          [req.params.orderId]
        );
        const ord = ordRes.rows[0];
        if (ord) {
          await createNotification(client, {
            portal: 'courier',
            title: `طلب جاهز للتوصيل ${ord.order_number}`,
            message: `الورشة أتمت تجهيز الطلب إلى (${ord.shipping_address}) وهو الآن في انتظار المندوب.`,
            type: 'order',
            linkUrl: '/courier/shipments',
          });
          await createNotification(client, {
            userId: ord.customer_id,
            portal: 'customer',
            title: `طلبك ${ord.order_number} في انتظار المندوب`,
            message: 'أتمت الورشة تجهيز طلبك وبانتظار استلام المندوب.',
            type: 'order',
            linkUrl: '/orders',
          });
        }
      } else if (status === 'preparing') {
        const ordRes = await client.query(
          'SELECT order_number, customer_id FROM orders WHERE id = $1',
          [req.params.orderId]
        );
        const ord = ordRes.rows[0];
        if (ord) {
          await createNotification(client, {
            userId: ord.customer_id,
            portal: 'customer',
            title: `جاري تجهيز طلبك ${ord.order_number}`,
            message: 'بدأت الورشة في تجهيز منتجات طلبك.',
            type: 'order',
            linkUrl: '/orders',
          });
        }
      }
    });
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/customers', async (req, res, next) => {
  try {
    const sellerId = await getSellerIdByUser(req.user.id);
    const { rows } = await query(
      `SELECT u.id, u.name, u.phone, u.city,
              COUNT(DISTINCT o.id)::int AS orders_count,
              COALESCE(SUM(oi.line_total), 0)::numeric AS total_spent
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       JOIN users u ON u.id = o.customer_id
       WHERE oi.seller_id = $1
       GROUP BY u.id, u.name, u.phone, u.city
       ORDER BY total_spent DESC`,
      [sellerId]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.get('/earnings', async (req, res, next) => {
  try {
    const sellerId = await getSellerIdByUser(req.user.id);
    const settlements = await query(
      'SELECT * FROM seller_settlements WHERE seller_id = $1 ORDER BY created_at DESC',
      [sellerId]
    );
    return res.json({ success: true, data: settlements.rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/earnings/:settlementId/pay', async (req, res, next) => {
  try {
    const sellerId = await getSellerIdByUser(req.user.id);
    const paymentMethod = req.body?.paymentMethod || 'إنستاباي';
    const receiptFileId = req.body?.receiptFileId || null;
    const ref = `SEL-${String(Date.now()).slice(-5)}`;

    const updated = await withTransaction(async (client) => {
      const check = await client.query(
        `SELECT ss.*, s.store_name
         FROM seller_settlements ss
         JOIN sellers s ON s.id = ss.seller_id
         WHERE ss.id = $1 AND ss.seller_id = $2`,
        [req.params.settlementId, sellerId]
      );
      if (check.rows.length === 0) {
        const err = new Error('سجل التسوية غير موجود');
        err.statusCode = 404;
        throw err;
      }
      const existing = check.rows[0];
      const remaining = Math.max(
        0,
        Number(existing.commission_due) - Number(existing.paid_amount)
      );

      const { rows } = await client.query(
        `UPDATE seller_settlements
         SET paid_amount = commission_due,
             status = 'paid',
             paid_at = CURRENT_TIMESTAMP,
             payment_method = $1,
             reference_code = $2,
             receipt_file_id = COALESCE($3, receipt_file_id)
         WHERE id = $4 AND seller_id = $5
         RETURNING *`,
        [paymentMethod, ref, receiptFileId, req.params.settlementId, sellerId]
      );

      await client.query(
        `INSERT INTO financial_logs (id, reference_code, party_type, party_id, party_name, description, gross_amount, platform_share, payment_method, status)
         VALUES ($1, $2, 'seller', $3, $4, $5, $6, $7, $8, 'paid')`,
        [
          `log_${Date.now()}`,
          ref,
          sellerId,
          existing.store_name,
          `سداد نسبة المنصة (${existing.commission_rate}٪) من قِبل الورشة`,
          existing.total_sales,
          remaining || existing.commission_due,
          paymentMethod,
        ]
      );

      await client.query(
        `INSERT INTO notifications (id, user_id, portal, title, message, type, link_url)
         VALUES ($1, NULL, 'admin', $2, $3, 'payout', '/admin/earnings')`,
        [
          `ntf_${Date.now()}`,
          `تم سداد نسبة المنصة من ${existing.store_name}`,
          `قامت ورشة ${existing.store_name} بسداد مبلغ ${remaining || existing.commission_due} ج.م عبر ${paymentMethod} (مرجع ${ref}).`,
        ]
      );

      return rows[0];
    });

    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
});

router.patch('/profile', async (req, res, next) => {
  try {
    const sellerId = await getSellerIdByUser(req.user.id);
    const { storeName, ownerName, phone, city, specialty, description, logoFileId } =
      req.body || {};
    await query(
      `UPDATE sellers
       SET store_name = COALESCE($1, store_name),
           owner_name = COALESCE($2, owner_name),
           phone = COALESCE($3, phone),
           city = COALESCE($4, city),
           specialty = COALESCE($5, specialty),
           description = COALESCE($6, description),
           logo_file_id = COALESCE($7, logo_file_id)
       WHERE id = $8`,
      [
        storeName || null,
        ownerName || null,
        phone || null,
        city || null,
        specialty || null,
        description || null,
        logoFileId || null,
        sellerId,
      ]
    );
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
