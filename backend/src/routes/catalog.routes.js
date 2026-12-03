import { Router } from 'express';
import { query } from '../config/db.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { createNotification } from '../utils/notify.js';

const router = Router();

router.get('/categories', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT c.id, c.name, c.slug, c.description, c.image_file_id, c.display_order,
              (SELECT COUNT(*)::int FROM products p WHERE p.category_id = c.id AND p.status = 'active' AND p.approval_status = 'approved') AS product_count
       FROM categories c
       WHERE c.is_active = TRUE
       ORDER BY c.display_order ASC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.get('/products', async (req, res, next) => {
  try {
    const {
      category,
      categoryIds,
      sellerId,
      governorate,
      search,
      minPrice,
      maxPrice,
      inStockOnly,
      sortBy,
      page = 1,
      limit = 50,
    } = req.query;
    const conditions = ["p.status = 'active'", "p.approval_status = 'approved'"];
    const params = [];

    if (category) {
      params.push(category);
      conditions.push(`(c.slug = $${params.length} OR c.id = $${params.length})`);
    }
    if (categoryIds) {
      const ids = String(categoryIds).split(',').map((s) => s.trim()).filter(Boolean);
      if (ids.length > 0) {
        const placeholders = ids.map((id) => {
          params.push(id);
          return `$${params.length}`;
        });
        conditions.push(`p.category_id IN (${placeholders.join(', ')})`);
      }
    }
    if (sellerId) {
      params.push(sellerId);
      conditions.push(`p.seller_id = $${params.length}`);
    }
    if (governorate && governorate !== 'all') {
      params.push(`%${governorate}%`);
      conditions.push(`s.city ILIKE $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(
        `(p.name ILIKE $${params.length} OR p.description ILIKE $${params.length} OR s.city ILIKE $${params.length} OR s.store_name ILIKE $${params.length})`
      );
    }
    if (minPrice) {
      params.push(Number(minPrice));
      conditions.push(`p.price >= $${params.length}`);
    }
    if (maxPrice) {
      params.push(Number(maxPrice));
      conditions.push(`p.price <= $${params.length}`);
    }
    if (inStockOnly === 'true') {
      conditions.push('p.stock > 0');
    }

    const orderBy =
      sortBy === 'popular'
        ? 'p.rating DESC NULLS LAST, p.units_sold DESC NULLS LAST, p.created_at DESC'
        : sortBy === 'rating'
        ? 'p.rating DESC NULLS LAST, p.reviews_count DESC NULLS LAST'
        : sortBy === 'priceAsc' || sortBy === 'price_asc'
        ? 'p.price ASC'
        : sortBy === 'priceDesc' || sortBy === 'price_desc'
        ? 'p.price DESC'
        : 'p.created_at DESC';

    const offset = (Math.max(1, Number(page)) - 1) * Number(limit);
    params.push(Number(limit), offset);

    const { rows } = await query(
      `SELECT p.*, s.store_name, s.city AS seller_city, c.name AS category_name, c.slug AS category_slug,
              (SELECT image_file_id FROM product_images pi WHERE pi.product_id = p.id ORDER BY is_primary DESC, sort_order ASC LIMIT 1) AS primary_image_file_id
       FROM products p
       JOIN sellers s ON s.id = p.seller_id
       JOIN categories c ON c.id = p.category_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY ${orderBy}
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.get('/products/:id', async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT p.*, s.store_name, s.city AS seller_city, c.name AS category_name
       FROM products p
       JOIN sellers s ON s.id = p.seller_id
       JOIN categories c ON c.id = p.category_id
       WHERE p.id = $1`,
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'المنتج غير موجود' });
    }

    const images = await query(
      'SELECT id, image_file_id, is_primary, sort_order FROM product_images WHERE product_id = $1 ORDER BY sort_order ASC',
      [req.params.id]
    );
    const reviews = await query(
      `SELECT r.id, r.rating, r.comment, r.created_at, u.name AS user_name
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.product_id = $1
       ORDER BY r.created_at DESC`,
      [req.params.id]
    );

    return res.json({
      success: true,
      data: { ...rows[0], images: images.rows, reviews: reviews.rows },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/products/:id/reviews', authenticate, requireRole('customer'), async (req, res, next) => {
  try {
    const { rating, comment } = req.body || {};
    if (!rating || !comment) {
      return res.status(400).json({ success: false, message: 'التقييم والتعليق مطلوبان' });
    }
    const id = `rev_${Date.now()}`;
    await query(
      'INSERT INTO reviews (id, user_id, product_id, rating, comment) VALUES ($1, $2, $3, $4, $5)',
      [id, req.user.id, req.params.id, Number(rating), comment]
    );
    await query(
      `UPDATE products
       SET reviews_count = (SELECT COUNT(*) FROM reviews WHERE product_id = $1),
           rating = (SELECT COALESCE(ROUND(AVG(rating)::numeric, 2), 0) FROM reviews WHERE product_id = $1)
       WHERE id = $1`,
      [req.params.id]
    );
    const prodRes = await query(
      `SELECT p.name, s.user_id AS seller_user_id
       FROM products p JOIN sellers s ON s.id = p.seller_id
       WHERE p.id = $1`,
      [req.params.id]
    );
    const prod = prodRes.rows[0];
    if (prod?.seller_user_id) {
      await createNotification(null, {
        userId: prod.seller_user_id,
        portal: 'seller',
        title: `تقييم جديد (${rating} نجوم) على منتجك`,
        message: `أضاف عميل تقييماً على "${prod.name}": ${comment}`,
        type: 'review',
        linkUrl: '/seller/products',
      });
    }
    return res.status(201).json({
      success: true,
      data: {
        id,
        rating: Number(rating),
        comment,
        user_name: req.user.name,
        created_at: new Date().toISOString(),
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/sellers', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT s.id, s.store_name, s.owner_name, s.city, s.specialty, s.description, s.logo_file_id,
              COALESCE((SELECT ROUND(AVG(NULLIF(p.rating, 0))::numeric, 1) FROM products p WHERE p.seller_id = s.id), s.rating) AS rating,
              (SELECT COUNT(*)::int FROM products p WHERE p.seller_id = s.id AND p.status = 'active') AS products_count
       FROM sellers s
       WHERE s.status = 'approved'
       ORDER BY s.total_sales DESC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

router.get('/sellers/:id', async (req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM sellers WHERE id = $1', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'الورشة غير موجودة' });
    }
    const samples = await query(
      'SELECT id, image_file_id, caption FROM seller_sample_images WHERE seller_id = $1 ORDER BY sort_order ASC',
      [req.params.id]
    );
    return res.json({
      success: true,
      data: { ...rows[0], sampleImages: samples.rows },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/offers', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, code, discount_label, discount_type, discount_value, min_order_amount, usage_count, max_uses
       FROM offers
       WHERE active = TRUE AND (max_uses IS NULL OR usage_count < max_uses)
       ORDER BY created_at DESC`
    );
    return res.json({ success: true, data: rows });
  } catch (err) {
    return next(err);
  }
});

export default router;
