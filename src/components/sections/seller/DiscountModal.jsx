import { useEffect, useState } from 'react';
import { ar } from '../../../content/ar.js';
import { Modal } from '../../ui/Modal.jsx';
import { Input } from '../../ui/Input.jsx';
import { Button } from '../../ui/Button.jsx';

export function DiscountModal({ product, onClose, onSave }) {
  const copy = ar.sellerPortal.products;
  const [salePrice, setSalePrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');

  useEffect(() => {
    if (!product) return;
    setSalePrice(String(product.price));
    setOriginalPrice(String(product.originalPrice || product.price));
  }, [product]);

  if (!product) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!salePrice) return;
    const orig = Number(originalPrice);
    const sale = Number(salePrice);
    onSave(product.id, sale, orig > sale ? orig : null);
    onClose();
  };

  const handleClearDiscount = () => {
    const restored = product.originalPrice || product.price;
    onSave(product.id, restored, null);
    onClose();
  };

  return (
    <Modal
      isOpen={Boolean(product)}
      onClose={onClose}
      title={`${copy.discountModalTitle} — ${product.name}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="disc-orig-price"
          type="number"
          min={1}
          label={copy.fields.originalPrice}
          value={originalPrice}
          onChange={(e) => setOriginalPrice(e.target.value)}
        />
        <Input
          id="disc-sale-price"
          type="number"
          min={1}
          label={copy.fields.salePrice}
          value={salePrice}
          onChange={(e) => setSalePrice(e.target.value)}
          required
        />

        <div className="flex flex-col gap-2 pt-2">
          <Button type="submit" variant="primary" size="md" className="w-full">
            {copy.saveButton}
          </Button>
          {product.originalPrice && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleClearDiscount}
              className="w-full text-xs"
            >
              {copy.fields.removeDiscount}
            </Button>
          )}
        </div>
      </form>
    </Modal>
  );
}

export default DiscountModal;
