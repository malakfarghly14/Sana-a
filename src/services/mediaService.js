import { api } from './api.js';
import { site } from '../config/site.js';

export async function uploadImage(file) {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post('/media/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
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

export default {
  uploadImage,
  getMediaUrl,
};
