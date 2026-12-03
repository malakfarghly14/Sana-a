import { useEffect, useMemo, useState } from 'react';
import { ImagePlus, Images, Star, Trash2, Search, Check, Loader2 } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { getMediaUrl, uploadImage } from '../../services/mediaService.js';
import { useToastStore } from '../../store/toastStore.js';
import { formatPrice, formatNumber } from '../../utils/formatPrice.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Modal } from '../../components/ui/Modal.jsx';

export function AdminProducts() {
  const showToast = useToastStore((s) => s.showToast);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [editing, setEditing] = useState(null);
  const [draftImages, setDraftImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const list = await adminService.getProducts();
      setProducts(Array.isArray(list) ? list : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const categories = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      if (p.category_id && p.category_name) {
        map.set(p.category_id, p.category_name);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category_id !== categoryFilter) return false;
      if (!q) return true;
      return (
        (p.name || '').toLowerCase().includes(q) ||
        (p.store_name || '').toLowerCase().includes(q) ||
        (p.seller_city || '').toLowerCase().includes(q) ||
        (p.category_name || '').toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter]);

  const openEditor = (product) => {
    const imgs = Array.isArray(product.image_file_ids) && product.image_file_ids.length > 0
      ? product.image_file_ids.filter(Boolean)
      : product.primary_image_file_id
      ? [product.primary_image_file_id]
      : [];
    setEditing(product);
    setDraftImages(imgs);
  };

  const handleUploadFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadedIds = [];
      for (const file of files) {
        const res = await uploadImage(file);
        if (res?.id) uploadedIds.push(res.id);
      }
      if (uploadedIds.length > 0) {
        setDraftImages((prev) => [...prev, ...uploadedIds]);
        showToast({ title: `تم رفع ${uploadedIds.length} صورة بنجاح`, variant: 'success' });
      }
    } catch (err) {
      showToast({ title: err?.message || 'تعذر رفع الصورة', variant: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const makePrimary = (idx) => {
    if (idx === 0) return;
    setDraftImages((prev) => {
      const next = [...prev];
      const [chosen] = next.splice(idx, 1);
      return [chosen, ...next];
    });
  };

  const removeImage = (idx) => {
    setDraftImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    if (!editing || draftImages.length === 0) {
      showToast({ title: 'يرجى إضافة صورة واحدة على الأقل للمنتج', variant: 'error' });
      return;
    }
    setSaving(true);
    try {
      const res = await adminService.updateProductImages(editing.id, draftImages);
      if (res) {
        setProducts((prev) =>
          prev.map((p) =>
            p.id === editing.id
              ? {
                  ...p,
                  primary_image_file_id: draftImages[0],
                  image_file_ids: [...draftImages],
                }
              : p
          )
        );
        showToast({ title: 'تم حفظ صور المنتج وتحديثها في المتجر بنجاح', variant: 'success' });
        setEditing(null);
      }
    } catch (err) {
      showToast({ title: err?.message || 'تعذر حفظ التعديلات', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <SectionHeading
          title="إدارة صور المنتجات"
          subtitle="استعراض جميع منتجات الورش وتعديل أو استبدال صورها مباشرة في المتجر."
          className="mb-0"
        />
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2.5 rounded-full border border-brand-border bg-brand-surface text-sm font-bold text-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          >
            <option value="all">كل التصنيفات ({formatNumber(products.length)})</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <div className="w-full sm:w-64">
            <Input
              type="search"
              shape="pill"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث بالمنتج أو الورشة أو المحافظة..."
              rightIcon={<Search className="w-4 h-4 text-brand-muted" />}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-brand-muted gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="font-bold">جاري تحميل المنتجات...</span>
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-10 text-center text-brand-muted font-bold">
          لا توجد منتجات مطابقة لبحثك.
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((product) => {
            const thumbUrl = getMediaUrl(product.primary_image_file_id);
            const count = Array.isArray(product.image_file_ids)
              ? product.image_file_ids.length
              : product.primary_image_file_id
              ? 1
              : 0;

            return (
              <Card
                key={product.id}
                className="overflow-hidden flex flex-col border border-brand-border bg-brand-surface"
              >
                <div className="relative aspect-[4/3] bg-brand-cream overflow-hidden">
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-brand-muted text-xs font-bold">
                      بدون صورة
                    </div>
                  )}
                  <div className="absolute top-2.5 right-2.5">
                    <Badge variant="dark">{product.category_name}</Badge>
                  </div>
                  <div className="absolute bottom-2.5 left-2.5 bg-black/70 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Images className="w-3.5 h-3.5" />
                    <span>{formatNumber(count)}</span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-brand-muted mb-1">
                      {product.store_name} {product.seller_city ? `• ${product.seller_city}` : ''}
                    </p>
                    <h3 className="font-bold text-brand-dark line-clamp-2 text-sm leading-snug">
                      {product.name}
                    </h3>
                    <p className="text-sm font-extrabold text-brand-primary mt-1.5">
                      {formatPrice(product.price)}
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => openEditor(product)}
                  >
                    <ImagePlus className="w-4 h-4" />
                    <span>تعديل الصور</span>
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => !saving && setEditing(null)}
        title={editing ? `تعديل صور: ${editing.name}` : 'تعديل صور المنتج'}
        size="lg"
      >
        {editing && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-brand-cream/60 p-3.5 rounded-xl border border-brand-border">
              <div className="text-xs text-brand-muted font-bold">
                الصورة الأولى تظهر كصورة رئيسية للمنتج في المتجر. يمكنك رفع صور جديدة أو حذف الصور القديمة.
              </div>
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-dark text-brand-textLight text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity">
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ImagePlus className="w-4 h-4" />
                )}
                <span>{uploading ? 'جاري الرفع...' : 'رفع صور جديدة'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  disabled={uploading || saving}
                  onChange={handleUploadFiles}
                />
              </label>
            </div>

            {draftImages.length === 0 ? (
              <div className="py-10 text-center border-2 border-dashed border-brand-border rounded-xl text-brand-muted font-bold text-sm">
                لا توجد صور حالياً. يرجى رفع صورة واحدة على الأقل.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 max-h-[360px] overflow-y-auto p-1">
                {draftImages.map((fileId, idx) => (
                  <div
                    key={`${fileId}_${idx}`}
                    className="relative group rounded-xl overflow-hidden border border-brand-border bg-brand-cream aspect-square"
                  >
                    <img
                      src={getMediaUrl(fileId)}
                      alt={`صورة ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute top-2 right-2 bg-brand-primary text-white text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow">
                        <Star className="w-3 h-3 fill-current" />
                        رئيسية
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-between gap-1">
                      {idx !== 0 ? (
                        <button
                          type="button"
                          onClick={() => makePrimary(idx)}
                          className="text-[11px] font-bold text-white bg-white/20 hover:bg-white/30 px-2 py-1 rounded-md backdrop-blur-sm transition-colors"
                        >
                          تعيين رئيسية
                        </button>
                      ) : (
                        <span className="text-[11px] font-bold text-white/90 px-1">
                          الصورة الأساسية
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="p-1.5 rounded-md bg-red-600/90 hover:bg-red-600 text-white transition-colors"
                        title="حذف الصورة"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-brand-border">
              <Button
                variant="outline"
                size="md"
                onClick={() => setEditing(null)}
                disabled={saving}
              >
                إلغاء
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleSave}
                disabled={saving || uploading || draftImages.length === 0}
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>{saving ? 'جاري الحفظ...' : 'حفظ التعديلات'}</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default AdminProducts;
