import crypto from 'node:crypto';
import { Router } from 'express';
import multer from 'multer';
import { query } from '../config/db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.post('/upload', authenticate, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'يرجى إرفاق ملف صورة' });
    }
    const id = `med_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const checksum = crypto.createHash('sha256').update(req.file.buffer).digest('hex');

    await query(
      `INSERT INTO media_files (id, file_name, mime_type, file_size_bytes, file_data, checksum_sha256, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        id,
        req.file.originalname,
        req.file.mimetype,
        req.file.size,
        req.file.buffer,
        checksum,
        req.user.id,
      ]
    );

    return res.status(201).json({
      success: true,
      data: {
        id,
        fileName: req.file.originalname,
        mimeType: req.file.mimetype,
        fileSizeBytes: req.file.size,
        url: `/api/media/${id}`,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await query(
      'SELECT file_name, mime_type, file_data FROM media_files WHERE id = $1',
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'الصورة غير موجودة' });
    }
    const file = rows[0];
    res.setHeader('Content-Type', file.mime_type);
    res.setHeader('Cache-Control', 'no-cache');
    return res.send(Buffer.from(file.file_data));
  } catch (err) {
    return next(err);
  }
});

export default router;
