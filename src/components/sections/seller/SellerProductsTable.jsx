import { Tag, Trash2, Power, Pencil } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { formatPrice, formatNumber } from '../../../utils/formatPrice.js';
import { Card } from '../../ui/Card.jsx';
import { Badge } from '../../ui/Badge.jsx';

export function SellerProductsTable({
  products = [],
  onOpenEdit,
  onOpenDiscount,
  onToggleStatus,
  onDelete,
}) {
  const copy = ar.sellerPortal.products;

  return (
    <>
      {/* Mobile Card List (< md) */}
      <div className="space-y-3 md:hidden">
        {products.map((product) => {
          const isActive = product.status === 'active';
          return (
            <Card key={product.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={product.images?.[0]}
                    alt={product.name}
                    className="w-14 h-14 rounded-md object-cover bg-brand-cream shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-brand-dark truncate">
                      {product.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm font-bold text-brand-primary">
                        {formatPrice(product.price)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-xs text-brand-muted line-through">
                          {formatPrice(product.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <Badge variant={isActive ? 'success' : 'warning'} dot>
                  {isActive ? copy.statusActive : copy.statusInactive}
                </Badge>
              </div>

              <div className="flex items-center justify-between text-xs text-brand-muted pt-2 border-t border-brand-border">
                <span>
                  {copy.table.stock}:{' '}
                  <strong className="text-brand-dark">
                    {formatNumber(product.stock)}
                  </strong>
                </span>
                {product.originalPrice && (
                  <Badge variant="accent" className="text-[10px]">
                    {copy.offerBadge}
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenEdit?.(product)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-brand-border bg-brand-surface px-3 py-2 text-xs font-bold text-brand-dark hover:border-brand-primary transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>تعديل</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenDiscount(product)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-brand-border bg-brand-cream px-3 py-2 text-xs font-bold text-brand-primary hover:border-brand-primary transition-colors cursor-pointer"
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>{copy.discountButton}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleStatus(product.id)}
                  aria-label="تغيير الحالة"
                  className="p-2 rounded-md border border-brand-border text-brand-dark hover:border-brand-primary transition-colors cursor-pointer"
                >
                  <Power className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(product.id)}
                  aria-label={copy.deleteButton}
                  className="p-2 rounded-md border border-brand-border text-brand-muted hover:text-brand-danger hover:border-brand-danger transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Desktop / Tablet Table (md+) */}
      <Card className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-brand-border bg-brand-cream/60 text-xs font-extrabold text-brand-muted">
              <th className="p-4 text-right">{copy.table.product}</th>
              <th className="p-4 text-right">{copy.table.price}</th>
              <th className="p-4 text-right">{copy.table.stock}</th>
              <th className="p-4 text-right">{copy.table.status}</th>
              <th className="p-4 text-left">{copy.table.actions}</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const isActive = product.status === 'active';
              return (
                <tr
                  key={product.id}
                  className="border-b border-brand-border last:border-b-0 hover:bg-brand-cream/30 transition-colors"
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.images?.[0]}
                        alt={product.name}
                        className="w-12 h-12 rounded-md object-cover bg-brand-cream shrink-0"
                      />
                      <div>
                        <p className="font-bold text-brand-dark">
                          {product.name}
                        </p>
                        {product.originalPrice && (
                          <Badge variant="accent" className="mt-1 text-[10px]">
                            {copy.offerBadge}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="p-4 font-bold text-brand-dark">
                    <div>{formatPrice(product.price)}</div>
                    {product.originalPrice && (
                      <div className="text-xs text-brand-muted line-through">
                        {formatPrice(product.originalPrice)}
                      </div>
                    )}
                  </td>

                  <td className="p-4 font-bold text-brand-textSecondary">
                    {formatNumber(product.stock)}
                  </td>

                  <td className="p-4">
                    <Badge variant={isActive ? 'success' : 'warning'} dot>
                      {isActive ? copy.statusActive : copy.statusInactive}
                    </Badge>
                  </td>

                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenEdit?.(product)}
                        className="inline-flex items-center gap-1 rounded-md border border-brand-border bg-brand-surface px-2.5 py-1.5 text-xs font-bold text-brand-dark hover:border-brand-primary transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>تعديل</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenDiscount(product)}
                        className="inline-flex items-center gap-1 rounded-md border border-brand-border bg-brand-surface px-2.5 py-1.5 text-xs font-bold text-brand-primary hover:border-brand-primary transition-colors cursor-pointer"
                      >
                        <Tag className="w-3.5 h-3.5" />
                        <span>{copy.discountButton}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleStatus(product.id)}
                        aria-label="تغيير الحالة"
                        className="p-1.5 rounded-md border border-brand-border text-brand-dark hover:border-brand-primary transition-colors cursor-pointer"
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(product.id)}
                        aria-label={copy.deleteButton}
                        className="p-1.5 rounded-md border border-brand-border text-brand-muted hover:text-brand-danger hover:border-brand-danger transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </>
  );
}

export default SellerProductsTable;
