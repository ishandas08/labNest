import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpDown,
  Award,
  BadgeCheck,
  Building2,
  Calendar,
  Check,
  Clock,
  FlaskConical,
  Home,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BookingProgress } from '../../components/BookingProgress/BookingProgress';
import { BookingSummary } from '../../components/BookingSummary/BookingSummary';
import { CollectorCard } from '../../components/CollectorCard/CollectorCard';
import { ReviewCard, StarRating } from '../../components/Rating/Rating';
import { SkeletonCard } from '../../components/Skeleton/SkeletonCard';
import { SmartImage } from '../../components/SmartImage/SmartImage';
import { useApp } from '../../context/AppContext';
import { DEMO_CENTRES } from '../../data/demoCentres';
import { DEMO_REVIEWS } from '../../data/demoReviews';
import { DEMO_TESTS } from '../../data/demoTests';
import { collectorService, type CollectorSortBy } from '../../services/collectorService';
import type { DiagnosticCentre, SampleCollector } from '../../types';
import { formatCurrency, getRelativeDayLabel } from '../../utils/formatters';
import { calculateDynamicPricingQuote, getProviderTestPrice } from '../../utils/pricing';

export const CollectorListingPage: React.FC = () => {
  const {
    location,
    openLocationModal,
    selectedTests,
    selectedCollector,
    selectCollector,
    processingLab,
    selectProcessingLab,
    setCollectionMethod,
    couponCode,
  } = useApp();

  const navigate = useNavigate();
  const labSectionRef = useRef<HTMLDivElement>(null);
  const [sortBy, setSortBy] = useState<CollectorSortBy>('highest_rated');
  const requestKey = `${location.id}|${location.pinCode}|${selectedTests.map((t) => t.id).join(',')}|${sortBy}`;
  const [resultState, setResultState] = useState<{ key: string; items: SampleCollector[] }>({
    key: '',
    items: [],
  });
  const collectors = resultState.items;
  const loading = resultState.key !== requestKey;
  const [activeProfile, setActiveProfile] = useState<SampleCollector | null>(null);
  const [modalDate, setModalDate] = useState('');
  const [modalSlot, setModalSlot] = useState('');

  useEffect(() => {
    setCollectionMethod('home');
  }, [setCollectionMethod]);

  useEffect(() => {
    let active = true;
    collectorService
      .getAvailableCollectors({ location, selectedTests, sortBy })
      .then((res) => {
        if (active) {
          setResultState({ key: requestKey, items: res });
        }
      });
    return () => {
      active = false;
    };
  }, [location, selectedTests, sortBy, requestKey]);

  const openProfileModal = (col: SampleCollector) => {
    setActiveProfile(col);
    setModalDate(col.availableDates[0]);
    setModalSlot(col.availableSlots.find((s) => s.available)?.label || col.availableSlots[0].label);
  };

  const activeTests = selectedTests.length > 0 ? selectedTests : [DEMO_TESTS[0]];

  const localCentres = DEMO_CENTRES.filter(
    (c) => c.city.toLowerCase() === location.city.toLowerCase()
  );
  const availableLabs: DiagnosticCentre[] =
    localCentres.length > 0 ? localCentres : DEMO_CENTRES;

  const handleCollectorPick = (col: SampleCollector, date: string, slot: string) => {
    selectCollector(col, date, slot);
    window.setTimeout(() => {
      labSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 120);
  };

  return (
    <div className="bg-slate-50/70 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BookingProgress currentStep={3} />

        {/* Collection Method Switcher */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[#0A2540]">
                Choose Collection Method & Provider
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-[#4B5F78]">
                <MapPin className="h-4 w-4 text-[#0E9AA7]" />
                <span>
                  Showing options for{' '}
                  <strong className="text-[#0A2540]">
                    {location.area}, {location.city} ({location.pinCode})
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={openLocationModal}
                  className="font-semibold text-[#0E9AA7] hover:underline"
                >
                  Change Location
                </button>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5 sm:w-auto">
              <button
                type="button"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0E9AA7] px-4 py-2.5 text-xs font-bold text-white shadow-xs sm:text-sm"
              >
                <Home className="h-4 w-4" />
                Home Collection
              </button>
              <button
                type="button"
                onClick={() => navigate('/centres')}
                className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-[#4B5F78] transition hover:bg-white hover:text-[#0A2540] sm:text-sm"
              >
                <Building2 className="h-4 w-4" />
                Visit Centre
              </button>
            </div>
          </div>

          {/* Sort Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="text-xs font-medium text-[#4B5F78]">
              {collectors.length} verified home sample collectors available in your area
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A2540]">
                <ArrowUpDown className="h-3.5 w-3.5 text-[#0E9AA7]" /> Sort by:
              </span>
              {(
                [
                  { value: 'highest_rated', label: 'Highest Rated' },
                  { value: 'lowest_price', label: 'Lowest Price' },
                  { value: 'most_experienced', label: 'Most Experienced' },
                  { value: 'earliest_available', label: 'Earliest Available' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSortBy(opt.value)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    sortBy === opt.value
                      ? 'bg-[#0E9AA7] text-white'
                      : 'bg-[#E6F6F7]/70 text-[#0E9AA7] hover:bg-[#E6F6F7]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Collectors + Sticky Summary */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {loading ? (
              [1, 2, 3].map((n) => <SkeletonCard key={n} />)
            ) : (
              collectors.map((collector) => (
                <CollectorCard
                  key={collector.id}
                  collector={collector}
                  reviews={DEMO_REVIEWS.filter(
                    (r) => r.targetType === 'collector' && r.targetId === collector.id
                  )}
                  isSelected={selectedCollector?.id === collector.id}
                  onSelect={handleCollectorPick}
                  onViewProfile={openProfileModal}
                />
              ))
            )}

            {/* Step 2 after Collector: Choose Processing Laboratory / Diagnostic Centre */}
            <div
              ref={labSectionRef}
              className="rounded-2xl border border-[#0E9AA7]/25 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F6F7] px-3 py-1 text-[11px] font-bold text-[#0E9AA7]">
                    <FlaskConical className="h-3.5 w-3.5" />
                    Step 2 After Collector Selection
                  </span>
                  <h2 className="mt-2 font-display text-lg font-bold text-[#0A2540]">
                    Choose Laboratory / Diagnostic Centre for Sample Testing
                  </h2>
                  <p className="mt-0.5 text-xs text-[#4B5F78]">
                    {selectedCollector
                      ? `${selectedCollector.name} will deliver your sealed barcoded sample to your selected laboratory.`
                      : 'Select your preferred home collector above, then pick which accredited diagnostic laboratory should process your tests.'}
                  </p>
                </div>
                {processingLab && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#16A36A]/10 px-3 py-1 text-xs font-bold text-[#16A36A]">
                    <Check className="h-3.5 w-3.5" /> Lab Selected
                  </span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {availableLabs.map((lab) => {
                  const isLabSelected = processingLab?.id === lab.id;
                  return (
                    <button
                      key={lab.id}
                      type="button"
                      onClick={() => selectProcessingLab(lab)}
                      className={`flex flex-col justify-between rounded-2xl border p-4 text-left transition ${
                        isLabSelected
                          ? 'border-[#16A36A] bg-[#16A36A]/5 ring-2 ring-[#16A36A]/15'
                          : 'border-slate-200 hover:border-[#0E9AA7]/40 hover:bg-[#E6F6F7]/30'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-[#0A2540]">{lab.name}</h3>
                          <span className="shrink-0 rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10px] font-bold text-[#0E9AA7]">
                            {lab.rating}★
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#4B5F78]">
                          {lab.area}, {lab.city} • {lab.distanceKm} km away
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {lab.accreditation.map((acc) => (
                            <span
                              key={acc}
                              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-[#0A2540]"
                            >
                              <ShieldCheck className="h-3 w-3 text-[#16A36A]" />
                              {acc}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                        <span className="text-[#4B5F78]">{lab.openingHours.split('(')[0]}</span>
                        <span
                          className={`font-bold ${
                            isLabSelected ? 'text-[#16A36A]' : 'text-[#0E9AA7]'
                          }`}
                        >
                          {isLabSelected ? 'Selected Lab ✓' : 'Choose This Lab →'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="sticky top-24">
              <BookingSummary
                ctaLabel={
                  selectedCollector ? 'Continue to Checkout' : 'Select a Collector to Continue'
                }
                onCtaClick={() => {
                  if (!selectedCollector && collectors[0]) {
                    selectCollector(collectors[0]);
                  }
                  navigate('/checkout');
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Collector Profile, Slot Picker & Reviews Modal */}
      <AnimatePresence>
        {activeProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-4">
                  <SmartImage
                    src={activeProfile.photoUrl}
                    alt={activeProfile.name}
                    className="h-16 w-16 rounded-2xl object-cover"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-xl font-bold text-[#0A2540]">
                        {activeProfile.name}
                      </h2>
                      <BadgeCheck className="h-5 w-5 text-[#16A36A]" />
                    </div>
                    <p className="text-xs text-[#4B5F78]">{activeProfile.qualification}</p>
                    <div className="mt-1 flex items-center gap-3">
                      <StarRating
                        rating={activeProfile.rating}
                        reviewCount={activeProfile.reviewCount}
                      />
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0E9AA7]">
                        <Award className="h-3.5 w-3.5" /> {activeProfile.experienceYears} yrs exp
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProfile(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                  aria-label="Close collector profile"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-5">
                <p className="text-sm leading-relaxed text-[#0A2540]/85">{activeProfile.bio}</p>

                {/* Date & Slot Picker */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#0A2540] uppercase">
                    <Calendar className="h-3.5 w-3.5 text-[#0E9AA7]" /> Choose Date & Time Slot
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {activeProfile.availableDates.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setModalDate(d)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                          modalDate === d
                            ? 'border-[#0E9AA7] bg-[#0E9AA7] text-white'
                            : 'border-slate-200 bg-white text-[#0A2540] hover:border-[#0E9AA7]/40'
                        }`}
                      >
                        {getRelativeDayLabel(d)}
                      </button>
                    ))}
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {activeProfile.availableSlots.map((slot) => (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => setModalSlot(slot.label)}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                          !slot.available
                            ? 'cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400'
                            : modalSlot === slot.label
                              ? 'border-[#0E9AA7] bg-[#E6F6F7] text-[#0E9AA7]'
                              : 'border-slate-200 bg-white text-[#0A2540] hover:border-[#0E9AA7]/40'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          {slot.label}
                        </span>
                        {modalSlot === slot.label && <Check className="h-3.5 w-3.5" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Breakdown for Selected Collector */}
                <div className="rounded-2xl border border-[#0E9AA7]/20 bg-[#E6F6F7]/45 p-4">
                  <div className="flex items-center justify-between text-xs font-bold text-[#0E9AA7] uppercase">
                    <span>Tariff Breakdown with {activeProfile.name}</span>
                    <span>
                      Total:{' '}
                      {formatCurrency(
                        calculateDynamicPricingQuote({
                          tests: activeTests,
                          collectionMethod: 'home',
                          collector: activeProfile,
                          couponCode,
                        }).finalPayable
                      )}
                    </span>
                  </div>
                  <div className="mt-2 space-y-1 text-xs text-[#0A2540]">
                    {activeTests.map((t) => (
                      <div key={t.id} className="flex justify-between">
                        <span>{t.name}</span>
                        <span className="font-semibold">
                          {formatCurrency(getProviderTestPrice(t, activeProfile))}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Customer Reviews */}
                <div>
                  <h3 className="font-display text-sm font-bold text-[#0A2540]">
                    Patient Reviews for {activeProfile.name}
                  </h3>
                  <div className="mt-3 space-y-3">
                    {DEMO_REVIEWS.filter(
                      (r) => r.targetType === 'collector' && r.targetId === activeProfile.id
                    ).map((rev) => (
                      <ReviewCard key={rev.id} review={rev} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setActiveProfile(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#4B5F78]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    selectCollector(activeProfile, modalDate, modalSlot);
                    if (!processingLab && availableLabs[0]) {
                      selectProcessingLab(availableLabs[0]);
                    }
                    setActiveProfile(null);
                    navigate('/checkout');
                  }}
                  className="rounded-xl bg-[#0E9AA7] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#0B7A85]"
                >
                  Select Collector & Proceed
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
