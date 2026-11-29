import { ar } from '../../../content/ar.js';
import { formatNumber } from '../../../utils/formatPrice.js';
import { CompareProductCell } from './CompareProductCell.jsx';

function getAvailabilityLabel(stock) {
  if (stock <= 0) return ar.pages.compare.availability.outOfStock;
  if (stock <= 2) return ar.pages.compare.availability.lowStock;
  return ar.pages.compare.availability.inStock;
}

export function CompareTable({ products, onRemove }) {
  const rows = [
    {
      id: 'rating',
      label: ar.pages.compare.rows.rating,
      render: (p) => formatNumber(p.rating),
    },
    {
      id: 'material',
      label: ar.pages.compare.rows.material,
      render: (p) => p.material || '—',
    },
    {
      id: 'dimensions',
      label: ar.pages.compare.rows.dimensions,
      render: (p) => p.dimensions || '—',
    },
    {
      id: 'availability',
      label: ar.pages.compare.rows.availability,
      render: (p) => getAvailabilityLabel(p.stock),
    },
  ];

  return (
    <div className="rounded-xl bg-brand-surface border border-brand-border overflow-x-auto shadow-sm">
      <table className="w-full min-w-[680px] border-collapse text-sm">
        <tbody>
          <tr className="border-b border-brand-border">
            <th className="w-40 p-5 text-right font-extrabold text-brand-dark align-middle bg-brand-surface border-l border-brand-border">
              {ar.pages.compare.rows.product}
            </th>
            {products.map((product) => (
              <td
                key={product.id}
                className="p-5 align-top border-l border-brand-border last:border-l-0"
              >
                <CompareProductCell product={product} onRemove={onRemove} />
              </td>
            ))}
          </tr>

          {rows.map((row) => (
            <tr
              key={row.id}
              className="border-b border-brand-border last:border-b-0"
            >
              <th className="p-5 text-right font-extrabold text-brand-dark bg-brand-surface border-l border-brand-border">
                {row.label}
              </th>
              {products.map((product) => (
                <td
                  key={product.id}
                  className="p-5 text-left font-medium text-brand-textSecondary border-l border-brand-border last:border-l-0"
                >
                  {row.render(product)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CompareTable;
