import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { routes } from '../../../config/routes.js';
import { Card } from '../../ui/Card.jsx';
import { Button } from '../../ui/Button.jsx';

export function OrderSuccess({ orderNumber }) {
  const copy = ar.pages.checkout;

  return (
    <Card className="max-w-lg mx-auto p-8 sm:p-10 text-center flex flex-col items-center">
      <div className="w-16 h-16 rounded-pill bg-brand-successBg text-brand-success flex items-center justify-center mb-5">
        <CheckCircle2 className="w-8 h-8" />
      </div>

      <h1 className="text-2xl font-extrabold text-brand-dark mb-2">
        {copy.successTitle}
      </h1>
      <p className="text-sm text-brand-muted mb-5 leading-relaxed">
        {copy.successSubtitle}
      </p>

      <div className="px-5 py-2.5 rounded-pill bg-brand-cream border border-brand-border text-sm font-bold text-brand-dark mb-7">
        {copy.orderNumberLabel}:{' '}
        <span dir="ltr" className="text-brand-primary font-extrabold">
          {orderNumber}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 w-full">
        <Link to={routes.ORDERS}>
          <Button variant="primary" size="md">
            <span>{copy.viewOrdersCta}</span>
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>

        <Link to={routes.PRODUCTS}>
          <Button variant="secondary" size="md">
            {copy.continueShoppingCta}
          </Button>
        </Link>
      </div>
    </Card>
  );
}

export default OrderSuccess;
