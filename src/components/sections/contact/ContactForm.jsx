import { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { Card } from '../../ui/Card.jsx';
import { Input } from '../../ui/Input.jsx';
import { Button } from '../../ui/Button.jsx';
import { submitContactMessage } from '../../../services/contactService.js';

export function ContactForm() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [type, setType] = useState('inquiry');
  const [orderNumber, setOrderNumber] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) {
      setError(ar.pages.contact.errorRequired);
      return;
    }
    setError('');
    await submitContactMessage({
      name: name.trim(),
      email: contact.trim(),
      subject: orderNumber ? `${type} (${orderNumber})` : type,
      message: message.trim(),
    });
    setSubmitted(true);
  };

  const handleReset = () => {
    setName('');
    setContact('');
    setType('inquiry');
    setOrderNumber('');
    setMessage('');
    setSubmitted(false);
  };

  if (submitted) {
    return (
      <Card className="p-8 sm:p-10 text-center flex flex-col items-center justify-center">
        <div className="w-14 h-14 rounded-pill bg-brand-successBg text-brand-success flex items-center justify-center mb-4">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h3 className="text-xl font-extrabold text-brand-dark mb-2">
          {ar.pages.contact.successTitle}
        </h3>
        <p className="text-sm text-brand-muted max-w-md mb-6">
          {ar.pages.contact.successSubtitle}
        </p>
        <Button variant="secondary" size="md" onClick={handleReset}>
          {ar.pages.contact.sendAnother}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8">
      <h2 className="text-lg font-extrabold text-brand-dark mb-6">
        {ar.pages.contact.formTitle}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="contact-name"
            label={ar.pages.contact.nameLabel}
            placeholder={ar.pages.contact.namePlaceholder}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            id="contact-info"
            label={ar.pages.contact.emailLabelInput}
            placeholder={ar.pages.contact.emailPlaceholder}
            value={contact}
            onChange={(e) => setContact(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="contact-type"
              className="block text-xs font-bold text-brand-dark mb-1.5"
            >
              {ar.pages.contact.typeLabel}
            </label>
            <select
              id="contact-type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-md bg-brand-surface border border-brand-border px-4 py-2.5 text-sm text-brand-text focus:outline-none focus:border-brand-primary"
            >
              {Object.entries(ar.pages.contact.types).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="contact-order"
            label={ar.pages.contact.orderNumberLabel}
            placeholder={ar.pages.contact.orderNumberPlaceholder}
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-xs font-bold text-brand-dark mb-1.5"
          >
            {ar.pages.contact.messageLabel}
          </label>
          <textarea
            id="contact-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={ar.pages.contact.messagePlaceholder}
            className="w-full rounded-md bg-brand-surface border border-brand-border px-4 py-3 text-sm text-brand-text placeholder:text-brand-muted focus:outline-none focus:border-brand-primary resize-y"
          />
        </div>

        {error && (
          <p className="text-xs font-semibold text-brand-danger">{error}</p>
        )}

        <Button type="submit" variant="primary" size="md">
          <span>{ar.pages.contact.submitButton}</span>
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </Card>
  );
}

export default ContactForm;
