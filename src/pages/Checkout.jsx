import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { useCartStore } from '../store/cartStore.js';
import { useAuthStore } from '../store/authStore.js';
import { createOrder } from '../services/orderService.js';
import { ar } from '../content/ar.js';
import { site } from '../config/site.js';
import { routes } from '../config/routes.js';
import { Breadcrumb } from '../components/ui/Breadcrumb.jsx';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ShippingForm } from '../components/sections/checkout/ShippingForm.jsx';
import { PaymentMethodSelector } from '../components/sections/checkout/PaymentMethodSelector.jsx';
import { OrderSummaryCard } from '../components/sections/checkout/OrderSummaryCard.jsx';
import { OrderSuccess } from '../components/sections/checkout/OrderSuccess.jsx';

export function Checkout() {
  const navigate = useNavigate();
  const { items, hydratedProducts, hydrateCartProducts, clearCart } =
    useCartStore();
  const { user, isAuthenticated } = useAuthStore();

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    governorate: user?.governorate || ar.pages.checkout.governorates[0],
    address: user?.address || '',
    notes: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cash_on_delivery');
  const [cardValues, setCardValues] = useState({
    number: '',
    expiry: '',
    cvv: '',
  });
  const [walletPhone, setWalletPhone] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrderNumber, setPlacedOrderNumber] = useState('');

  useEffect(() => {
    hydrateCartProducts();
  }, [items.length, hydrateCartProducts]);

  const groupedBySeller = items.reduce((groups, item) => {
    const product = hydratedProducts[item.productId];
    if (!product) return groups;
    const sellerId = product.sellerId;
    if (!groups[sellerId]) {
      groups[sellerId] = { seller: product.seller, entries: [], subtotal: 0 };
    }
    groups[sellerId].entries.push({ ...item, product });
    groups[sellerId].subtotal += product.price * item.quantity;
    return groups;
  }, {});

  const sellerGroups = Object.values(groupedBySeller);
  const subtotal = sellerGroups.reduce((sum, g) => sum + g.subtotal, 0);
  const discountAmount = appliedCoupon?.discountAmount || 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingFee =
    discountedSubtotal >= site.freeShippingThreshold || subtotal === 0 ? 0 : 60;
  const total = discountedSubtotal + shippingFee;

  const handleShippingChange = (field, value) => {
    setShipping((prev) => ({ ...prev, [field]: value }));
  };

  const handleCardChange = (field, value) => {
    setCardValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleConfirmOrder = async () => {
    if (!isAuthenticated) {
      navigate(routes.LOGIN);
      return;
    }

    if (
      !shipping.fullName.trim() ||
      !shipping.phone.trim() ||
      !shipping.address.trim()
    ) {
      setError(ar.pages.checkout.errorRequired);
      return;
    }

    if (
      paymentMethod === 'card' &&
      (!cardValues.number.trim() ||
        !cardValues.expiry.trim() ||
        !cardValues.cvv.trim())
    ) {
      setError(ar.pages.checkout.errorCard);
      return;
    }

    if (paymentMethod === 'wallet' && !walletPhone.trim()) {
      setError(ar.pages.checkout.errorWallet);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const created = await createOrder({
        shippingAddress: `${shipping.address.trim()}، ${shipping.governorate}`,
        customerPhone: shipping.phone.trim(),
        paymentMethod,
        couponCode: appliedCoupon?.code || undefined,
        items: items.map((entry) => ({
          productId: entry.productId,
          quantity: entry.quantity,
        })),
      });
      setPlacedOrderNumber(created?.order_number || created?.orderNumber || '#SNA-NEW');
      clearCart(true);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'تعذر إتمام الطلب حالياً، يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrderNumber) {
    return (
      <div className="container-app py-12 sm:py-16">
        <OrderSuccess orderNumber={placedOrderNumber} />
      </div>
    );
  }

  return (
    <div className="container-app py-8 sm:py-12">
      <Breadcrumb
        items={[
          { label: ar.pages.products.breadcrumbHome, to: routes.HOME },
          { label: ar.pages.cart.title, to: routes.CART },
          { label: ar.pages.checkout.title },
        ]}
      />

      <SectionHeading
        eyebrow={ar.pages.checkout.eyebrow}
        title={ar.pages.checkout.title}
        subtitle={ar.pages.checkout.subtitle}
      />

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={ar.pages.cart.emptyTitle}
          subtitle={ar.pages.cart.emptySubtitle}
          actionLabel={ar.pages.cart.browseCta}
          actionTo={routes.PRODUCTS}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <ShippingForm values={shipping} onChange={handleShippingChange} />
            <PaymentMethodSelector
              method={paymentMethod}
              onMethodChange={setPaymentMethod}
              cardValues={cardValues}
              onCardChange={handleCardChange}
              walletPhone={walletPhone}
              onWalletPhoneChange={setWalletPhone}
            />
          </div>

          <div className="lg:col-span-5">
            <OrderSummaryCard
              sellerGroups={sellerGroups}
              subtotal={subtotal}
              discountAmount={discountAmount}
              shippingFee={shippingFee}
              total={total}
              appliedCoupon={appliedCoupon}
              onApplyCoupon={setAppliedCoupon}
              onRemoveCoupon={() => setAppliedCoupon(null)}
              error={error}
              onConfirm={handleConfirmOrder}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default Checkout;
