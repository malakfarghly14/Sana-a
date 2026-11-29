import { useState } from 'react';
import { Star } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { formatNumber } from '../../../utils/formatPrice.js';
import { Card } from '../../ui/Card.jsx';
import { Button } from '../../ui/Button.jsx';

export function ProductReviews({ initialReviews = [], productId }) {
  const [reviews, setReviews] = useState(initialReviews);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const copy = ar.pages.productDetails;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!comment.trim()) return;
    setReviews((prev) => [
      {
        id: `rev_${Date.now()}`,
        userId: 'usr_1',
        productId,
        rating,
        comment: comment.trim(),
      },
      ...prev,
    ]);
    setComment('');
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
                <div className="flex items-center gap-1 mb-2">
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

            <Button type="submit" variant="primary" size="sm">
              {copy.submitReview}
            </Button>
          </form>
        </Card>
      </div>
    </section>
  );
}

export default ProductReviews;
