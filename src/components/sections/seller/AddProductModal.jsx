import { useEffect, useState } from 'react';
import { ChevronDown, Upload, X } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { getMainCategories } from '../../../services/categoryService.js';
import {
  uploadImage,
  getMediaUrl,
  extractMediaFileId,
} from '../../../services/mediaService.js';
import { useToastStore } from '../../../store/toastStore.js';
import { Modal } from '../../ui/Modal.jsx';
import { Input } from '../../ui/Input.jsx';
import { Button } from '../../ui/Button.jsx';

export function AddProductModal({ isOpen, onClose, onSave, initialProduct = null }) {
  const copy = ar.sellerPortal.products;
  const isEdit = Boolean(initialProduct);
  const showToast = useToastStore((s) => s.showToast);
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    categoryId: 'cat_1',
    price: '',
    originalPrice: '',
    stock: '5',
    material: '',
    dimensions: '',
    description: '',
  });

  useEffect(() => {
    getMainCategories().then(setCategories);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    if (initialProduct) {
      setForm({
        name: initialProduct.name || '',
        categoryId: initialProduct.categoryId || 'cat_1',
        price: String(initialProduct.price ?? ''),
        originalPrice: initialProduct.originalPrice
          ? String(initialProduct.originalPrice)
          : '',
        stock: String(initialProduct.stock ?? '1'),
        material: initialProduct.material || '',
        dimensions: initialProduct.dimensions || '',
        description: initialProduct.description || '',
      });
      setImages(
        (initialProduct.images || []).map((url) => ({
          url,
          fileId: extractMediaFileId(url),
        }))
      );
    } else {
      setForm({
        name: '',
        categoryId: 'cat_1',
        price: '',
        originalPrice: '',
        stock: '5',
        material: '',
        dimensions: '',
        description: '',
      });
      setImages([]);
    }
  }, [isOpen, initialProduct]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleFilesChange = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadedItems = [];
      for (const file of files) {
        try {
          const uploaded = await uploadImage(file);
          if (uploaded?.id) {
            uploadedItems.push({
              url: getMediaUrl(uploaded.id),
              fileId: uploaded.id,
            });
          }
        } catch (err) {
          showToast({ title: err?.message || `تعذر رفع الصورة: ${file.name}` });
        }
      }
      if (uploadedItems.length > 0) {
        setImages((prev) => [...prev, ...uploadedItems]);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.price || uploading) return;
    const imageUrls = images.map((img) => (typeof img === 'string' ? img : img.url)).filter(Boolean);
    const imageFileIds = images
      .map((img) => (typeof img === 'string' ? extractMediaFileId(img) : img.fileId))
      .filter(Boolean);
    onSave({
      ...form,
      images: imageUrls,
      imageFileIds,
      imageFileId: imageFileIds[0] || undefined,
    });
    setImages([]);
    setForm({
      name: '',
      categoryId: 'cat_1',
      price: '',
      originalPrice: '',
      stock: '5',
      material: '',
      dimensions: '',
      description: '',
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={isEdit ? 'تعديل بيانات المنتج' : copy.addModalTitle}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Multi-image upload */}
        <div>
          <span className="block text-xs font-bold text-brand-dark mb-1.5">
            {copy.fields.images}
          </span>

          <label
            htmlFor="new-prd-images"
            className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-brand-borderDark bg-brand-cream/60 hover:border-brand-primary p-5 text-center transition-colors cursor-pointer"
          >
            <span className="w-10 h-10 rounded-pill bg-brand-accentSoft text-brand-primary flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </span>
            <span className="text-xs font-bold text-brand-dark">
              {uploading ? 'جاري رفع الصور على السيرفر...' : copy.fields.imagesHint}
            </span>
          </label>
          <input
            id="new-prd-images"
            type="file"
            accept="image/*"
            multiple
            disabled={uploading}
            onChange={handleFilesChange}
            className="sr-only"
          />

          {images.length > 0 && (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 mt-3">
              {images.map((item, idx) => {
                const src = typeof item === 'string' ? item : item.url;
                return (
                  <div
                    key={`${src}_${idx}`}
                    className="relative aspect-square rounded-md overflow-hidden border border-brand-border bg-brand-cream"
                  >
                  <img
                    src={src}
                    alt={`صورة ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    aria-label="حذف الصورة"
                    className="absolute top-1 right-1 w-5 h-5 rounded-pill bg-brand-dark/80 text-brand-textLight flex items-center justify-center hover:bg-brand-danger transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="new-prd-name"
            label={copy.fields.name}
            value={form.name}
            onChange={(e) => handleChange('name', e.target.value)}
            required
          />

          <div>
            <label
              htmlFor="new-prd-cat"
              className="block text-xs font-bold text-brand-dark mb-1.5"
            >
              {copy.fields.category}
            </label>
            <div className="relative">
              <select
                id="new-prd-cat"
                value={form.categoryId}
                onChange={(e) => handleChange('categoryId', e.target.value)}
                className="w-full appearance-none rounded-md bg-brand-surface border border-brand-border px-4 py-2.5 pl-9 text-sm text-brand-text focus:outline-none focus:border-brand-primary cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-brand-muted pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="new-prd-price"
            type="number"
            min={1}
            label={copy.fields.price}
            value={form.price}
            onChange={(e) => handleChange('price', e.target.value)}
            required
          />
          <Input
            id="new-prd-orig"
            type="number"
            min={1}
            label={copy.fields.originalPrice}
            value={form.originalPrice}
            onChange={(e) => handleChange('originalPrice', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            id="new-prd-stock"
            type="number"
            min={0}
            label={copy.fields.stock}
            value={form.stock}
            onChange={(e) => handleChange('stock', e.target.value)}
          />
          <Input
            id="new-prd-mat"
            label={copy.fields.material}
            value={form.material}
            onChange={(e) => handleChange('material', e.target.value)}
          />
          <Input
            id="new-prd-dim"
            label={copy.fields.dimensions}
            value={form.dimensions}
            onChange={(e) => handleChange('dimensions', e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="new-prd-desc"
            className="block text-xs font-bold text-brand-dark mb-1.5"
          >
            {copy.fields.description}
          </label>
          <textarea
            id="new-prd-desc"
            rows={3}
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
            className="w-full rounded-md bg-brand-surface border border-brand-border px-4 py-2.5 text-sm text-brand-text focus:outline-none focus:border-brand-primary resize-y"
          />
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <Button type="button" variant="secondary" size="md" onClick={onClose}>
            {ar.common.close}
          </Button>
          <Button type="submit" variant="primary" size="md" className="px-8">
            {copy.saveButton}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default AddProductModal;
