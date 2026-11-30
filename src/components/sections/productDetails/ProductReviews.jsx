import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { routes } from '../../../config/routes.js';
import { useAuthStore } from '../../../store/authStore.js';
import { addProductReview } from '../../../services/productService.js';
import { formatNumber } from '../../../utils/formatPrice.js';
import { Card } from '../../ui/Card.jsx';
import { Button } from '../../ui/Button.jsx';

export function ProductReviews({ initialReviews = [], productId }) {
  const { user, isAuthenticated } = useAuthStore();
  const [reviews, setReviews] = useState(initialReviews);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const copy = ar.pages.productDetails;

  useEffect(() => {
    setReviews(initialReviews);
  }, [initialReviews]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!comment.trim()) return;
    setError('');
    setSubmitting(true);
    try {
      const saved = await addProductReview(productId, {
        rating,
        comment: comment.trim(),
      });
      setReviews((prev) => [
        {
          id: saved?.id || `rev_${Date.now()}`,
          user_name: saved?.user_name || user?.name || 'عميل صُنعة',
          productId,
          rating: Number(saved?.rating ?? rating),
          comment: saved?.comment || comment.trim(),
        },
        ...prev,
      ]);
      setComment('');
      setRating(5);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          'تعذر إرسال التقييم حالياً، تأكد من تسجيل الدخول كعميل.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-14 pt-10 border-t border-brand-border">
      <h2 className="text-xl font-extrabold text-brand-dark mb-6">
        {copy.reviewsTitle} ({formatNumber(reviews.length)})
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <Card className="p-6 text-sm text-brand-muted">
              {copy.noReviews}
            </Card>
          ) : (
            reviews.map((rev) => (
              <Card key={rev.id} className="p-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= Math.round(rev.rating)
                            ? 'fill-brand-warning text-brand-warning'
                            : 'text-brand-borderDark'
                        }`}
                      />
                    ))}
                    <span className="text-xs font-bold text-brand-dark mr-2">
                      {formatNumber(rev.rating)}
                    </span>
                  </div>
                  {(rev.user_name || rev.userName) && (
                    <span className="text-xs font-semibold text-brand-muted">
                      {rev.user_name || rev.userName}
                    </span>
                  )}
                </div>
                <p className="text-sm text-brand-textSecondary leading-relaxed">
                  {rev.comment}
                </p>
              </Card>
            ))
          )}
        </div>

        <Card className="lg:col-span-5 p-6">
          <h3 className="text-base font-extrabold text-brand-dark mb-4">
            {copy.addReviewTitle}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 cursor-pointer"
                  aria-label={`${star} نجوم`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= rating
                        ? 'fill-brand-warning text-brand-warning'
                        : 'text-brand-borderDark'
                    }`}
                  />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={copy.reviewPlaceholder}
              className="w-full rounded-md bg-brand-surface border border-brand-border px-4 py-2.5 text-sm text-brand-text placeholder:text-brand-muted focus:outline-none focus:border-brand-primary resize-y"
            />

            {error && (
              <p className="text-xs font-semibold text-brand-danger">{error}</p>
            )}

            {isAuthenticated ? (
              <Button type="submit" variant="primary" size="sm" disabled={submitting}>
                {submitting ? 'جاري الإرسال...' : copy.submitReview}
              </Button>
            ) : (
              <Link
                to={routes.LOGIN}
                className="inline-flex items-center justify-center rounded-md bg-brand-primary px-4 py-2 text-xs font-bold text-white hover:bg-brand-primaryHover transition-colors"
              >
                سجّل دخولك لإضافة تقييم
              </Link>
            )}
          </form>
        </Card>
      </div>
    </section>
  );
}

export default ProductReviews;
