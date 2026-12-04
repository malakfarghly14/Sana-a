import crypto from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query, withTransaction } from '../config/db.js';
import { authenticate, requireRole, requireHeadAdmin } from '../middleware/auth.js';
import { createNotification } from '../utils/notify.js';

const router = Router();
router.use(authenticate, requireRole('admin'));

router.get('/overview', async (_req, res, next) => {
  try {
    const [customers, sellers, couriers, orders, complaints] = await Promise.all([
      query("SELECT COUNT(*)::int AS count FROM users WHERE role = 'customer'"),
      query('SELECT COUNT(*)::int AS count FROM sellers'),
      query('SELECT COUNT(*)::int AS count FROM couriers'),
      query('SELECT COUNT(*)::int AS count, COALESCE(SUM(total_price),0)::numeric AS gross, COALESCE(SUM(platform_commission),0)::numeric AS commission FROM orders'),
      query("SELECT COUNT(*)::int AS open_count FROM complaints WHERE status != 'resolved'"),
    ]);
    return res.json({
      success: true,
      data: {
        customersCount: customers.rows[0].count,
        sellersCount: sellers.rows[0].count,
        couriersCount: couriers.rows[0].count,
        ordersCount: orders.rows[0].count,
        totalGross: orders.rows[0].gross,
        totalCommission: orders.rows[0].commission,
        openComplaints: complaints.rows[0].open_count,
      },
    });
  } catch (err) {
    return next(err);
  }
});

// --- APPLICATIONS ---
router.get('/applications', async (_req, res, next) => {
  try {
    const sellers = await query("SELECT * FROM sellers WHERE status = 'pending' ORDER BY submitted_at DESC");
    const couriers = await query("SELECT * FROM couriers WHERE status = 'pending' ORDER BY submitted_at DESC");
    return res.json({ success: true, data: { sellers: sellers.rows, couriers: couriers.rows } });
  } catch (err) {
    return next(err);
  }
});

router.patch('/applications/:type/:id', async (req, res, next) => {
  try {
    const { type, id } = req.params;
    const { status } = req.body || {};
    if (!['approved', 'blocked'].includes(status)) {
      return res.status(400).json({ success: false, message: 'حالة غير صالحة' });
    }
    const table = type === 'seller' ? 'sellers' : 'couriers';
    await query(
      `UPDATE ${table} SET status = $1, approved_at = CASE WHEN $1 = 'approved' THEN NOW() ELSE approved_at END WHERE id = $2`,
      [status, id]
    );
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

// --- USERS MANAGEMENT ---
router.get('/customers', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT u.id, u.name, u.email, u.phone, u.city, u.status,
              COUNT(o.id)::int AS orders_count,
              COALESCE(SUM(o.total_price), 0)::numeric AS total_spent
       FROM users u
       LEFT JOIN orders o ON o.customer_id = u.id
       WHERE u.role = 'customer'
       GROUP BY u.id`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.patch('/customers/:id/block', async (req, res, next) => {
  try {
    await query(
      `UPDATE users SET status = CASE WHEN status = 'active' THEN 'blocked' ELSE 'active' END WHERE id = $1 AND role = 'customer'`,
      [req.params.id]
    );
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/sellers', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM sellers ORDER BY total_sales DESC');
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.patch('/sellers/:id/status', async (req, res, next) => {
  try {
    await query('UPDATE sellers SET status = $1 WHERE id = $2', [req.body?.status, req.params.id]);
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/couriers', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM couriers ORDER BY trips_count DESC');
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.patch('/couriers/:id/status', async (req, res, next) => {
  try {
    await query('UPDATE couriers SET status = $1 WHERE id = $2', [req.body?.status, req.params.id]);
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

// --- ORDERS & OFFERS ---
router.get('/orders', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT o.*, u.name AS customer_name
       FROM orders o
       JOIN users u ON u.id = o.customer_id
       ORDER BY o.created_at DESC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.patch('/orders/:id/status', async (req, res, next) => {
  try {
    await query('UPDATE orders SET status = $1 WHERE id = $2', [req.body?.status, req.params.id]);
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/offers', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM offers ORDER BY created_at DESC');
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/offers', async (req, res, next) => {
  try {
    const { code, discountLabel, discountType = 'percentage', discountValue = 0, maxUses } =
      req.body || {};
    if (!code || !discountLabel) {
      return res.status(400).json({ success: false, message: 'الكود والوصف مطلوبان' });
    }
    const id = `off_${Date.now()}`;
    await query(
      `INSERT INTO offers (id, code, discount_label, discount_type, discount_value, max_uses, active)
       VALUES ($1, $2, $3, $4, $5, $6, TRUE)`,
      [
        id,
        String(code).trim().toUpperCase(),
        discountLabel,
        discountType,
        Number(discountValue),
        maxUses ? Math.max(1, Number(maxUses)) : null,
      ]
    );
    return res.status(201).json({ success: true, data: { id } });
  } catch (err) {
    return next(err);
  }
});

router.patch('/offers/:id/toggle', async (req, res, next) => {
  try {
    await query('UPDATE offers SET active = NOT active WHERE id = $1', [req.params.id]);
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/offers/:id', async (req, res, next) => {
  try {
    await query('DELETE FROM offers WHERE id = $1', [req.params.id]);
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

// --- EARNINGS, SETTLEMENTS & FINANCIAL LOGS ---
router.get('/earnings', async (_req, res, next) => {
  try {
    const [topProducts, topWorkshops, sellerSettlements, courierSettlements, financialLogs] =
      await Promise.all([
        query(`SELECT p.id, p.name, p.price, p.units_sold, (p.price * p.units_sold) AS revenue, s.store_name AS seller_name,
                      (SELECT image_file_id FROM product_images pi WHERE pi.product_id = p.id ORDER BY is_primary DESC LIMIT 1) AS primary_image_file_id
               FROM products p
               JOIN sellers s ON s.id = p.seller_id
               ORDER BY p.units_sold DESC LIMIT 10`),
        query("SELECT id, store_name, owner_name, city, total_sales, products_count, logo_file_id FROM sellers WHERE status = 'approved' ORDER BY total_sales DESC"),
        query('SELECT ss.*, s.store_name, s.owner_name, s.logo_file_id FROM seller_settlements ss JOIN sellers s ON s.id = ss.seller_id ORDER BY ss.created_at DESC'),
        query('SELECT cs.*, c.name AS courier_name, c.city, c.avatar_file_id FROM courier_settlements cs JOIN couriers c ON c.id = cs.courier_id ORDER BY cs.created_at DESC'),
        query('SELECT * FROM financial_logs ORDER BY created_at DESC'),
      ]);
    return res.json({
      success: true,
      data: {
        topProducts: topProducts.rows,
        topWorkshops: topWorkshops.rows,
        sellerSettlements: sellerSettlements.rows,
        courierSettlements: courierSettlements.rows,
        financialLogs: financialLogs.rows,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.patch('/settlements/sellers/:id/pay', async (req, res, next) => {
  try {
    const paymentMethod = req.body?.paymentMethod || 'تحويل بنكي';
    const ref = `TXN-${String(Date.now()).slice(-5)}`;
    await withTransaction(async (client) => {
      const { rows } = await client.query(
        `UPDATE seller_settlements
         SET paid_amount = commission_due, status = 'paid', paid_at = NOW(), payment_method = $1, reference_code = $2
         WHERE id = $3
         RETURNING *, (SELECT store_name FROM sellers WHERE id = seller_settlements.seller_id) AS store_name`,
        [paymentMethod, ref, req.params.id]
      );
      if (rows[0]) {
        const s = rows[0];
        await client.query(
          `INSERT INTO financial_logs (id, reference_code, party_type, party_id, party_name, description, gross_amount, platform_share, payment_method, status)
           VALUES ($1, $2, 'seller', $3, $4, $5, $6, $7, $8, 'paid')`,
          [
            `log_${Date.now()}`,
            ref,
            s.seller_id,
            s.store_name,
            `تحصيل عمولة المنصة (${s.commission_rate}٪) بالكامل`,
            s.total_sales,
            s.commission_due,
            paymentMethod,
          ]
        );
      }
    });
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.patch('/settlements/couriers/:id/pay', async (req, res, next) => {
  try {
    const paymentMethod = req.body?.paymentMethod || 'إنستاباي';
    const ref = `IPA-${String(Date.now()).slice(-5)}`;
    await withTransaction(async (client) => {
      const { rows } = await client.query(
        `UPDATE courier_settlements
         SET paid_amount = commission_due, status = 'paid', paid_at = NOW(), payment_method = $1, reference_code = $2
         WHERE id = $3
         RETURNING *, (SELECT name FROM couriers WHERE id = courier_settlements.courier_id) AS courier_name`,
        [paymentMethod, ref, req.params.id]
      );
      if (rows[0]) {
        const c = rows[0];
        await client.query(
          `INSERT INTO financial_logs (id, reference_code, party_type, party_id, party_name, description, gross_amount, platform_share, payment_method, status)
           VALUES ($1, $2, 'courier', $3, $4, $5, $6, $7, $8, 'paid')`,
          [
            `log_${Date.now()}`,
            ref,
            c.courier_id,
            c.courier_name,
            `تحصيل نسبة المنصة (${c.platform_rate}٪) عن ${c.deliveries_count} توصيلة`,
            c.total_delivery_fees,
            c.commission_due,
            paymentMethod,
          ]
        );
      }
    });
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

// --- COMPLAINTS & BROADCASTS ---
router.get('/complaints', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM complaints ORDER BY created_at DESC');
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.patch('/complaints/:id', async (req, res, next) => {
  try {
    const { status, adminReply } = req.body || {};

    // Fetch the complaint to get customer_id for notification
    const { rows } = await query('SELECT * FROM complaints WHERE id = $1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'الشكوى غير موجودة' });
    const complaint = rows[0];

    const newStatus = status || null;
    const reply = adminReply || null;

    await query(
      `UPDATE complaints
       SET status = COALESCE($1, status),
           admin_reply = COALESCE($2, admin_reply),
           resolved_at = CASE WHEN $1 = 'resolved' THEN NOW() ELSE resolved_at END,
           updated_at = NOW()
       WHERE id = $3`,
      [newStatus, reply, req.params.id]
    );

    // If admin sent a reply, notify the customer
    if (reply && complaint.customer_id) {
      await createNotification(null, {
        userId: complaint.customer_id,
        portal: 'customer',
        title: 'تم الرد على شكواك',
        message: `رد الإدارة: ${reply}`,
        type: 'complaint',
        linkUrl: '/orders',
      });
    }

    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/broadcasts', async (_req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM admin_broadcasts ORDER BY created_at DESC');
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/broadcasts', async (req, res, next) => {
  try {
    const { targetAudience = 'الجميع', title, message } = req.body || {};
    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'العنوان ونص الإشعار مطلوبان' });
    }
    const id = `snt_${Date.now()}`;
    await query(
      'INSERT INTO admin_broadcasts (id, target_audience, title, message, sent_by) VALUES ($1, $2, $3, $4, $5)',
      [id, targetAudience, title, message, req.user.id]
    );
    const audiencePortals =
      targetAudience === 'العملاء'
        ? ['customer']
        : targetAudience === 'الحرفيون' || targetAudience === 'الحرفيين'
        ? ['seller']
        : targetAudience === 'المندوبون'
        ? ['courier']
        : ['customer', 'seller', 'courier'];
    for (const portal of audiencePortals) {
      await createNotification(null, {
        portal,
        title,
        message,
        type: 'info',
      });
    }
    return res.status(201).json({ success: true, data: { id } });
  } catch (err) {
    return next(err);
  }
});

// --- HEAD ADMIN ONLY: TEAM MANAGEMENT ---
router.get('/team', requireHeadAdmin, async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT u.id, u.name, u.email, u.phone, u.status, ap.admin_level, ap.role_label, ap.created_at
       FROM users u
       JOIN admin_profiles ap ON ap.user_id = u.id
       WHERE u.role = 'admin'
       ORDER BY ap.created_at ASC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/team', requireHeadAdmin, async (req, res, next) => {
  try {
    const { name, email, phone, password, roleLabel = 'أدمن منصة' } = req.body || {};
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'الاسم والبريد وكلمة المرور مطلوبة' });
    }
    const id = `adm_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`;
    const hash = await bcrypt.hash(password, 10);

    await withTransaction(async (client) => {
      await client.query(
        `INSERT INTO users (id, name, email, phone, password_hash, role, status)
         VALUES ($1, $2, $3, $4, $5, 'admin', 'active')`,
        [id, name, email.toLowerCase(), phone || null, hash]
      );
      await client.query(
        `INSERT INTO admin_profiles (user_id, admin_level, role_label, created_by)
         VALUES ($1, 'admin', $2, $3)`,
        [id, roleLabel, req.user.id]
      );
    });
    return res.status(201).json({ success: true, data: { id, name, email, roleLabel } });
  } catch (err) {
    return next(err);
  }
});

router.patch('/team/:id/toggle', requireHeadAdmin, async (req, res, next) => {
  try {
    await query(
      `UPDATE users
       SET status = CASE WHEN status = 'active' THEN 'suspended' ELSE 'active' END
       WHERE id = $1 AND role = 'admin'
         AND EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = $1 AND admin_level != 'head')`,
      [req.params.id]
    );
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.delete('/team/:id', requireHeadAdmin, async (req, res, next) => {
  try {
    await query(
      `DELETE FROM users
       WHERE id = $1 AND role = 'admin'
         AND EXISTS (SELECT 1 FROM admin_profiles WHERE user_id = $1 AND admin_level != 'head')`,
      [req.params.id]
    );
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

// --- PRODUCTS & IMAGES MANAGEMENT ---
router.get('/products', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT p.id, p.name, p.price, p.discount_percent, p.stock, p.status, p.created_at,
              s.id AS seller_id, s.store_name, s.city AS seller_city,
              c.id AS category_id, c.name AS category_name,
              (SELECT image_file_id FROM product_images pi WHERE pi.product_id = p.id ORDER BY is_primary DESC, sort_order ASC LIMIT 1) AS primary_image_file_id,
              COALESCE(
                (SELECT json_agg(pi.image_file_id ORDER BY pi.is_primary DESC, pi.sort_order ASC)
                 FROM product_images pi WHERE pi.product_id = p.id),
                '[]'::json
              ) AS image_file_ids
       FROM products p
       JOIN sellers s ON s.id = p.seller_id
       JOIN categories c ON c.id = p.category_id
       ORDER BY p.created_at DESC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.patch('/products/:id/images', async (req, res, next) => {
  try {
    const { imageFileIds, imageFileId } = req.body || {};
    const resolved =
      Array.isArray(imageFileIds) && imageFileIds.length > 0
        ? imageFileIds.filter(Boolean)
        : imageFileId
        ? [imageFileId]
        : [];

    if (resolved.length === 0) {
      return res.status(400).json({ success: false, message: 'يرجى رفع صورة واحدة على الأقل للمنتج' });
    }

    const exists = await query('SELECT id FROM products WHERE id = $1', [req.params.id]);
    if (exists.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'المنتج غير موجود' });
    }

    await withTransaction(async (client) => {
      await client.query('DELETE FROM product_images WHERE product_id = $1', [req.params.id]);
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
    });

    return res.json({
      success: true,
      data: {
        id: req.params.id,
        primary_image_file_id: resolved[0],
        image_file_ids: resolved,
      },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
