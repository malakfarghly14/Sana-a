import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2, Store, Plus, Minus } from 'lucide-react';
import { useCartStore } from '../store/cartStore.js';
import { ar } from '../content/ar.js';
import { site } from '../config/site.js';
import { routes } from '../config/routes.js';
import { formatPrice, formatNumber } from '../utils/formatPrice.js';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';

export function Cart() {
  const {
    items,
    hydratedProducts,
    hydrateCartProducts,
    updateQuantity,
    removeItem,
  } = useCartStore();

  useEffect(() => {
    hydrateCartProducts();
  }, [items.length, hydrateCartProducts]);

  // Group cart items by sellerId (multi-vendor support)
  const groupedBySeller = items.reduce((groups, item) => {
    const product = hydratedProducts[item.productId];
    if (!product) return groups;
    const sellerId = product.sellerId;
    if (!groups[sellerId]) {
      groups[sellerId] = {
        seller: product.seller,
        entries: [],
        subtotal: 0,
      };
    }
    groups[sellerId].entries.push({ ...item, product });
    groups[sellerId].subtotal += product.price * item.quantity;
    return groups;
  }, {});

  const sellerGroups = Object.values(groupedBySeller);
  const totalAmount = sellerGroups.reduce((sum, g) => sum + g.subtotal, 0);
  const remainingForFreeShipping = Math.max(
    0,
    site.freeShippingThreshold - totalAmount
  );

  return (
    <div className="container-app py-10 sm:py-14">
      <SectionHeading
        title={ar.pages.cart.title}
        subtitle={ar.pages.cart.subtitle}
      />

      {items.length === 0 ? (
        <div className="animate-page-enter">
          <EmptyState
            icon={ShoppingBag}
            title={ar.pages.cart.emptyTitle}
            subtitle={ar.pages.cart.emptySubtitle}
            actionLabel={ar.pages.cart.browseCta}
            actionTo={routes.PRODUCTS}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-page-enter">
          <div className="lg:col-span-8 space-y-6">
            {sellerGroups.map((group, idx) => (
              <Card
                key={group.seller?.id}
                className="p-5 animate-card-in"
                style={{ animationDelay: `${idx * 70}ms` }}
              >
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-brand-border">
                  <Store className="w-4 h-4 text-brand-primary" />
                  <span className="text-sm font-bold text-brand-dark">
                    {ar.pages.cart.sellerGroupLabel} {group.seller?.storeName}
                  </span>
                </div>

                <div className="space-y-4">
                  {group.entries.map(({ product, quantity }) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between gap-4 pb-4 border-b border-brand-border last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={product.images?.[0]}
                          alt={product.name}
                          className="w-16 h-16 rounded-md object-cover bg-brand-cream shrink-0"
                        />
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-brand-dark truncate">
                            {product.name}
                          </h3>
                          <p className="text-xs text-brand-muted mt-0.5">
                            {formatPrice(product.price)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div dir="ltr" className="inline-flex items-center border border-brand-border rounded-pill bg-brand-cream">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(product.id, quantity - 1)
                            }
                            className="p-2 text-brand-dark hover:text-brand-primary transition-colors cursor-pointer"
                            aria-label="تقليل الكمية"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="min-w-[2rem] text-center text-xs font-extrabold text-brand-dark leading-none tabular-nums">
                            {formatNumber(quantity)}
                          </span>
                          <button
                            type="button"
                            disabled={quantity >= (product.stock ?? 99)}
                            onClick={() =>
                              updateQuantity(product.id, quantity + 1)
                            }
                            className="p-2 text-brand-dark hover:text-brand-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            aria-label="زيادة الكمية"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(product.id)}
                          aria-label={ar.pages.cart.removeItem}
                          className="p-2 text-brand-muted hover:text-brand-danger transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3 border-t border-brand-border flex items-center justify-between text-sm">
                  <span className="text-brand-muted">
                    {ar.pages.cart.subtotalLabel}
                  </span>
                  <span className="font-bold text-brand-dark">
                    {formatPrice(group.subtotal)}
                  </span>
                </div>
              </Card>
            ))}
          </div>

          <div className="lg:col-span-4">
            <Card className="p-6 bg-brand-cream sticky top-24">
              <div className="mb-4 p-3 rounded-md bg-brand-surface border border-brand-border text-xs font-semibold text-brand-dark">
                {remainingForFreeShipping > 0
                  ? ar.pages.cart.freeShippingRemaining.replace(
                      '{amount}',
                      formatPrice(remainingForFreeShipping)
                    )
                  : ar.pages.cart.freeShippingAchieved}
              </div>

              <div className="flex items-center justify-between text-base font-extrabold text-brand-dark mb-6">
                <span>{ar.pages.cart.totalLabel}</span>
                <span>{formatPrice(totalAmount)}</span>
              </div>

              <Link to={routes.CHECKOUT}>
                <Button variant="primary" size="lg" className="w-full">
                  {ar.pages.cart.checkoutCta}
                </Button>
              </Link>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;
