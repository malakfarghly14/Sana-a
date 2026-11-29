import { useState } from 'react';
import { Send } from 'lucide-react';
import { ar } from '../../content/ar.js';
import { Button } from '../ui/Button.jsx';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setStatus({ type: 'error', message: ar.newsletter.invalidEmail });
      return;
    }
    setStatus({ type: 'success', message: ar.newsletter.successMessage });
    setEmail('');
  };

  return (
    <section className="py-12 sm:py-16 bg-brand-creamDark/60 border-t border-brand-border">
      <div className="container-app">
        <div className="rounded-xl bg-brand-dark text-brand-textLight p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <span className="text-xs font-bold text-brand-accent block mb-2">
              {ar.newsletter.eyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mb-2">
              {ar.newsletter.title}
            </h2>
            <p className="text-sm sm:text-base text-brand-cream/80">
              {ar.newsletter.subtitle}
            </p>
          </div>

          <div className="w-full lg:max-w-md">
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-3"
              noValidate
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={ar.newsletter.placeholder}
                aria-label={ar.newsletter.placeholder}
                className="flex-1 rounded-pill bg-brand-surface text-brand-text px-5 py-3 text-sm placeholder:text-brand-muted focus:outline-none focus:ring-2 focus:ring-brand-accent"
              />
              <Button type="submit" variant="primary" size="md" className="shrink-0">
                <span>{ar.newsletter.button}</span>
                <Send className="w-4 h-4" />
              </Button>
            </form>

            {status.message && (
              <p
                className={`mt-3 text-xs font-semibold ${
                  status.type === 'error'
                    ? 'text-brand-accent'
                    : 'text-brand-cream'
                }`}
              >
                {status.message}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Newsletter;
