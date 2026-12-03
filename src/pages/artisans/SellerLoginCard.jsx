import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, Store } from 'lucide-react';
import { ar } from '../../content/ar.js';
import { login as loginApi } from '../../services/authService.js';
import { useAuthStore } from '../../store/authStore.js';
import { Card } from '../../components/ui/Card.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Button } from '../../components/ui/Button.jsx';

export function SellerLoginCard() {
  const copy = ar.artisans.sellerLogin;
  const navigate = useNavigate();
  const loginWithUser = useAuthStore((state) => state.loginWithUser);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const performLogin = async (credEmail, credPassword) => {
    setError('');
    setLoading(true);
    try {
      const res = await loginApi({
        email: credEmail.trim(),
        password: credPassword,
      });
      if (res?.token) {
        localStorage.setItem('sonaa_token', res.token);
      }
      const user = res?.user;
      if (!user) {
        setError('بيانات الدخول غير صحيحة');
        return;
      }
      loginWithUser(user);
      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'courier') {
        navigate('/courier');
      } else if (user.role === 'seller') {
        navigate('/seller');
      } else {
        navigate('/orders');
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'بيانات الدخول غير صحيحة');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError(copy.errorRequired);
      return;
    }
    performLogin(email, password);
  };

  const handleDemoSellerLogin = () =>
    performLogin('morad.seller@sonaa.eg', '123456');

  const handleDemoSeller2Login = () =>
    performLogin('omnia@sonaa.eg', '123456');

  const handleDemoCourierLogin = () =>
    performLogin('youssef.courier@sonaa.eg', '123456');

  const handleDemoAdminLogin = () =>
    performLogin('malak.admin@sonaa.eg', '123456');

  return (
    <Card className="p-6 sm:p-8 max-w-xl mx-auto">
      <div className="flex items-center gap-3 pb-4 mb-5 border-b border-brand-border">
        <span className="w-10 h-10 rounded-pill bg-brand-accentSoft text-brand-primary flex items-center justify-center shrink-0">
          <Store className="w-5 h-5" />
        </span>
        <div>
          <h3 className="text-lg font-extrabold text-brand-dark">
            {copy.title}
          </h3>
          <p className="text-xs text-brand-muted">{copy.subtitle}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          id="seller-login-email"
          type="email"
          label={copy.emailLabel}
          placeholder={copy.emailPlaceholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Input
          id="seller-login-password"
          type="password"
          label={copy.passwordLabel}
          placeholder={copy.passwordPlaceholder}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <p className="text-xs font-semibold text-brand-danger">{error}</p>
        )}

        <Button type="submit" variant="primary" size="lg" className="w-full">
          <LogIn className="w-4 h-4" />
          <span>{copy.submitButton}</span>
        </Button>
      </form>

      <div className="mt-4 pt-4 border-t border-brand-border space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleDemoSellerLogin}
            className="w-full text-xs"
          >
            {copy.demoButton}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleDemoSeller2Login}
            className="w-full text-xs"
          >
            {copy.demoSeller2Button}
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleDemoCourierLogin}
            className="w-full text-xs"
          >
            {copy.demoCourierButton}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDemoAdminLogin}
            className="w-full text-xs"
          >
            {copy.demoAdminButton}
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default SellerLoginCard;
