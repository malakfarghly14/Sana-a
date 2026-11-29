import { useState } from 'react';
import { ar } from '../../content/ar.js';
import { cn } from '../../utils/cn.js';
import { JoinForm } from './JoinForm.jsx';
import { CourierJoinForm } from './CourierJoinForm.jsx';

export function SellerAuthSection() {
  const [activeMode, setActiveMode] = useState('join');
  const copy = ar.artisans.sellerLogin;

  const tabs = [
    { id: 'join', label: copy.tabJoin },
    { id: 'courier', label: copy.tabCourier },
  ];

  return (
    <section id="join-form" className="py-14 sm:py-20 bg-brand-cream">
      <div className="container-app max-w-3xl">
        <div className="flex justify-center mb-8">
          <div className="inline-flex flex-wrap justify-center rounded-lg bg-brand-surface border border-brand-border p-1.5 shadow-sm gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveMode(tab.id)}
                className={cn(
                  'px-5 py-2.5 rounded-md text-xs sm:text-sm font-bold transition-colors cursor-pointer',
                  activeMode === tab.id
                    ? 'bg-brand-primary text-brand-textLight shadow-sm'
                    : 'text-brand-dark hover:text-brand-primary'
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeMode === 'join' ? <JoinForm embedded /> : <CourierJoinForm />}
      </div>
    </section>
  );
}

export default SellerAuthSection;
