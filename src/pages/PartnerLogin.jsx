import { ar } from '../content/ar.js';
import { SellerLoginCard } from './artisans/SellerLoginCard.jsx';

export function PartnerLogin() {
  const copy = ar.artisans.sellerLogin;

  return (
    <div className="container-app py-14 sm:py-20">
      <div className="text-center mb-8">
        <span className="text-xs font-bold text-brand-primary block mb-1.5">
          {copy.eyebrow}
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-dark">
          {copy.title}
        </h1>
      </div>

      <SellerLoginCard />
    </div>
  );
}

export default PartnerLogin;
