import { topBarMessages } from '../../config/navigation.js';

export function TopBar() {
  return (
    <div className="bg-brand-dark text-brand-textLight text-xs py-2 border-b border-brand-darkSoft">
      <div className="container-app flex items-center justify-between gap-4">
        <p className="font-medium text-brand-cream/95 truncate">
          {topBarMessages.right}
        </p>
        <p className="hidden sm:block font-medium text-brand-accent truncate">
          {topBarMessages.left}
        </p>
      </div>
    </div>
  );
}

export default TopBar;
