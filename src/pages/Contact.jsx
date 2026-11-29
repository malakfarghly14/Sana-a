import { routes } from '../config/routes.js';
import { ar } from '../content/ar.js';
import { Breadcrumb } from '../components/ui/Breadcrumb.jsx';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { ContactMethods } from '../components/sections/contact/ContactMethods.jsx';
import { ContactForm } from '../components/sections/contact/ContactForm.jsx';

export function Contact() {
  return (
    <div className="container-app py-8 sm:py-12">
      <Breadcrumb
        items={[
          { label: ar.pages.products.breadcrumbHome, to: routes.HOME },
          { label: ar.pages.contact.title },
        ]}
      />

      <SectionHeading
        eyebrow={ar.pages.contact.eyebrow}
        title={ar.pages.contact.title}
        subtitle={ar.pages.contact.subtitle}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5">
          <ContactMethods />
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}

export default Contact;
