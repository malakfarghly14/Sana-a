import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useSellerStore } from '../../store/sellerStore.js';
import { ar } from '../../content/ar.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { SellerProductsTable } from '../../components/sections/seller/SellerProductsTable.jsx';
import { AddProductModal } from '../../components/sections/seller/AddProductModal.jsx';
import { DiscountModal } from '../../components/sections/seller/DiscountModal.jsx';

export function SellerProducts() {
  const {
    products,
    addProduct,
    updateProduct,
    applyProductDiscount,
    toggleProductStatus,
    deleteProduct,
  } = useSellerStore();
  const copy = ar.sellerPortal.products;

  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [discountTarget, setDiscountTarget] = useState(null);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <SectionHeading
          title={copy.title}
          subtitle={copy.subtitle}
          className="mb-0"
        />
        <Button variant="primary" size="md" onClick={() => setAddOpen(true)}>
          <Plus className="w-4 h-4" />
          <span>{copy.addButton}</span>
        </Button>
      </div>

      <SellerProductsTable
        products={products}
        onOpenEdit={setEditTarget}
        onOpenDiscount={setDiscountTarget}
        onToggleStatus={toggleProductStatus}
        onDelete={deleteProduct}
      />

      <AddProductModal
        isOpen={addOpen || Boolean(editTarget)}
        initialProduct={editTarget}
        onClose={() => {
          setAddOpen(false);
          setEditTarget(null);
        }}
        onSave={(payload) => {
          if (editTarget) {
            updateProduct(editTarget.id, payload);
          } else {
            addProduct(payload);
          }
        }}
      />

      <DiscountModal
        product={discountTarget}
        onClose={() => setDiscountTarget(null)}
        onSave={applyProductDiscount}
      />
    </div>
  );
}

export default SellerProducts;
