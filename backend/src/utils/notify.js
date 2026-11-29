import crypto from 'node:crypto';
import { query } from '../config/db.js';

export async function createNotification(
  dbClient,
  { userId = null, portal, title, message, type = 'info', linkUrl = null }
) {
  const id = `ntf_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`;
  const runner = dbClient || { query };
  await runner.query(
    `INSERT INTO notifications (id, user_id, portal, title, message, type, link_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [id, userId, portal, title, message, type, linkUrl]
  );
  return id;
}

export default createNotification;
