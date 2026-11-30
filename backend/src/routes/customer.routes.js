import { Router } from 'express';
import { query, withTransaction } from '../config/db.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { createNotification } from '../utils/notify.js';

const router = Router();

// --- CART ---
router.get('/cart', authenticate, async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.stock, p.seller_id, s.store_name,
              (SELECT image_file_id FROM product_images pi WHERE pi.product_id = p.id ORDER BY is_primary DESC LIMIT 1) AS image_file_id
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       JOIN sellers s ON s.id = p.seller_id
       WHERE ci.user_id = $1`,
      [req.user.id]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/cart', authenticate, async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body || {};
    if (!productId) {
      return res.status(400).json({ success: false, message: 'معرف المنتج مطلوب' });
    }
    await query(
      `INSERT INTO cart_items (id, user_id, product_id, quantity)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
      [`crt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, req.user.id, productId, Math.max(1, Number(quantity))]
    );
    return res.status(201).json({ success: true, message: 'تمت الإضافة للسلة' });
  } catch (err) {
    return next(err);
  }
});

router.patch('/cart/:productId', authenticate, async (req, res, next) => {
  try {
    const qty = Math.max(1, Number(req.body?.quantity || 1));
    await query(
      'UPDATE cart_items SET quantity = $1 WHERE user_id = $2 AND product_id = $3',
      [qty, req.user.id, req.params.productId]
    );
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/cart', authenticate, async (req, res, next) => {
  try {
    await query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/cart/:productId', authenticate, async (req, res, next) => {
  try {
    await query(
      'DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2',
      [req.user.id, req.params.productId]
    );
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

// --- WISHLIST ---
router.get('/wishlist', authenticate, async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT w.product_id, w.added_at, p.name, p.price
       FROM wishlist_items w
       JOIN products p ON p.id = w.product_id
       WHERE w.user_id = $1`,
      [req.user.id]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/wishlist/:productId', authenticate, async (req, res, next) => {
  try {
    const existing = await query(
      'SELECT 1 FROM wishlist_items WHERE user_id = $1 AND product_id = $2',
      [req.user.id, req.params.productId]
    );
    if (existing.rows.length > 0) {
      await query(
        'DELETE FROM wishlist_items WHERE user_id = $1 AND product_id = $2',
        [req.user.id, req.params.productId]
      );
      return res.json({ success: true, wishlisted: false });
    }
    await query(
      'INSERT INTO wishlist_items (user_id, product_id) VALUES ($1, $2)',
      [req.user.id, req.params.productId]
    );
    return res.json({ success: true, wishlisted: true });
  } catch (err) {
    return next(err);
  }
});

// --- COMPARE ---
router.get('/compare', authenticate, async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT c.product_id, c.added_at, p.name, p.price, p.material, p.dimensions, p.rating
       FROM compare_items c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_id = $1`,
      [req.user.id]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/compare/:productId', authenticate, async (req, res, next) => {
  try {
    await query(
      'INSERT INTO compare_items (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [req.user.id, req.params.productId]
    );
    return res.status(201).json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/compare/:productId', authenticate, async (req, res, next) => {
  try {
    await query(
      'DELETE FROM compare_items WHERE user_id = $1 AND product_id = $2',
      [req.user.id, req.params.productId]
    );
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

// --- COUPONS ---
router.post('/coupons/validate', authenticate, async (req, res, next) => {
  try {
    const { code, subtotal = 0 } = req.body || {};
    if (!code) {
      return res.status(400).json({ success: false, message: 'يرجى إدخال كود الخصم' });
    }

    const { rows } = await query('SELECT * FROM offers WHERE code = $1', [
      String(code).trim().toUpperCase(),
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'كود الخصم غير صحيح' });
    }
    const offer = rows[0];
    if (!offer.active) {
      return res.status(400).json({ success: false, message: 'كود الخصم متوقف حالياً' });
    }
    if (offer.max_uses !== null && offer.usage_count >= offer.max_uses) {
      return res.status(400).json({
        success: false,
        message: 'تم استنفاد الحد الأقصى لاستخدام هذا الكود',
      });
    }
    if (Number(subtotal) < Number(offer.min_order_amount || 0)) {
      return res.status(400).json({
        success: false,
        message: `الحد الأدنى لاستخدام الكود هو ${offer.min_order_amount} ج.م`,
      });
    }

    const discountAmount =
      offer.discount_type === 'percentage'
        ? Math.round((Number(subtotal) * Number(offer.discount_value)) / 100)
        : Math.min(Number(subtotal), Number(offer.discount_value));

    return res.json({
      success: true,
      data: {
        id: offer.id,
        code: offer.code,
        discountLabel: offer.discount_label,
        discountAmount,
        remainingUses:
          offer.max_uses !== null ? Math.max(0, offer.max_uses - offer.usage_count) : null,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// --- ORDERS ---
router.get('/orders', authenticate, async (req, res, next) => {
  try {
    const { rows } = await query(
      'SELECT * FROM orders WHERE customer_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );

    const enriched = await Promise.all(
      rows.map(async (order) => {
        const itemsRes = await query(
          `SELECT oi.*, s.store_name,
                  (SELECT pi.image_file_id FROM product_images pi WHERE pi.product_id = oi.product_id ORDER BY pi.is_primary DESC, pi.sort_order ASC LIMIT 1) AS image_file_id
           FROM order_items oi
           LEFT JOIN sellers s ON s.id = oi.seller_id
           WHERE oi.order_id = $1`,
          [order.id]
        );
        const items = itemsRes.rows;
        const itemsCount = items.reduce((sum, item) => sum + Number(item.quantity ?? item.qty ?? 0), 0);
        const thumbnails = items
          .map((item) => (item.image_file_id ? `/api/media/${item.image_file_id}` : null))
          .filter(Boolean);
        const sellerBreakdown = items.map((item) => {
          const qty = Number(item.quantity ?? item.qty ?? 1);
          const subtotal = Number(
            item.line_total ?? item.subtotal ?? Number(item.unit_price || 0) * qty
          );
          return {
            sellerName: item.store_name || 'حرفي صُنعة',
            itemName: item.product_name,
            qty,
            subtotal,
          };
        });

        return {
          ...order,
          orderNumber: order.order_number,
          totalPrice: Number(order.total_price || 0),
          shippingAddress: order.shipping_address,
          createdAt: order.created_at
            ? new Date(order.created_at).toLocaleDateString('ar-EG', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })
            : '',
          itemsCount,
          thumbnails,
          sellerBreakdown,
          items,
        };
      })
    );

    return res.json({ success: true, data: enriched });
  } catch (err) {
    return next(err);
  }
});

router.get('/orders/:id', authenticate, async (req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'الطلب غير موجود' });
    }
    const items = await query(
      `SELECT oi.*, s.store_name
       FROM order_items oi
       JOIN sellers s ON s.id = oi.seller_id
       WHERE oi.order_id = $1`,
      [req.params.id]
    );
    return res.json({ success: true, data: { ...rows[0], items: items.rows } });
  } catch (err) {
    return next(err);
  }
});

router.post('/orders', authenticate, requireRole('customer'), async (req, res, next) => {
  try {
    const {
      shippingAddress,
      customerPhone,
      paymentMethod = 'cash_on_delivery',
      couponCode,
      items: bodyItems,
    } = req.body || {};
    if (!shippingAddress) {
      return res.status(400).json({ success: false, message: 'عنوان التوصيل مطلوب' });
    }

    const createdOrder = await withTransaction(async (client) => {
      let cartRes = await client.query(
        `SELECT ci.product_id, ci.quantity, p.name, p.price, p.stock, p.seller_id
         FROM cart_items ci
         JOIN products p ON p.id = ci.product_id
         WHERE ci.user_id = $1`,
        [req.user.id]
      );

      if (cartRes.rows.length === 0 && Array.isArray(bodyItems) && bodyItems.length > 0) {
        const resolvedRows = [];
        for (const entry of bodyItems) {
          const prodId = entry?.productId;
          const qty = Math.max(1, Number(entry?.quantity || 1));
          if (!prodId) continue;
          const prodRes = await client.query(
            'SELECT id AS product_id, name, price, stock, seller_id FROM products WHERE id = $1',
            [prodId]
          );
          if (prodRes.rows[0]) {
            resolvedRows.push({ ...prodRes.rows[0], quantity: qty });
          }
        }
        cartRes = { rows: resolvedRows };
      }

      if (cartRes.rows.length === 0) {
        const err = new Error('سلة المشتريات فارغة');
        err.statusCode = 400;
        throw err;
      }

      let subtotal = 0;
      for (const item of cartRes.rows) {
        if (item.stock < item.quantity) {
          const err = new Error(`الكمية المطلوبة غير متوفرة للمنتج: ${item.name}`);
          err.statusCode = 400;
          throw err;
        }
        subtotal += Number(item.price) * item.quantity;
      }

      let discountAmount = 0;
      let offerId = null;
      if (couponCode) {
        const offRes = await client.query(
          'SELECT * FROM offers WHERE code = $1 FOR UPDATE',
          [String(couponCode).trim().toUpperCase()]
        );
        const offer = offRes.rows[0];
        if (offer && offer.active && (offer.max_uses === null || offer.usage_count < offer.max_uses)) {
          offerId = offer.id;
          discountAmount =
            offer.discount_type === 'percentage'
              ? Math.round((subtotal * Number(offer.discount_value)) / 100)
              : Math.min(subtotal, Number(offer.discount_value));
          await client.query(
            'UPDATE offers SET usage_count = usage_count + 1 WHERE id = $1',
            [offer.id]
          );
        }
      }

      const shippingFee = subtotal >= 1500 ? 0 : 60;
      const totalPrice = Math.max(0, subtotal - discountAmount + shippingFee);
      const platformCommission = Math.round(totalPrice * 0.1);
      const orderId = `ord_${Date.now()}`;
      const orderNumber = `#SNA-${String(Date.now()).slice(-4)}`;

      await client.query(
        `INSERT INTO orders (id, order_number, customer_id, offer_id, coupon_code, shipping_address, customer_phone, payment_method, subtotal, shipping_fee, discount_amount, total_price, platform_commission, courier_fee, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 50, 'pending')`,
        [
          orderId,
          orderNumber,
          req.user.id,
          offerId,
          couponCode || null,
          shippingAddress,
          customerPhone || null,
          paymentMethod,
          subtotal,
          shippingFee,
          discountAmount,
          totalPrice,
          platformCommission,
        ]
      );

      for (const item of cartRes.rows) {
        await client.query(
          `INSERT INTO order_items (id, order_id, product_id, seller_id, product_name, unit_price, quantity, line_total)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            `oi_${Date.now()}_${item.product_id}`,
            orderId,
            item.product_id,
            item.seller_id,
            item.name,
            item.price,
            item.quantity,
            Number(item.price) * item.quantity,
          ]
        );
        await client.query(
          'UPDATE products SET stock = stock - $1, units_sold = units_sold + $1 WHERE id = $2',
          [item.quantity, item.product_id]
        );
      }

      await client.query(
        'INSERT INTO order_status_history (id, order_id, status, note, changed_by) VALUES ($1, $2, $3, $4, $5)',
        [`osh_${Date.now()}`, orderId, 'pending', 'تم إنشاء الطلب بنجاح', req.user.id]
      );

      // Notify Customer
      await createNotification(client, {
        userId: req.user.id,
        portal: 'customer',
        title: `تم استلام طلبك ${orderNumber}`,
        message: `تم تأكيد استلام طلبك بقيمة ${totalPrice} ج.م وجارٍ مراجعته من الورشة.`,
        type: 'order',
        linkUrl: '/orders',
      });

      // Notify Admin
      await createNotification(client, {
        portal: 'admin',
        title: `طلب جديد في المنصة ${orderNumber}`,
        message: `تم إنشاء طلب جديد بقيمة ${totalPrice} ج.م إلى (${shippingAddress}).`,
        type: 'order',
        linkUrl: '/admin/orders',
      });

      // Notify each Seller involved in this order
      const notifiedSellerIds = new Set();
      for (const item of cartRes.rows) {
        if (notifiedSellerIds.has(item.seller_id)) continue;
        notifiedSellerIds.add(item.seller_id);
        const selRes = await client.query('SELECT user_id FROM sellers WHERE id = $1', [
          item.seller_id,
        ]);
        const sellerUserId = selRes.rows[0]?.user_id || null;
        await createNotification(client, {
          userId: sellerUserId,
          portal: 'seller',
          title: `طلب جديد لورشتك ${orderNumber}`,
          message: `وصلك طلب جديد يحتوي على "${item.name}" إلى (${shippingAddress}).`,
          type: 'order',
          linkUrl: '/seller/orders',
        });
      }

      await client.query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);
      return { id: orderId, orderNumber, totalPrice };
    });

    return res.status(201).json({ success: true, data: createdOrder });
  } catch (err) {
    return next(err);
  }
});

// --- PROFILE ---
router.patch('/profile', authenticate, async (req, res, next) => {
  try {
    const { name, phone, city, avatarFileId } = req.body || {};
    await query(
      `UPDATE users
       SET name = COALESCE($1, name),
           phone = COALESCE($2, phone),
           city = COALESCE($3, city),
           avatar_file_id = COALESCE($4, avatar_file_id),
           updated_at = NOW()
       WHERE id = $5`,
      [name || null, phone || null, city || null, avatarFileId || null, req.user.id]
    );
    const { rows } = await query(
      'SELECT id, name, email, phone, role, city, avatar_file_id FROM users WHERE id = $1',
      [req.user.id]
    );
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    return next(err);
  }
});

// --- COMPLAINTS ---
router.get('/complaints', authenticate, async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT c.id, c.order_id, c.subject, c.description, c.status,
              c.admin_reply, c.created_at, o.order_number
       FROM complaints c
       LEFT JOIN orders o ON o.id = c.order_id
       WHERE c.customer_id = $1
       ORDER BY c.created_at DESC`,
      [req.user.id]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/complaints', authenticate, async (req, res, next) => {
  try {
    const { orderId, subject, description } = req.body || {};
    if (!subject || !description) {
      return res.status(400).json({ success: false, message: 'الموضوع والوصف مطلوبان' });
    }
    const id = `cmp_${Date.now()}`;
    await query(
      `INSERT INTO complaints (id, customer_id, order_id, subject, description, status)
       VALUES ($1, $2, $3, $4, $5, 'open')`,
      [id, req.user.id, orderId || null, subject, description]
    );
    // Notify admin
    await createNotification(null, {
      portal: 'admin',
      title: `شكوى جديدة من عميل`,
      message: `${subject}: ${description.slice(0, 100)}`,
      type: 'complaint',
      linkUrl: '/admin/complaints',
    });
    return res.status(201).json({ success: true, message: 'تم إرسال شكواك بنجاح' });
  } catch (err) {
    return next(err);
  }
});

// --- CONTACT ---
router.post('/contact', async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'الاسم والبريد والرسالة مطلوبة' });
    }
    const id = `msg_${Date.now()}`;
    await query(
      `INSERT INTO contact_messages (id, name, email, phone, subject, message)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, name, email, phone || null, subject || null, message]
    );
    await createNotification(null, {
      portal: 'admin',
      title: `رسالة تواصل جديدة من ${name}`,
      message: subject ? `${subject}: ${message}` : message,
      type: 'info',
      linkUrl: '/admin/complaints',
    });
    return res.status(201).json({ success: true, message: 'تم إرسال رسالتك بنجاح' });
  } catch (err) {
    return next(err);
  }
});

export default router;
