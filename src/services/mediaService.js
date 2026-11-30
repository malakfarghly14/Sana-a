import { site } from '../config/site.js';

const MAX_DIRECT_SIZE = 1.5 * 1024 * 1024; // 1.5 MB (safe below Vercel 4.5 MB limit)

async function compressImageIfNeeded(file) {
  if (!file || file.size <= MAX_DIRECT_SIZE || !file.type?.startsWith('image/')) {
    return file;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/webp', 0.85)
    );
    if (!blob) return file;
    const nextName = file.name.replace(/\.[^.]+$/, '') + '.webp';
    return new File([blob], nextName, { type: 'image/webp' });
  } catch {
    return file;
  }
}

export async function uploadImage(file) {
  const prepared = await compressImageIfNeeded(file);
  const formData = new FormData();
  formData.append('file', prepared);

  const token = localStorage.getItem('sonaa_token');
  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${site.apiBaseUrl}/media/upload`, {
    method: 'POST',
    headers,
    body: formData,
  });

  if (res.status === 401 && typeof window !== 'undefined') {
    localStorage.removeItem('sonaa_token');
    localStorage.removeItem('sonaa_auth_user');
    window.dispatchEvent(new Event('sonaa:unauthorized'));
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.success) {
    throw new Error(json?.message || `فشل رفع الصورة (${res.status})`);
  }
  return json.data;
}

export function getMediaUrl(fileId) {
  if (!fileId) return null;
  if (fileId.startsWith('http') || fileId.startsWith('/') || fileId.startsWith('data:')) {
    return fileId;
  }
  return `${site.apiBaseUrl}/media/${fileId}?v=3`;
}

export function extractMediaFileId(urlOrId) {
  if (!urlOrId || typeof urlOrId !== 'string') return null;
  if (urlOrId.startsWith('med_')) return urlOrId;
  const match = urlOrId.match(/\/media\/([^/?#]+)/);
  return match ? match[1] : null;
}

export default {
  uploadImage,
  getMediaUrl,
  extractMediaFileId,
};
