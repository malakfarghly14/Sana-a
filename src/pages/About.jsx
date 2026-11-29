import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ar } from '../content/ar.js';
import { routes } from '../config/routes.js';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';

export function About() {
  const copy = ar.about;

  return (
    <div className="container-app py-12 sm:py-16 space-y-14">
      <section className="max-w-3xl">
        <SectionHeading
          eyebrow={copy.eyebrow}
          title={copy.title}
          subtitle={copy.subtitle}
        />

        <Card className="p-6 sm:p-8 bg-brand-surface">
          <h2 className="text-lg font-extrabold text-brand-primary mb-2">
            {copy.missionTitle}
          </h2>
          <p className="text-sm sm:text-base text-brand-textSecondary leading-relaxed">
            {copy.missionBody}
          </p>
        </Card>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {copy.values.map((val) => (
          <Card key={val.id} className="p-6 bg-brand-surface">
            <h3 className="text-base font-extrabold text-brand-dark mb-2">
              {val.title}
            </h3>
            <p className="text-sm text-brand-muted leading-relaxed">
              {val.description}
            </p>
          </Card>
        ))}
      </section>

      <section>
        <SectionHeading title={copy.teamTitle} subtitle={copy.teamSubtitle} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {copy.team.map((member) => (
            <Card key={member.id} className="p-6 text-center">
              <div className="w-14 h-14 mx-auto rounded-pill bg-brand-accentSoft text-brand-primary font-extrabold text-lg flex items-center justify-center mb-3">
                {member.name.charAt(0)}
              </div>
              <h3 className="text-base font-extrabold text-brand-dark">
                {member.name}
              </h3>
              <p className="text-xs text-brand-muted mt-1">{member.role}</p>
            </Card>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <Link to={routes.HOME}>
          <Button variant="primary" size="md">
            <span>{ar.artisans.header.enterStoreCta}</span>
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <Link to={routes.ARTISANS}>
          <Button variant="secondary" size="md">
            {ar.artisans.header.registerCta}
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default About;
