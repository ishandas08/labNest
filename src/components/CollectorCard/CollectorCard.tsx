import React from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BadgeCheck,
  Calendar,
  Check,
  Clock,
  MessageSquareQuote,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_TESTS } from '../../data/demoTests';
import type { ReviewItem, SampleCollector } from '../../types';
import { formatCurrency, getRelativeDayLabel } from '../../utils/formatters';
import { calculateDynamicPricingQuote, getProviderTestPrice } from '../../utils/pricing';
import { StarRating } from '../Rating/Rating';
import { SmartImage } from '../SmartImage/SmartImage';

interface CollectorCardProps {
  collector: SampleCollector;
  reviews: ReviewItem[];
  isSelected: boolean;
  onSelect: (collector: SampleCollector, date: string, slot: string) => void;
  onViewProfile: (collector: SampleCollector) => void;
}

export const CollectorCard: React.FC<CollectorCardProps> = ({
  collector,
  reviews,
  isSelected,
  onSelect,
  onViewProfile,
}) => {
  const { selectedTests, couponCode } = useApp();
  const activeTests = selectedTests.length > 0 ? selectedTests : [DEMO_TESTS[0]];

  const quote = calculateDynamicPricingQuote({
    tests: activeTests,
    collectionMethod: 'home',
    collector,
    couponCode,
  });

  const firstSlot =
    collector.availableSlots.find((s) => s.available)?.label || '07:30 AM - 08:30 AM';
  const topReview = reviews[0];

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className={`rounded-2xl border bg-white p-5 transition-all ${
        isSelected
          ? 'border-[#0E9AA7] ring-2 ring-[#0E9AA7]/15 shadow-md'
          : 'border-slate-200 shadow-xs hover:border-[#0E9AA7]/40 hover:shadow-md'
      }`}
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        {/* Left: Collector Profile */}
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-[#E6F6F7]">
            <SmartImage
              src={collector.photoUrl}
              alt={collector.name}
              fallbackLabel={collector.name}
              className="h-full w-full object-cover"
            />
            {collector.verifiedBadge && (
              <span
                title="Verified Phlebotomist"
                className="absolute right-1.5 bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#16A36A] text-white shadow-xs"
              >
                <BadgeCheck className="h-3.5 w-3.5" />
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg font-bold text-[#0A2540]">{collector.name}</h3>
              <span className="rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#0E9AA7]">
                {collector.experienceYears} yrs experience
              </span>
              {collector.isDemoData && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-[#4B5F78]">
                  Demo Profile
                </span>
              )}
            </div>

            <p className="mt-0.5 text-xs font-medium text-[#4B5F78]">{collector.qualification}</p>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <StarRating rating={collector.rating} reviewCount={collector.reviewCount} />
              <span className="inline-flex items-center gap-1 text-xs text-[#4B5F78]">
                <Award className="h-3.5 w-3.5 text-[#0E9AA7]" />
                {collector.completedCollections.toLocaleString('en-IN')}+ collections
              </span>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-[#0A2540]/85">{collector.bio}</p>

            {/* Availability & Slots */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#16A36A]/10 px-2.5 py-1 font-semibold text-[#16A36A]">
                <Calendar className="h-3.5 w-3.5" />
                Next: {getRelativeDayLabel(collector.nextAvailableDate)}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-[#0A2540]">
                <Clock className="h-3.5 w-3.5 text-[#0E9AA7]" />
                {firstSlot}
              </span>
              <span className="text-[11px] text-[#4B5F78]">
                Speaks: {collector.languages.join(', ')}
              </span>
            </div>

            {/* Customer review snippet */}
            {topReview && (
              <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0A2540]">
                  <MessageSquareQuote className="h-3.5 w-3.5 text-[#0E9AA7]" />
                  <span>{topReview.customerName}</span>
                  <span className="text-[#16A36A]">• Verified Booking</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-[#4B5F78]">"{topReview.comment}"</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Dynamic Pricing Box */}
        <div className="flex shrink-0 flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#E6F6F7]/45 p-4 lg:w-72">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold tracking-wide text-[#0E9AA7] uppercase">
                Home Visit Quote
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#16A36A]">
                <ShieldCheck className="h-3.5 w-3.5" /> Sterile Kit
              </span>
            </div>

            {/* Per-test breakdown */}
            <div className="mt-2.5 space-y-1.5 border-b border-slate-200/70 pb-2.5">
              {activeTests.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-[#0A2540]">{t.shortName}</span>
                  <span className="font-semibold text-[#0A2540]">
                    {formatCurrency(getProviderTestPrice(t, collector))}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between text-xs text-[#4B5F78]">
                <span>Home Collection Charge</span>
                <span className={quote.collectionCharges === 0 ? 'font-semibold text-[#16A36A]' : ''}>
                  {quote.collectionCharges === 0 ? 'FREE' : formatCurrency(quote.collectionCharges)}
                </span>
              </div>
              {quote.additionalCharges > 0 && (
                <div className="flex items-center justify-between text-xs text-[#4B5F78]">
                  <span>Sterile Kit & Consumables</span>
                  <span>{formatCurrency(quote.additionalCharges)}</span>
                </div>
              )}
            </div>

            <div className="mt-2.5 flex items-baseline justify-between">
              <span className="text-xs font-semibold text-[#4B5F78]">
                {selectedTests.length > 0 ? 'Total Payable' : 'Sample (CBC) Total'}
              </span>
              <span className="text-xl font-extrabold text-[#0A2540]">
                {formatCurrency(quote.finalPayable)}
              </span>
            </div>
            {collector.freeCollectionAbove && (
              <p className="mt-0.5 text-[11px] text-[#4B5F78]">
                Free collection on tests above {formatCurrency(collector.freeCollectionAbove)}
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onSelect(collector, collector.nextAvailableDate, firstSlot)}
              className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-xs transition ${
                isSelected
                  ? 'bg-[#16A36A] text-white'
                  : 'bg-[#0E9AA7] text-white hover:bg-[#0B7A85]'
              }`}
            >
              {isSelected ? (
                <>
                  <Check className="h-4 w-4" />
                  Selected Collector
                </>
              ) : (
                'Select Collector'
              )}
            </button>
            <button
              type="button"
              onClick={() => onViewProfile(collector)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0E9AA7] transition hover:bg-slate-50"
            >
              View Profile, Slots & Reviews ({collector.reviewCount})
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
