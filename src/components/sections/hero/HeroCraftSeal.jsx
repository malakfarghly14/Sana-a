export function HeroCraftSeal() {
  return (
    <div
      className="hidden sm:flex flex-col items-center justify-center w-24 h-24 rounded-pill border border-brand-textLight bg-brand-dark text-center select-none shadow-sm"
      style={{ backgroundColor: 'rgba(53, 40, 32, 0.72)' }}
      aria-hidden="true"
    >
      <span className="text-[11px] font-bold text-brand-textLight leading-tight">
        صناعة يدوية
      </span>
      <span className="text-base font-extrabold text-brand-accent leading-tight mt-0.5">
        ٪١٠٠
      </span>
    </div>
  );
}

export default HeroCraftSeal;
