import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  MapPin,
  Navigation,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ReviewCard, StarRating } from '../../components/Rating/Rating';
import { SmartImage } from '../../components/SmartImage/SmartImage';
import { useApp } from '../../context/AppContext';
import { DEMO_TESTS } from '../../data/demoTests';
import { centreService } from '../../services/centreService';
import type { DiagnosticCentre, ReviewItem } from '../../types';
import { formatCurrency, getRelativeDayLabel } from '../../utils/formatters';
import { getProviderTestPrice } from '../../utils/pricing';

export const CentreDetailsPage: React.FC = () => {
  const { centreId } = useParams<{ centreId: string }>();
  const navigate = useNavigate();
  const { addTest, isTestInCart, selectCentre } = useApp();

  const requestKey = centreId || '';
  const [resultState, setResultState] = useState<{
    key: string | null;
    centre: DiagnosticCentre | null;
    reviews: ReviewItem[];
  }>({
    key: null,
    centre: null,
    reviews: [],
  });
  const centre = resultState.centre;
  const reviews = resultState.reviews;
  const loading = resultState.key !== requestKey;
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      centreService.getCentreById(requestKey),
      centreService.getCentreReviews(requestKey),
    ]).then(([centreRes, revRes]) => {
      if (active) {
        setResultState({ key: requestKey, centre: centreRes, reviews: revRes });
        if (centreRes) {
          setSelectedDate(centreRes.availableDates[0]);
          setSelectedSlot(
            centreRes.availableSlots.find((s) => s.available)?.label ||
              centreRes.availableSlots[0].label
          );
        }
      }
    });
    return () => {
      active = false;
    };
  }, [requestKey]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-3xl bg-slate-100" />
      </div>
    );
  }

  if (!centre) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0A2540]">
          Diagnostic Centre Not Found
        </h1>
        <Link
          to="/centres"
          className="mt-4 inline-block rounded-xl bg-[#0E9AA7] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Back to Centres
        </Link>
      </div>
    );
  }

  const availableTests = DEMO_TESTS.filter((t) => centre.availableTestIds.includes(t.id));

  const handleBookAtCentre = () => {
    selectCentre(centre, selectedDate, selectedSlot);
    navigate('/checkout');
  };

  return (
    <div className="bg-slate-50/70 py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/centres"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E9AA7] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Diagnostic Centres
        </Link>

        {/* Gallery & Header */}
        <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
          <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-3">
            {centre.galleryUrls.slice(0, 3).map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className={`overflow-hidden rounded-2xl bg-[#E6F6F7] ${
                  idx === 0 ? 'h-56 sm:col-span-2 sm:h-72' : 'h-40 sm:h-72'
                }`}
              >
                <SmartImage
                  src={url}
                  alt={`${centre.name} view ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>

          <div className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {centre.accreditation.map((acc) => (
                    <span
                      key={acc}
                      className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-3 py-1 text-xs font-semibold text-[#0E9AA7]"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {acc}
                    </span>
                  ))}
                </div>
                <h1 className="mt-3 font-display text-2xl font-extrabold text-[#0A2540] sm:text-3xl">
                  {centre.name}
                </h1>
                <div className="mt-2">
                  <StarRating rating={centre.rating} reviewCount={centre.reviewCount} size="md" />
                </div>
                <p className="mt-3 flex items-start gap-2 text-sm text-[#4B5F78]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0E9AA7]" />
                  <span>{centre.address}</span>
                </p>
                <p className="mt-1.5 flex items-center gap-2 text-sm text-[#4B5F78]">
                  <Clock className="h-4 w-4 shrink-0 text-[#0E9AA7]" />
                  <span>Operating Hours: {centre.openingHours}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={handleBookAtCentre}
                className="rounded-xl bg-[#0E9AA7] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B7A85]"
              >
                Book Test at This Centre
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Available Tests & Centre Pricing + Reviews */}
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-lg font-bold text-[#0A2540]">
                Available Tests & Centre-Specific Pricing
              </h2>
              <p className="mt-1 text-xs text-[#4B5F78]">
                Add tests directly at {centre.name} tariffs with zero home collection fee.
              </p>

              <div className="mt-4 divide-y divide-slate-100">
                {availableTests.map((test) => {
                  const centrePrice = getProviderTestPrice(test, centre);
                  const added = isTestInCart(test.id);
                  return (
                    <div
                      key={test.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <Link
                          to={`/tests/${test.slug}`}
                          className="text-sm font-bold text-[#0A2540] hover:text-[#0E9AA7]"
                        >
                          {test.name}
                        </Link>
                        <p className="text-xs text-[#4B5F78]">
                          {test.parametersCount} parameters • {test.reportDeliveryLabel}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-sm font-extrabold text-[#0E9AA7]">
                            {formatCurrency(centrePrice)}
                          </span>
                          <span className="ml-1.5 text-xs text-slate-400 line-through">
                            {formatCurrency(test.baseOriginalPrice)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => addTest(test)}
                          className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                            added
                              ? 'bg-[#16A36A]/10 text-[#16A36A]'
                              : 'bg-[#E6F6F7] text-[#0E9AA7] hover:bg-[#0E9AA7] hover:text-white'
                          }`}
                        >
                          {added ? (
                            <>
                              <Check className="h-3.5 w-3.5" /> Added
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" /> Add
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Centre Reviews */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-lg font-bold text-[#0A2540]">
                Patient Reviews ({reviews.length})
              </h2>
              <div className="mt-4 space-y-3">
                {reviews.length > 0 ? (
                  reviews.map((rev) => <ReviewCard key={rev.id} review={rev} />)
                ) : (
                  <p className="text-sm text-[#4B5F78]">
                    Verified patient reviews will appear here after completed bookings.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right: Map Placeholder + Slot Picker */}
          <div className="space-y-5 lg:col-span-4">
            {/* Map / Location Placeholder */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="font-display text-sm font-bold text-[#0A2540]">
                Centre Location Map
              </h3>
              <div className="relative mt-3 flex h-44 flex-col items-center justify-center overflow-hidden rounded-xl border border-[#0E9AA7]/20 bg-gradient-to-br from-[#E6F6F7] to-[#DBEAFE] p-4 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0E9AA7] text-white shadow-md">
                  <MapPin className="h-5 w-5" />
                </div>
                <p className="mt-2 text-xs font-bold text-[#0A2540]">{centre.area}, {centre.city}</p>
                <p className="mt-0.5 text-[11px] text-[#4B5F78]">
                  Lat {centre.coordinates.lat.toFixed(4)} • Lng {centre.coordinates.lng.toFixed(4)}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0E9AA7] shadow-2xs">
                  <Navigation className="h-3 w-3" /> {centre.distanceKm} km from selected location
                </span>
              </div>
            </div>

            {/* Appointment Slot Picker */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#0A2540]">
                <Calendar className="h-4 w-4 text-[#0E9AA7]" /> Select Appointment Slot
              </h3>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {centre.availableDates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDate(d)}
                    className={`rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
                      selectedDate === d
                        ? 'border-[#0E9AA7] bg-[#0E9AA7] text-white'
                        : 'border-slate-200 text-[#0A2540]'
                    }`}
                  >
                    {getRelativeDayLabel(d)}
                  </button>
                ))}
              </div>
              <div className="mt-3 space-y-1.5">
                {centre.availableSlots.map((slot) => (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setSelectedSlot(slot.label)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold ${
                      selectedSlot === slot.label
                        ? 'border-[#0E9AA7] bg-[#E6F6F7] text-[#0E9AA7]'
                        : 'border-slate-200 text-[#0A2540]'
                    }`}
                  >
                    <span>{slot.label}</span>
                    {selectedSlot === slot.label && <Check className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleBookAtCentre}
                className="mt-4 w-full rounded-xl bg-[#0E9AA7] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#0B7A85]"
              >
                Book Slot at {centre.area}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
