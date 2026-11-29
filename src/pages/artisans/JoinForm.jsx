import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Upload } from 'lucide-react';
import { ar } from '../../content/ar.js';
import { getMainCategories } from '../../services/categoryService.js';
import { registerSellerApplication } from '../../services/sellerService.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Button } from '../../components/ui/Button.jsx';

const copy = ar.artisans.joinForm;

const joinSchema = z.object({
  name: z.string().trim().min(3, copy.errors.nameRequired),
  email: z.string().trim().email(copy.errors.emailInvalid),
  phone: z
    .string()
    .trim()
    .regex(/^(\+20|0)?1[0125]\d{8}$/, copy.errors.phoneInvalid),
  password: z.string().min(6, copy.errors.passwordMin),
  storeName: z.string().trim().min(2, copy.errors.storeNameRequired),
  storeDescription: z.string().trim().min(10, copy.errors.storeDescriptionMin),
  categoryId: z.string().min(1, copy.errors.categoryRequired),
  city: z.string().trim().min(2, copy.errors.cityRequired),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: copy.errors.termsRequired }),
  }),
});

export function JoinForm({ embedded = false }) {
  const [categories, setCategories] = useState([]);
  const [logoName, setLogoName] = useState('');
  const [logoPreviewUrl, setLogoPreviewUrl] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(joinSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      storeName: '',
      storeDescription: '',
      categoryId: '',
      city: '',
      acceptTerms: false,
    },
  });

  useEffect(() => {
    getMainCategories().then(setCategories);
  }, []);

  const handleLogoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setLogoName(file.name);
    setLogoPreviewUrl(URL.createObjectURL(file));
  };

  const onSubmit = async (data) => {
    await registerSellerApplication({
      ...data,
      logoUrl: logoPreviewUrl,
    });
    setSubmitted(true);
  };

  const formContent = (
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
                  id="join-name"
                  label={copy.fields.name}
                  error={errors.name?.message}
                  {...register('name')}
                />
                <Input
                  id="join-email"
                  type="email"
                  label={copy.fields.email}
                  error={errors.email?.message}
                  {...register('email')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="join-phone"
                  label={copy.fields.phone}
                  placeholder="01xxxxxxxxx"
                  error={errors.phone?.message}
                  {...register('phone')}
                />
                <Input
                  id="join-password"
                  type="password"
                  label={copy.fields.password}
                  error={errors.password?.message}
                  {...register('password')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="join-store-name"
                  label={copy.fields.storeName}
                  error={errors.storeName?.message}
                  {...register('storeName')}
                />
                <Input
                  id="join-city"
                  label={copy.fields.city}
                  error={errors.city?.message}
                  {...register('city')}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="join-category"
                    className="block text-xs font-bold text-brand-dark mb-1.5"
                  >
                    {copy.fields.categoryId}
                  </label>
                  <select
                    id="join-category"
                    className="w-full rounded-md bg-brand-surface border border-brand-border px-4 py-2.5 text-sm text-brand-text focus:outline-none focus:border-brand-primary"
                    {...register('categoryId')}
                  >
                    <option value="">{copy.fields.categoryPlaceholder}</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {errors.categoryId && (
                    <p className="mt-1.5 text-xs font-medium text-brand-danger">
                      {errors.categoryId.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="join-logo"
                    className="block text-xs font-bold text-brand-dark mb-1.5"
                  >
                    {copy.fields.logo}
                  </label>
                  <label
                    htmlFor="join-logo"
                    className="flex items-center justify-between gap-2 rounded-md bg-brand-surface border border-dashed border-brand-borderDark px-4 py-2.5 text-xs text-brand-muted hover:border-brand-primary cursor-pointer"
                  >
                    <span className="truncate">
                      {logoName || copy.fields.logoHint}
                    </span>
                    <Upload className="w-4 h-4 text-brand-primary shrink-0" />
                  </label>
                  <input
                    id="join-logo"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="sr-only"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="join-description"
                  className="block text-xs font-bold text-brand-dark mb-1.5"
                >
                  {copy.fields.storeDescription}
                </label>
                <textarea
                  id="join-description"
                  rows={3}
                  className="w-full rounded-md bg-brand-surface border border-brand-border px-4 py-2.5 text-sm text-brand-text placeholder:text-brand-muted focus:outline-none focus:border-brand-primary resize-y"
                  {...register('storeDescription')}
                />
                {errors.storeDescription && (
                  <p className="mt-1.5 text-xs font-medium text-brand-danger">
                    {errors.storeDescription.message}
                  </p>
                )}
              </div>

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

  if (embedded) return formContent;

  return (
    <section id="join-form" className="py-14 sm:py-20 bg-brand-cream">
      <div className="container-app max-w-3xl">{formContent}</div>
    </section>
  );
}

export default JoinForm;
