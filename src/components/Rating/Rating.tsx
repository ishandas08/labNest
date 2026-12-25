import React from 'react';
import { BadgeCheck, Star } from 'lucide-react';
import type { ReviewItem } from '../../types';
import { formatDateDisplay } from '../../utils/formatters';

interface StarRatingProps {
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md';
  showNumeric?: boolean;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  reviewCount,
  size = 'sm',
  showNumeric = true,
}) => {
  const iconClass = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const fullStars = Math.floor(rating);

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= fullStars || (star === fullStars + 1 && rating - fullStars >= 0.4);
          return (
            <Star
              key={star}
              className={`${iconClass} ${
                filled ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'
              }`}
            />
          );
        })}
      </div>
      {showNumeric && (
        <span className="text-xs font-semibold text-[#0A2540]">{rating.toFixed(1)}</span>
      )}
      {typeof reviewCount === 'number' && (
        <span className="text-xs text-[#4B5F78]">({reviewCount.toLocaleString('en-IN')} reviews)</span>
      )}
    </div>
  );
};

export const ReviewCard: React.FC<{ review: ReviewItem }> = ({ review }) => {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[#0A2540]">{review.customerName}</span>
            {review.verifiedBooking && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#16A36A]/10 px-2 py-0.5 text-[11px] font-medium text-[#16A36A]">
                <BadgeCheck className="h-3 w-3" />
                Verified Booking
              </span>
            )}
          </div>
          {review.testName && (
            <p className="mt-0.5 text-xs font-medium text-[#0E9AA7]">{review.testName}</p>
          )}
        </div>
        <span className="text-xs text-[#4B5F78]">{formatDateDisplay(review.date)}</span>
      </div>
      <div className="mt-2">
        <StarRating rating={review.rating} showNumeric={false} />
      </div>
      <p className="mt-2 text-sm leading-relaxed text-[#0A2540]/85">"{review.comment}"</p>
    </div>
  );
};
