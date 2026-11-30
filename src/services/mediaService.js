import { api } from './api.js';
import { site } from '../config/site.js';

export async function uploadImage(file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post('/media/upload', formData, {
    timeout: 30000,
  });
  return res.data?.data;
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
