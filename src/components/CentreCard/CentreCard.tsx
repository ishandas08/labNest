import React from 'react';
import { motion } from 'framer-motion';
import { Building2, Check, Clock, MapPin, Navigation, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { DEMO_TESTS } from '../../data/demoTests';
import type { DiagnosticCentre } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { calculateDynamicPricingQuote, getProviderTestPrice } from '../../utils/pricing';
import { StarRating } from '../Rating/Rating';
import { SmartImage } from '../SmartImage/SmartImage';

interface CentreCardProps {
  centre: DiagnosticCentre;
  isSelected: boolean;
  onSelect: (centre: DiagnosticCentre) => void;
}

export const CentreCard: React.FC<CentreCardProps> = ({ centre, isSelected, onSelect }) => {
  const { selectedTests, couponCode } = useApp();
  const activeTests = selectedTests.length > 0 ? selectedTests : [DEMO_TESTS[0]];

  const quote = calculateDynamicPricingQuote({
    tests: activeTests,
    collectionMethod: 'centre',
    centre,
    couponCode,
  });

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className={`overflow-hidden rounded-2xl border bg-white transition-all ${
        isSelected
          ? 'border-[#0E9AA7] ring-2 ring-[#0E9AA7]/15 shadow-md'
          : 'border-slate-200 shadow-xs hover:border-[#0E9AA7]/40 hover:shadow-md'
      }`}
    >
      <div className="flex flex-col lg:flex-row">
        {/* Centre Photo */}
        <div className="relative h-52 w-full shrink-0 overflow-hidden bg-[#E6F6F7] lg:h-auto lg:w-64">
          <SmartImage
            src={centre.photoUrl}
            alt={centre.name}
            fallbackLabel={centre.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#0A2540] shadow-xs">
              <Navigation className="h-3 w-3 text-[#0E9AA7]" />
              {centre.distanceKm} km away
            </span>
          </div>
          {centre.isOpenNow && (
            <span className="absolute bottom-3 left-3 rounded-full bg-[#16A36A] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
              Open Today
            </span>
          )}
        </div>

        {/* Centre Info & Pricing */}
        <div className="flex flex-1 flex-col justify-between gap-4 p-5 lg:flex-row">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-lg font-bold text-[#0A2540]">{centre.name}</h3>
              {centre.accreditation.map((acc) => (
                <span
                  key={acc}
                  className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[11px] font-semibold text-[#0E9AA7]"
                >
                  <ShieldCheck className="h-3 w-3" />
                  {acc}
                </span>
              ))}
            </div>

            <div className="mt-2">
              <StarRating rating={centre.rating} reviewCount={centre.reviewCount} />
            </div>

            <div className="mt-3 space-y-1.5 text-xs text-[#4B5F78]">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E9AA7]" />
                <span>{centre.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#0E9AA7]" />
                <span>{centre.openingHours}</span>
              </p>
              <p className="flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-[#16A36A]" />
                <span>{centre.availableTestIds.length} tests available • Zero collection fee</span>
              </p>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {centre.facilities.map((fac) => (
                <span
                  key={fac}
                  className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-[#0A2540]"
                >
                  {fac}
                </span>
              ))}
            </div>
          </div>

          {/* Right: Dynamic Centre Pricing */}
          <div className="flex shrink-0 flex-col justify-between rounded-2xl border border-slate-200/80 bg-[#E6F6F7]/45 p-4 lg:w-72">
            <div>
              <span className="text-[11px] font-bold tracking-wide text-[#0E9AA7] uppercase">
                Centre Visit Tariff
              </span>

              <div className="mt-2.5 space-y-1.5 border-b border-slate-200/70 pb-2.5">
                {activeTests.map((t) => (
                  <div key={t.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-[#0A2540]">{t.shortName}</span>
                    <span className="font-semibold text-[#0A2540]">
                      {formatCurrency(getProviderTestPrice(t, centre))}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between text-xs text-[#4B5F78]">
                  <span>Centre Visit Charge</span>
                  <span className="font-semibold text-[#16A36A]">₹0 (Walk-in)</span>
                </div>
              </div>

              <div className="mt-2.5 flex items-baseline justify-between">
                <span className="text-xs font-semibold text-[#4B5F78]">
                  {selectedTests.length > 0 ? 'Centre Total' : 'Sample (CBC) Price'}
                </span>
                <span className="text-xl font-extrabold text-[#0A2540]">
                  {formatCurrency(quote.finalPayable)}
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onSelect(centre)}
                className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-xs transition ${
                  isSelected
                    ? 'bg-[#16A36A] text-white'
                    : 'bg-[#0E9AA7] text-white hover:bg-[#0B7A85]'
                }`}
              >
                {isSelected ? (
                  <>
                    <Check className="h-4 w-4" />
                    Selected Centre
                  </>
                ) : (
                  'Select Diagnostic Centre'
                )}
              </button>
              <Link
                to={`/centres/${centre.id}`}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-center text-xs font-semibold text-[#0E9AA7] transition hover:bg-slate-50"
              >
                Centre Details, Map & Slots
              </Link>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
