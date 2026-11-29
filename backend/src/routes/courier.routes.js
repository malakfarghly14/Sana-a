import { Router } from 'express';
import { query, withTransaction } from '../config/db.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { createNotification } from '../utils/notify.js';

const router = Router();
router.use(authenticate, requireRole('courier'));

async function getCourierByUser(userId) {
  const { rows } = await query('SELECT * FROM couriers WHERE user_id = $1', [userId]);
  return rows[0] || null;
}

router.get('/overview', async (req, res, next) => {
  try {
    const courier = await getCourierByUser(req.user.id);
    if (!courier) {
      return res.status(404).json({ success: false, message: 'ملف المندوب غير موجود' });
    }
    const active = await query(
      `SELECT o.*, u.name AS customer_name, u.phone AS customer_phone
       FROM orders o
       JOIN users u ON u.id = o.customer_id
       WHERE o.courier_id = $1 AND o.courier_request_status = 'accepted' AND o.status != 'delivered'
       ORDER BY o.created_at DESC LIMIT 1`,
      [courier.id]
    );
    const requests = await query(
      `SELECT o.*, u.name AS customer_name, u.phone AS customer_phone
       FROM orders o
       JOIN users u ON u.id = o.customer_id
       WHERE (o.courier_id = $1 OR o.courier_id IS NULL) AND o.courier_request_status = 'pending'
       ORDER BY o.created_at DESC`,
      [courier.id]
    );
    return res.json({
      success: true,
      data: { courier, activeShipment: active.rows[0] || null, pendingRequests: requests.rows },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/requests', async (req, res, next) => {
  try {
    const courier = await getCourierByUser(req.user.id);
    const { rows } = await query(
      `SELECT o.*, u.name AS customer_name, u.phone AS customer_phone
       FROM orders o
       JOIN users u ON u.id = o.customer_id
       WHERE (o.courier_id = $1 OR o.courier_id IS NULL) AND o.courier_request_status = 'pending'
       ORDER BY o.created_at DESC`,
      [courier.id]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.patch('/requests/:orderId', async (req, res, next) => {
  try {
    const courier = await getCourierByUser(req.user.id);
    const { decision } = req.body || {};
    if (!['accepted', 'rejected'].includes(decision)) {
      return res.status(400).json({ success: false, message: 'القرار غير صالح' });
    }
    await withTransaction(async (client) => {
      const ordRes = await client.query(
        `UPDATE orders
         SET courier_id = CASE WHEN $1 = 'accepted' THEN $2 ELSE courier_id END,
             courier_request_status = $1,
             status = CASE WHEN $1 = 'accepted' AND status IN ('pending', 'ready_for_pickup') THEN 'shipping' ELSE status END
         WHERE id = $3
         RETURNING order_number, customer_id`,
        [decision, courier.id, req.params.orderId]
      );
      const ord = ordRes.rows[0];
      if (!ord) return;

      if (decision === 'accepted') {
        await createNotification(client, {
          userId: ord.customer_id,
          portal: 'customer',
          title: `تم تعيين مندوب لطلبك ${ord.order_number}`,
          message: `استلم المندوب ${courier.name} طلبك وهو في طريقه للتوصيل.`,
          type: 'order',
          linkUrl: '/orders',
        });
        await createNotification(client, {
          portal: 'admin',
          title: `قبول طلب توصيل ${ord.order_number}`,
          message: `وافق المندوب ${courier.name} على توصيل الطلب ${ord.order_number}.`,
          type: 'order',
          linkUrl: '/admin/orders',
        });
        const sellersRes = await client.query(
          `SELECT DISTINCT s.user_id FROM order_items oi JOIN sellers s ON s.id = oi.seller_id WHERE oi.order_id = $1`,
          [req.params.orderId]
        );
        for (const s of sellersRes.rows) {
          if (s.user_id) {
            await createNotification(client, {
              userId: s.user_id,
              portal: 'seller',
              title: `المندوب استلم الطلب ${ord.order_number}`,
              message: `قبل المندوب ${courier.name} استلام وتوصيل الطلب ${ord.order_number}.`,
              type: 'order',
              linkUrl: '/seller/orders',
            });
          }
        }
      } else {
        await createNotification(client, {
          portal: 'admin',
          title: `اعتذار مندوب عن الطلب ${ord.order_number}`,
          message: `اعتذر المندوب ${courier.name} عن توصيل الطلب ${ord.order_number}.`,
          type: 'order',
          linkUrl: '/admin/orders',
        });
      }
    });
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/shipments', async (req, res, next) => {
  try {
    const courier = await getCourierByUser(req.user.id);
    const { rows } = await query(
      `SELECT o.*, u.name AS customer_name, u.phone AS customer_phone
       FROM orders o
       JOIN users u ON u.id = o.customer_id
       WHERE o.courier_id = $1 AND o.courier_request_status = 'accepted'
       ORDER BY o.created_at DESC`,
      [courier.id]
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.patch('/shipments/:orderId/status', async (req, res, next) => {
  try {
    const courier = await getCourierByUser(req.user.id);
    const { status } = req.body || {};
    await withTransaction(async (client) => {
      const ordRes = await client.query(
        `UPDATE orders
         SET status = $1,
             delivered_at = CASE WHEN $1 = 'delivered' THEN NOW() ELSE delivered_at END
         WHERE id = $2 AND courier_id = $3
         RETURNING order_number, customer_id`,
        [status, req.params.orderId, courier.id]
      );
      const ord = ordRes.rows[0];
      if (status === 'delivered') {
        await client.query(
          'UPDATE couriers SET trips_count = trips_count + 1 WHERE id = $1',
          [courier.id]
        );
      }
      await client.query(
        'INSERT INTO order_status_history (id, order_id, status, changed_by) VALUES ($1, $2, $3, $4)',
        [`osh_${Date.now()}`, req.params.orderId, status, req.user.id]
      );
      if (ord) {
        await createNotification(client, {
          userId: ord.customer_id,
          portal: 'customer',
          title:
            status === 'delivered'
              ? `تم تسليم طلبك ${ord.order_number} بنجاح`
              : `تحديث حالة الشحنة ${ord.order_number}`,
          message:
            status === 'delivered'
              ? 'تم تسليم الطلب بنجاح! نتمنى لك تجربة رائعة مع صُنعة.'
              : `شحنتك ${ord.order_number} في الطريق إليك مع ${courier.name}.`,
          type: 'order',
          linkUrl: '/orders',
        });
        await createNotification(client, {
          portal: 'admin',
          title:
            status === 'delivered'
              ? `تم تسليم الطلب ${ord.order_number}`
              : `تحديث شحنة ${ord.order_number}`,
          message: `حدّث المندوب ${courier.name} حالة الطلب ${ord.order_number} إلى (${status}).`,
          type: 'order',
          linkUrl: '/admin/orders',
        });
      }
    });
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

router.get('/earnings', async (req, res, next) => {
  try {
    const courier = await getCourierByUser(req.user.id);
    const settlements = await query(
      'SELECT * FROM courier_settlements WHERE courier_id = $1 ORDER BY created_at DESC',
      [courier.id]
    );
    return res.json({ success: true, data: settlements.rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/earnings/:settlementId/pay', async (req, res, next) => {
  try {
    const courier = await getCourierByUser(req.user.id);
    const paymentMethod = req.body?.paymentMethod || 'إنستاباي';
    const receiptFileId = req.body?.receiptFileId || null;
    const ref = `CUR-${String(Date.now()).slice(-5)}`;

    const updated = await withTransaction(async (client) => {
      const check = await client.query(
        'SELECT * FROM courier_settlements WHERE id = $1 AND courier_id = $2',
        [req.params.settlementId, courier.id]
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
        `UPDATE courier_settlements
         SET paid_amount = commission_due,
             status = 'paid',
             paid_at = CURRENT_TIMESTAMP,
             payment_method = $1,
             reference_code = $2,
             receipt_file_id = COALESCE($3, receipt_file_id)
         WHERE id = $4 AND courier_id = $5
         RETURNING *`,
        [paymentMethod, ref, receiptFileId, req.params.settlementId, courier.id]
      );

      await client.query(
        `INSERT INTO financial_logs (id, reference_code, party_type, party_id, party_name, description, gross_amount, platform_share, payment_method, status)
         VALUES ($1, $2, 'courier', $3, $4, $5, $6, $7, $8, 'paid')`,
        [
          `log_${Date.now()}`,
          ref,
          courier.id,
          courier.name,
          `سداد نسبة المنصة (٥٪) عن ${existing.deliveries_count} توصيلة`,
          existing.total_delivery_fees,
          remaining || existing.commission_due,
          paymentMethod,
        ]
      );

      await client.query(
        `INSERT INTO notifications (id, user_id, portal, title, message, type, link_url)
         VALUES ($1, NULL, 'admin', $2, $3, 'payout', '/admin/earnings')`,
        [
          `ntf_${Date.now()}`,
          `تم سداد نسبة المنصة من المندوب ${courier.name}`,
          `قام المندوب ${courier.name} بسداد نسبة المنصة (٥٪) بقيمة ${remaining || existing.commission_due} ج.م عبر ${paymentMethod} (مرجع ${ref}).`,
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
    const courier = await getCourierByUser(req.user.id);
    const { name, phone, city, vehicleType, isAvailable, avatarFileId } = req.body || {};
    await query(
      `UPDATE couriers
       SET name = COALESCE($1, name),
           phone = COALESCE($2, phone),
           city = COALESCE($3, city),
           vehicle_type = COALESCE($4, vehicle_type),
           is_available = COALESCE($5, is_available),
           avatar_file_id = COALESCE($6, avatar_file_id)
       WHERE id = $7`,
      [name || null, phone || null, city || null, vehicleType || null, isAvailable ?? null, avatarFileId || null, courier.id]
    );
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
