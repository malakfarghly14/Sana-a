import crypto from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query, withTransaction } from '../config/db.js';
import { authenticate, signToken } from '../middleware/auth.js';
import { createNotification } from '../utils/notify.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  password: z.string().min(6),
  role: z.enum(['customer', 'seller', 'courier']).default('customer'),
  city: z.string().optional(),
  storeName: z.string().optional(),
  specialty: z.string().optional(),
  description: z.string().optional(),
  logoFileId: z.string().optional(),
  vehicleType: z.string().optional(),
  nationalId: z.string().optional(),
  avatarFileId: z.string().optional(),
  vehicleImageFileId: z.string().optional(),
  nationalIdFileId: z.string().optional(),
});

router.post('/register', async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'بيانات التسجيل غير مكتملة',
        errors: parsed.error.flatten(),
      });
    }

    const d = parsed.data;
    const userId = `usr_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`;
    const passwordHash = await bcrypt.hash(d.password, 10);
    const initialStatus = d.role === 'customer' ? 'active' : 'pending';

    await withTransaction(async (client) => {
      await client.query(
        `INSERT INTO users (id, name, email, phone, password_hash, role, city, status, avatar_file_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          userId,
          d.name,
          d.email.toLowerCase(),
          d.phone,
          passwordHash,
          d.role,
          d.city || null,
          initialStatus,
          d.avatarFileId || null,
        ]
      );

      if (d.role === 'seller') {
        await client.query(
          `INSERT INTO sellers (id, user_id, store_name, owner_name, email, phone, city, specialty, description, logo_file_id, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'pending')`,
          [
            `sel_${Date.now()}`,
            userId,
            d.storeName || d.name,
            d.name,
            d.email.toLowerCase(),
            d.phone,
            d.city || 'القاهرة',
            d.specialty || 'حرف يدوية',
            d.description || '',
            d.logoFileId || null,
          ]
        );
      } else if (d.role === 'courier') {
        await client.query(
          `INSERT INTO couriers (id, user_id, name, email, phone, city, vehicle_type, national_id, avatar_file_id, vehicle_image_file_id, national_id_file_id, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'pending')`,
          [
            `cur_${Date.now()}`,
            userId,
            d.name,
            d.email.toLowerCase(),
            d.phone,
            d.city || 'القاهرة',
            d.vehicleType || 'دراجة نارية',
            d.nationalId || null,
            d.avatarFileId || null,
            d.vehicleImageFileId || null,
            d.nationalIdFileId || null,
          ]
        );
      }

      if (d.role === 'seller' || d.role === 'courier') {
        await createNotification(client, {
          portal: 'admin',
          title:
            d.role === 'seller'
              ? `طلب انضمام ورشة جديدة: ${d.storeName || d.name}`
              : `طلب انضمام مندوب جديد: ${d.name}`,
          message: `تقدّم ${d.name} (${d.city || 'مصر'}) بطلب تسجيل جديد وهو بانتظار المراجعة.`,
          type: 'order',
          linkUrl: '/admin/applications',
        });
      } else {
        await createNotification(client, {
          userId,
          portal: 'customer',
          title: `أهلاً بك في صُنعة يا ${d.name}`,
          message: 'تم تفعيل حسابك بنجاح، استمتع باكتشاف أرقى الحرف اليدوية المصرية.',
          type: 'info',
          linkUrl: '/products',
        });
      }
    });

    const user = {
      id: userId,
      name: d.name,
      email: d.email.toLowerCase(),
      role: d.role,
      status: initialStatus,
    };
    const token = signToken(user);

    return res.status(201).json({
      success: true,
      message:
        d.role === 'customer'
          ? 'تم إنشاء الحساب بنجاح'
          : 'تم استلام طلب الانضمام بنجاح وهو قيد المراجعة',
      data: { user, token },
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'البريد الإلكتروني مسجل مسبقاً',
      });
    }
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'يرجى إدخال البريد الإلكتروني وكلمة المرور',
      });
    }

    const { rows } = await query(
      `SELECT u.id, u.name, u.email, u.phone, u.password_hash, u.role, u.status, u.city,
              ap.admin_level, ap.role_label
       FROM users u
       LEFT JOIN admin_profiles ap ON ap.user_id = u.id
       WHERE u.email = $1`,
      [String(email).toLowerCase()]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'بيانات الدخول غير صحيحة',
      });
    }

    const u = rows[0];
    if (u.status === 'blocked' || u.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'تم إيقاف هذا الحساب من قِبل الإدارة',
      });
    }

    const valid = await bcrypt.compare(password, u.password_hash);
    if (!valid) {
      return res.status(401).json({
        success: false,
        message: 'بيانات الدخول غير صحيحة',
      });
    }

    const user = {
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      city: u.city,
      status: u.status,
      ...(u.role === 'admin'
        ? { adminLevel: u.admin_level || 'admin', roleLabel: u.role_label }
        : {}),
    };
    const token = signToken(user);

    return res.json({ success: true, data: { user, token } });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.city, u.status, u.avatar_file_id,
              ap.admin_level, ap.role_label
       FROM users u
       LEFT JOIN admin_profiles ap ON ap.user_id = u.id
       WHERE u.id = $1`,
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'المستخدم غير موجود' });
    }
    return res.json({ success: true, data: rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.patch('/profile', authenticate, async (req, res, next) => {
  try {
    const { name, email, phone, city, roleLabel, newPassword } = req.body || {};
    await withTransaction(async (client) => {
      await client.query(
        `UPDATE users
         SET name = COALESCE($1, name),
             email = COALESCE($2, email),
             phone = COALESCE($3, phone),
             city = COALESCE($4, city),
             updated_at = NOW()
         WHERE id = $5`,
        [name || null, email ? email.toLowerCase() : null, phone || null, city || null, req.user.id]
      );

      if (newPassword && String(newPassword).length >= 6) {
        const hash = await bcrypt.hash(String(newPassword), 10);
        await client.query('UPDATE users SET password_hash = $1 WHERE id = $2', [
          hash,
          req.user.id,
        ]);
      }

      if (req.user.role === 'admin' && roleLabel) {
        await client.query(
          'UPDATE admin_profiles SET role_label = $1 WHERE user_id = $2',
          [roleLabel, req.user.id]
        );
      }
    });

    return res.json({ success: true, message: 'تم تحديث الملف الشخصي بنجاح' });
  } catch (err) {
    return next(err);
  }
});

export default router;
