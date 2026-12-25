import React, { useEffect, useState } from 'react';
import { ArrowUpDown, Building2, Home, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BookingProgress } from '../../components/BookingProgress/BookingProgress';
import { BookingSummary } from '../../components/BookingSummary/BookingSummary';
import { CentreCard } from '../../components/CentreCard/CentreCard';
import { SkeletonCard } from '../../components/Skeleton/SkeletonCard';
import { useApp } from '../../context/AppContext';
import { centreService, type CentreSortBy } from '../../services/centreService';
import type { DiagnosticCentre } from '../../types';

export const CentreListingPage: React.FC = () => {
  const {
    location,
    openLocationModal,
    selectedTests,
    selectedCentre,
    selectCentre,
    setCollectionMethod,
  } = useApp();

  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState<CentreSortBy>('nearest');
  const requestKey = `${location.id}|${location.pinCode}|${selectedTests.map((t) => t.id).join(',')}|${sortBy}`;
  const [resultState, setResultState] = useState<{ key: string; items: DiagnosticCentre[] }>({
    key: '',
    items: [],
  });
  const centres = resultState.items;
  const loading = resultState.key !== requestKey;

  useEffect(() => {
    setCollectionMethod('centre');
  }, [setCollectionMethod]);

  useEffect(() => {
    let active = true;
    centreService.getAvailableCentres({ location, selectedTests, sortBy }).then((res) => {
      if (active) {
        setResultState({ key: requestKey, items: res });
      }
    });
    return () => {
      active = false;
    };
  }, [location, selectedTests, sortBy, requestKey]);

  return (
    <div className="bg-slate-50/70 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BookingProgress currentStep={3} />

        {/* Collection Method Switcher */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[#0A2540]">
                Nearby Diagnostic Centres
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-[#4B5F78]">
                <MapPin className="h-4 w-4 text-[#0E9AA7]" />
                <span>
                  Centres near{' '}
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
                onClick={() => navigate('/collectors')}
                className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-[#4B5F78] transition hover:bg-white hover:text-[#0A2540] sm:text-sm"
              >
                <Home className="h-4 w-4" />
                Home Collection
              </button>
              <button
                type="button"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0E9AA7] px-4 py-2.5 text-xs font-bold text-white shadow-xs sm:text-sm"
              >
                <Building2 className="h-4 w-4" />
                Visit Centre
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="text-xs font-medium text-[#4B5F78]">
              Save on home collection fees with pre-booked walk-in centre visits
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A2540]">
                <ArrowUpDown className="h-3.5 w-3.5 text-[#0E9AA7]" /> Sort by:
              </span>
              {(
                [
                  { value: 'nearest', label: 'Nearest First' },
                  { value: 'lowest_price', label: 'Lowest Price' },
                  { value: 'highest_rated', label: 'Highest Rated' },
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

        {/* Centres + Summary */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {loading ? (
              [1, 2].map((n) => <SkeletonCard key={n} />)
            ) : (
              centres.map((centre) => (
                <CentreCard
                  key={centre.id}
                  centre={centre}
                  isSelected={selectedCentre?.id === centre.id}
                  onSelect={(c) => selectCentre(c)}
                />
              ))
            )}
          </div>

          <div className="lg:col-span-4">
            <div className="sticky top-24">
              <BookingSummary
                ctaLabel={
                  selectedCentre ? 'Continue to Checkout' : 'Select a Centre to Continue'
                }
                onCtaClick={() => {
                  if (!selectedCentre && centres[0]) {
                    selectCentre(centres[0]);
                  }
                  navigate('/checkout');
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
