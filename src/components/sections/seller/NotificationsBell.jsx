import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, ShoppingBag, Wallet, AlertTriangle, Star, CheckCheck } from 'lucide-react';
import { useNotificationStore } from '../../../store/notificationStore.js';
import { ar } from '../../../content/ar.js';
import { formatNumber } from '../../../utils/formatPrice.js';
import { cn } from '../../../utils/cn.js';
import { IconButton } from '../../ui/IconButton.jsx';

const TYPE_ICON = {
  order: ShoppingBag,
  payout: Wallet,
  stock: AlertTriangle,
  review: Star,
};

export function NotificationsBell({ portal = 'seller' }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const store = useNotificationStore();
  const keyMap = {
    seller: store.items,
    courier: store.courierItems,
    customer: store.customerItems,
    admin: store.adminItems,
  };
  const items = keyMap[portal] || store.items;
  const markAsRead = (id) => store.markPortalAsRead(portal, id);
  const markAllAsRead = () => store.markAllPortalAsRead(portal);
  const fetchNotifications = store.fetchNotifications;
  const copy = ar.sellerPortal.notifications;

  useEffect(() => {
    fetchNotifications(portal);
    const timer = setInterval(() => {
      fetchNotifications(portal);
    }, 15000);
    return () => clearInterval(timer);
  }, [fetchNotifications, portal]);

  const unreadCount = items.filter((i) => !i.read).length;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSelect = (item) => {
    markAsRead(item.id);
    setOpen(false);
    if (item.to) navigate(item.to);
  };

  return (
    <div ref={containerRef} className="relative">
      <IconButton
        variant="neutral"
        size="md"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={copy.title}
        aria-expanded={open}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span
            key={unreadCount}
            className="absolute -top-1.5 -left-1.5 min-w-[20px] h-[20px] px-1 rounded-pill bg-brand-primary text-brand-textLight text-[11px] font-bold leading-none flex items-center justify-center shadow-sm ring-2 ring-brand-surface animate-badge-bump"
          >
            {formatNumber(unreadCount)}
          </span>
        )}
      </IconButton>

      {open && (
        <div className="fixed sm:absolute left-4 right-4 sm:right-auto sm:left-0 top-[76px] sm:top-full sm:mt-2 sm:w-80 rounded-xl bg-brand-surface border border-brand-border shadow-lg z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-brand-border flex items-center justify-between gap-2 bg-brand-cream/50">
            <h3 className="text-sm font-extrabold text-brand-dark">
              {copy.title}
            </h3>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-primary hover:underline cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>{copy.markAllRead}</span>
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-brand-border">
            {items.length === 0 ? (
              <p className="p-6 text-center text-xs text-brand-muted">
                {copy.empty}
              </p>
            ) : (
              items.map((item) => {
                const Icon = TYPE_ICON[item.type] || Bell;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item)}
                    className={cn(
                      'w-full p-3.5 flex items-start gap-3 text-right transition-colors cursor-pointer',
                      !item.read
                        ? 'bg-brand-accentSoft/40 hover:bg-brand-accentSoft/70'
                        : 'hover:bg-brand-cream/60'
                    )}
                  >
                    <span className="w-9 h-9 rounded-pill bg-brand-cream text-brand-primary flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-brand-dark truncate">
                          {item.title}
                        </p>
                        {!item.read && (
                          <span className="w-2 h-2 rounded-pill bg-brand-primary shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-brand-textSecondary mt-0.5 line-clamp-2">
                        {item.message}
                      </p>
                      <span className="text-[10px] text-brand-muted mt-1 block">
                        {item.time}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationsBell;
