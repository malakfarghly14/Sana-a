import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '../../assets/logo/Logo.jsx';
import { brand } from '../../config/brand.js';
import { footerColumns } from '../../config/navigation.js';
import { ar } from '../../content/ar.js';
import { DeveloperBadge } from '../ui/DeveloperBadge.jsx';

export function Footer() {
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setFeedback(ar.footer.newsletterInvalid);
      return;
    }
    setFeedback(ar.footer.newsletterSuccess);
    setEmail('');
  };

  return (
    <footer className="bg-brand-dark text-brand-textLight pt-14 pb-8">
      <div className="container-app">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-10 border-b border-brand-darkSoft">
          <div className="lg:col-span-4 space-y-4">
            <Logo size="md" variant="light" />
            <p className="text-xs sm:text-sm text-brand-cream/75 leading-relaxed max-w-xs">
              {brand.descriptionAr}
            </p>
          </div>

          <div className="lg:col-span-4 grid grid-cols-2 gap-8">
            {footerColumns.map((column) => (
              <div key={column.id}>
                <h3 className="text-sm font-bold text-brand-textLight mb-4">
                  {column.title}
                </h3>
                <ul className="space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-xs sm:text-sm text-brand-cream/75 hover:text-brand-accent transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-sm font-bold text-brand-textLight mb-2">
              {ar.footer.newsletterTitle}
            </h3>
            <p className="text-xs text-brand-cream/75 mb-4">
              {ar.footer.newsletterSubtitle}
            </p>

            <form
              onSubmit={handleSubscribe}
              className="flex items-center border-b border-brand-cream/30 pb-2 focus-within:border-brand-accent transition-colors"
              noValidate
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={ar.footer.newsletterPlaceholder}
                aria-label={ar.footer.newsletterPlaceholder}
                className="flex-1 bg-transparent text-sm text-brand-textLight placeholder:text-brand-cream/50 focus:outline-none"
              />
              <button
                type="submit"
                aria-label={ar.footer.newsletterTitle}
                className="text-brand-cream hover:text-brand-accent transition-colors p-1 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            </form>

            {feedback && (
              <p className="mt-2 text-xs text-brand-accent">{feedback}</p>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-brand-cream/65">
          <p>
            © {brand.copyrightYear} {brand.nameAr}. {ar.footer.rightsReserved}
          </p>
          <DeveloperBadge compact />
          <p>{ar.footer.madeInEgypt}</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
