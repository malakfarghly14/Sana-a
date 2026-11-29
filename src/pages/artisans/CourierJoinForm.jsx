import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2 } from 'lucide-react';
import { ar } from '../../content/ar.js';
import { registerCourierApplication } from '../../services/courierService.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Button } from '../../components/ui/Button.jsx';

const copy = ar.artisans.courierJoin;

const courierSchema = z.object({
  name: z.string().trim().min(3, copy.errors.nameRequired),
  email: z.string().trim().email(copy.errors.emailInvalid),
  phone: z
    .string()
    .trim()
    .regex(/^(\+20|0)?1[0125]\d{8}$/, copy.errors.phoneInvalid),
  password: z.string().min(6, copy.errors.passwordMin),
  city: z.string().trim().min(2, copy.errors.cityRequired),
  vehicleType: z.string().min(1, copy.errors.vehicleRequired),
  nationalId: z
    .string()
    .trim()
    .regex(/^\d{14}$/, copy.errors.nationalIdInvalid),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: copy.errors.termsRequired }),
  }),
});

export function CourierJoinForm() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(courierSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      city: '',
      vehicleType: 'motorcycle',
      nationalId: '',
      acceptTerms: false,
    },
  });

  const onSubmit = async (data) => {
    await registerCourierApplication(data);
    setSubmitted(true);
  };

  return (
    <>
      <SectionHeading
        eyebrow={copy.eyebrow}
        title={copy.title}
        subtitle={copy.subtitle}
      />

      {submitted ? (
        <Card className="p-8 sm:p-12 text-center flex flex-col items-center">
          <div className="w-16 h-16 rounded-pill bg-brand-successBg text-brand-success flex items-center justify-center mb-5">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-extrabold text-brand-dark mb-2">
            {copy.successMessage}
          </h3>
          <p className="text-sm text-brand-muted max-w-md">{copy.successSub}</p>
        </Card>
      ) : (
        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="courier-name"
                label={copy.fields.name}
                error={errors.name?.message}
                {...register('name')}
              />
              <Input
                id="courier-email"
                type="email"
                label={copy.fields.email}
                error={errors.email?.message}
                {...register('email')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="courier-phone"
                label={copy.fields.phone}
                placeholder="01xxxxxxxxx"
                error={errors.phone?.message}
                {...register('phone')}
              />
              <Input
                id="courier-password"
                type="password"
                label={copy.fields.password}
                error={errors.password?.message}
                {...register('password')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="courier-city"
                label={copy.fields.city}
                error={errors.city?.message}
                {...register('city')}
              />

              <div>
                <label
                  htmlFor="courier-vehicle"
                  className="block text-xs font-bold text-brand-dark mb-1.5"
                >
                  {copy.fields.vehicleType}
                </label>
                <select
                  id="courier-vehicle"
                  className="w-full rounded-md bg-brand-surface border border-brand-border px-4 py-2.5 text-sm text-brand-text focus:outline-none focus:border-brand-primary"
                  {...register('vehicleType')}
                >
                  {Object.entries(copy.vehicles).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
                {errors.vehicleType && (
                  <p className="mt-1.5 text-xs font-medium text-brand-danger">
                    {errors.vehicleType.message}
                  </p>
                )}
              </div>
            </div>

            <Input
              id="courier-national-id"
              label={copy.fields.nationalId}
              placeholder="29xxxxxxxxxxxx"
              error={errors.nationalId?.message}
              {...register('nationalId')}
            />

            <div>
              <label className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-brand-borderDark accent-brand-primary cursor-pointer"
                  {...register('acceptTerms')}
                />
                <span className="text-xs font-bold text-brand-dark">
                  {copy.fields.terms}
                </span>
              </label>
              {errors.acceptTerms && (
                <p className="mt-1.5 text-xs font-medium text-brand-danger">
                  {errors.acceptTerms.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting}
              className="w-full"
            >
              {isSubmitting ? copy.submittingButton : copy.submitButton}
            </Button>
          </form>
        </Card>
      )}
    </>
  );
}

export default CourierJoinForm;
