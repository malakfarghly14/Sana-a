import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, UserPlus } from 'lucide-react';
import { useAuthStore } from '../store/authStore.js';
import { login as loginApi, register as registerApi } from '../services/authService.js';
import { getMediaUrl } from '../services/mediaService.js';
import { routes } from '../config/routes.js';
import { ar } from '../content/ar.js';
import { Card } from '../components/ui/Card.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Button } from '../components/ui/Button.jsx';

export function Auth({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const copy = isRegister ? ar.pages.register : ar.pages.login;
  const navigate = useNavigate();
  const { loginWithUser, loginDemoCustomer } = useAuthStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [governorate, setGovernorate] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (isRegister) {
      if (!name.trim() || !email.trim() || !phone.trim() || !password.trim()) {
        setError(ar.pages.register.errorRequired);
        return;
      }
      if (password.trim().length < 6) {
        setError('كلمة المرور يجب أن تكون ٦ أحرف على الأقل.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await registerApi({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password: password.trim(),
          city: `${address.trim() || ''} ${governorate.trim() || 'القاهرة'}`.trim(),
          role: 'customer',
        });
        if (res?.token) localStorage.setItem('sonaa_token', res.token);
        loginWithUser(
          res?.user || {
            id: `usr_${Date.now()}`,
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            governorate: governorate.trim() || 'القاهرة',
            address: address.trim() || '—',
            role: 'customer',
          }
        );
        navigate(routes.ORDERS);
      } catch (err) {
        setError(err?.response?.data?.message || 'تعذر إنشاء الحساب، تأكد من البيانات.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!email.trim() || !password.trim()) {
      setError(ar.pages.login.errorRequired);
      return;
    }

    setSubmitting(true);
    try {
      const res = await loginApi({
        email: email.trim(),
        password: password.trim(),
      });
      if (res?.token) localStorage.setItem('sonaa_token', res.token);
      const loggedUser = res?.user
        ? {
            ...res.user,
            avatar: res.user.avatar_file_id
              ? getMediaUrl(res.user.avatar_file_id)
              : null,
          }
        : {
            id: 'usr_1',
            name: email.split('@')[0] || ar.header.defaultUserName,
            email: email.trim(),
            phone: '01012345678',
            role: 'customer',
          };
      loginWithUser(loggedUser);
      if (loggedUser.role === 'admin') navigate(routes.ADMIN_DASHBOARD);
      else if (loggedUser.role === 'seller') navigate(routes.SELLER_DASHBOARD);
      else if (loggedUser.role === 'courier') navigate(routes.COURIER_DASHBOARD);
      else navigate(routes.ORDERS);
    } catch (err) {
      setError(err?.response?.data?.message || 'بيانات الدخول غير صحيحة.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      const res = await loginApi({ email: 'morad.helmy@sonaa.eg', password: '123456' });
      if (res?.token) localStorage.setItem('sonaa_token', res.token);
      if (res?.user) {
        loginWithUser({
          id: res.user.id,
          name: res.user.name,
          email: res.user.email,
          phone: res.user.phone,
          role: res.user.role,
          avatar: res.user.avatar_file_id ? getMediaUrl(res.user.avatar_file_id) : null,
        });
      } else {
        loginDemoCustomer();
      }
      navigate(routes.ORDERS);
    } catch {
      loginDemoCustomer();
      navigate(routes.ORDERS);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-app py-12 sm:py-16">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-6">
          <span className="text-xs font-bold text-brand-primary block mb-1.5">
            {copy.eyebrow}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-dark">
            {copy.title}
          </h1>
          <p className="text-sm text-brand-muted mt-1.5">{copy.subtitle}</p>
        </div>

        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {isRegister && (
              <>
                <Input
                  id="auth-name"
                  label={ar.pages.register.nameLabel}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    id="auth-phone"
                    label={ar.pages.register.phoneLabel}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  <Input
                    id="auth-gov"
                    label={ar.pages.register.governorateLabel}
                    value={governorate}
                    onChange={(e) => setGovernorate(e.target.value)}
                  />
                </div>
                <Input
                  id="auth-address"
                  label={ar.pages.register.addressLabel}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </>
            )}

            <Input
              id="auth-email"
              type="email"
              label={ar.pages.login.emailLabel}
              placeholder={ar.pages.login.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              id="auth-password"
              type="password"
              label={ar.pages.login.passwordLabel}
              placeholder={ar.pages.login.passwordPlaceholder}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {error && (
              <p className="text-xs font-semibold text-brand-danger">{error}</p>
            )}

            <Button type="submit" variant="primary" size="md" className="w-full" disabled={submitting}>
              {isRegister ? (
                <UserPlus className="w-4 h-4" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span>{copy.submitButton}</span>
            </Button>
          </form>

          {!isRegister && (
            <div className="mt-4 pt-4 border-t border-brand-border">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleDemoLogin}
                className="w-full text-xs"
              >
                {ar.pages.login.demoButton}
              </Button>
            </div>
          )}

          <p className="mt-5 text-center text-xs text-brand-muted">
            {isRegister
              ? ar.pages.register.hasAccount
              : ar.pages.login.noAccount}{' '}
            <Link
              to={isRegister ? routes.LOGIN : routes.REGISTER}
              className="font-bold text-brand-primary hover:underline"
            >
              {isRegister
                ? ar.pages.register.signIn
                : ar.pages.login.createAccount}
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}

export default Auth;
