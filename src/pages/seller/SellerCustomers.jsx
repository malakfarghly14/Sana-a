import { useState } from 'react';
import { Award, MapPin, Search, Users } from 'lucide-react';
import { useSellerStore } from '../../store/sellerStore.js';
import { ar } from '../../content/ar.js';
import { formatPrice, formatNumber } from '../../utils/formatPrice.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';

export function SellerCustomers() {
  const orders = useSellerStore((state) => state.orders);
  const [search, setSearch] = useState('');
  const copy = ar.sellerPortal.customers;

  // Aggregate customer purchase stats from seller orders
  const customerMap = orders.reduce((acc, order) => {
    const key = order.customerName;
    const pieces = order.items.reduce((sum, item) => sum + item.qty, 0);

    if (!acc[key]) {
      acc[key] = {
        name: order.customerName,
        city: order.city,
        ordersCount: 0,
        piecesCount: 0,
        totalSpent: 0,
        lastOrderAt: order.createdAt,
      };
    }

    acc[key].ordersCount += 1;
    acc[key].piecesCount += pieces;
    acc[key].totalSpent += order.subtotal;
    return acc;
  }, {});

  const sortedCustomers = Object.values(customerMap).sort(
    (a, b) => b.totalSpent - a.totalSpent
  );

  const topBuyers = sortedCustomers.slice(0, 3);

  const filteredCustomers = sortedCustomers.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <SectionHeading
          title={copy.title}
          subtitle={copy.subtitle}
          className="mb-0"
        />

        <div className="w-full sm:w-64 shrink-0">
          <Input
            type="search"
            shape="pill"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={copy.searchPlaceholder}
            rightIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Top Buyers Section */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-5 h-5 text-brand-primary" />
          <h2 className="text-base font-extrabold text-brand-dark">
            {copy.topBuyersTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topBuyers.map((buyer, idx) => (
            <Card key={buyer.name} className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="w-10 h-10 rounded-pill bg-brand-accentSoft text-brand-primary font-extrabold text-sm flex items-center justify-center">
                    {buyer.name.charAt(0)}
                  </div>
                  <Badge variant={idx === 0 ? 'primary' : 'accent'}>
                    #{formatNumber(idx + 1)}
                  </Badge>
                </div>

                <h3 className="text-base font-extrabold text-brand-dark">
                  {buyer.name}
                </h3>
                <p className="text-xs text-brand-muted inline-flex items-center gap-1 mt-1 mb-4">
                  <MapPin className="w-3.5 h-3.5 text-brand-primary" />
                  <span>{buyer.city}</span>
                </p>
              </div>

              <div className="pt-3 border-t border-brand-border flex items-center justify-between text-xs">
                <span className="font-bold text-brand-muted">
                  {formatNumber(buyer.ordersCount)} {copy.ordersCountLabel} ·{' '}
                  {formatNumber(buyer.piecesCount)} {copy.piecesBoughtLabel}
                </span>
                <span className="text-sm font-extrabold text-brand-primary">
                  {formatPrice(buyer.totalSpent)}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* All Customers: Mobile Cards + Desktop Table */}
      <section>
        <h2 className="text-base font-extrabold text-brand-dark mb-4">
          {copy.allCustomersTitle} ({formatNumber(filteredCustomers.length)})
        </h2>

        {filteredCustomers.length === 0 ? (
          <EmptyState icon={Users} title={ar.common.empty} />
        ) : (
          <Card className="overflow-hidden">
            {/* Mobile view (< md) */}
            <div className="divide-y divide-brand-border md:hidden">
              {filteredCustomers.map((customer) => (
                <div key={customer.name} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-brand-dark">
                      {customer.name}
                    </span>
                    <span className="text-sm font-extrabold text-brand-primary">
                      {formatPrice(customer.totalSpent)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-brand-muted">
                    <span>{customer.city}</span>
                    <span>
                      {formatNumber(customer.ordersCount)} {copy.ordersCountLabel}{' '}
                      · {customer.lastOrderAt}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop table (md+) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b border-brand-border bg-brand-cream/60 text-xs font-extrabold text-brand-muted">
                    <th className="p-4 text-right">{ar.sellerPortal.orders.customerLabel}</th>
                    <th className="p-4 text-right">{ar.sellerPortal.profile.city}</th>
                    <th className="p-4 text-right">{copy.ordersCountLabel}</th>
                    <th className="p-4 text-right">{copy.piecesBoughtLabel}</th>
                    <th className="p-4 text-right">{copy.totalSpentLabel}</th>
                    <th className="p-4 text-right">{copy.lastOrderLabel}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr
                      key={customer.name}
                      className="border-b border-brand-border last:border-b-0 hover:bg-brand-cream/30 transition-colors"
                    >
                      <td className="p-4 font-extrabold text-brand-dark">
                        {customer.name}
                      </td>
                      <td className="p-4 text-xs text-brand-muted">
                        {customer.city}
                      </td>
                      <td className="p-4 font-bold text-brand-dark">
                        {formatNumber(customer.ordersCount)}
                      </td>
                      <td className="p-4 font-bold text-brand-textSecondary">
                        {formatNumber(customer.piecesCount)}
                      </td>
                      <td className="p-4 font-extrabold text-brand-primary">
                        {formatPrice(customer.totalSpent)}
                      </td>
                      <td className="p-4 text-xs text-brand-muted">
                        {customer.lastOrderAt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}

export default SellerCustomers;
