import { Component } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from './Button.jsx';

const RELOAD_KEY = 'sonaa_chunk_reload';

export class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    const msg = error?.message || '';
    const isChunkError =
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('Importing a module script failed') ||
      msg.includes('Loading chunk') ||
      error?.name === 'ChunkLoadError';

    if (isChunkError && typeof window !== 'undefined') {
      const alreadyReloaded = sessionStorage.getItem(RELOAD_KEY);
      if (!alreadyReloaded) {
        sessionStorage.setItem(RELOAD_KEY, '1');
        window.location.reload();
      }
    }
  }

  handleRetry = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(RELOAD_KEY);
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center text-center px-4 py-16">
          <p className="text-lg font-extrabold text-brand-dark mb-2">
            تم تحديث المنصة أو حدث خطأ أثناء تحميل الصفحة
          </p>
          <p className="text-sm text-brand-muted mb-6">
            اضغط على إعادة التحميل لفتح أحدث نسخة.
          </p>
          <Button variant="primary" size="md" onClick={this.handleRetry}>
            <RefreshCw className="w-4 h-4" />
            <span>إعادة تحميل الصفحة</span>
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default RouteErrorBoundary;
