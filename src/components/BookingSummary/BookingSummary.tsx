import React from 'react';
import { Building2, FileText, FlaskConical, Home, Info, MessageSquare, Tag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDateDisplay } from '../../utils/formatters';

interface BookingSummaryProps {
  showCheckoutCta?: boolean;
  ctaLabel?: string;
  onCtaClick?: () => void;
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({
  showCheckoutCta = true,
  ctaLabel = 'Proceed to Checkout',
  onCtaClick,
}) => {
  const {
    selectedTests,
    removeTest,
    collectionMethod,
    selectedCollector,
    selectedCentre,
    processingLab,
    customerMessage,
    prescription,
    appointmentDate,
    appointmentSlot,
    pricingQuote,
    location,
  } = useApp();

  const activeProvider = collectionMethod === 'home' ? selectedCollector : selectedCentre;

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
        <h3 className="font-display text-base font-bold text-[#0A2540]">Dynamic Price Summary</h3>
        <span className="rounded-full bg-[#E6F6F7] px-2.5 py-0.5 text-[11px] font-semibold text-[#0E9AA7]">
          {selectedTests.length} {selectedTests.length === 1 ? 'Test' : 'Tests'}
        </span>
      </div>

      {/* Location & Collection Mode */}
      <div className="mt-3.5 rounded-xl bg-slate-50 p-3 text-xs">
        <div className="flex items-center justify-between font-semibold text-[#0A2540]">
          <span className="inline-flex items-center gap-1.5">
            {collectionMethod === 'home' ? (
              <Home className="h-3.5 w-3.5 text-[#0E9AA7]" />
            ) : (
              <Building2 className="h-3.5 w-3.5 text-[#0E9AA7]" />
            )}
            {collectionMethod === 'home' ? 'Home Sample Collection' : 'Diagnostic Centre Visit'}
          </span>
          <Link to={collectionMethod === 'home' ? '/collectors' : '/centres'} className="text-[#0E9AA7] hover:underline">
            Switch
          </Link>
        </div>
        <p className="mt-1 text-[#4B5F78]">
          {location.area}, {location.city} ({location.pinCode})
        </p>
        {activeProvider ? (
          <div className="mt-2 border-t border-slate-200/70 pt-2">
            <p className="font-semibold text-[#0A2540]">{activeProvider.name}</p>
            <p className="text-[11px] text-[#4B5F78]">
              {formatDateDisplay(appointmentDate)} • {appointmentSlot}
            </p>
            {collectionMethod === 'home' && processingLab && (
              <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-[#16A36A]">
                <FlaskConical className="h-3 w-3 shrink-0" />
                Lab: {processingLab.name}
              </p>
            )}
          </div>
        ) : (
          <p className="mt-2 text-[11px] font-medium text-amber-700">
            Select a {collectionMethod === 'home' ? 'home collector' : 'diagnostic centre'} to lock exact provider pricing.
          </p>
        )}

        {(prescription || customerMessage) && (
          <div className="mt-2 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-2">
            {prescription && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#16A36A]/10 px-2 py-0.5 text-[10px] font-semibold text-[#16A36A]">
                <FileText className="h-3 w-3" /> Prescription Attached
              </span>
            )}
            {customerMessage && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10px] font-semibold text-[#0E9AA7]">
                <MessageSquare className="h-3 w-3" /> Note Added
              </span>
            )}
          </div>
        )}
      </div>

      {/* Selected Tests List */}
      {selectedTests.length === 0 ? (
        <div className="py-6 text-center">
          <p className="text-sm text-[#4B5F78]">No pathology tests selected yet.</p>
          <Link
            to="/tests"
            className="mt-3 inline-block rounded-xl bg-[#E6F6F7] px-4 py-2 text-xs font-semibold text-[#0E9AA7]"
          >
            Browse Pathology Tests
          </Link>
        </div>
      ) : (
        <>
          <ul className="mt-4 divide-y divide-slate-100">
            {pricingQuote.items.map((item) => (
              <li key={item.testId} className="flex items-start justify-between gap-2 py-2.5 text-xs">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#0A2540]">{item.testName}</p>
                  <p className="text-[11px] text-slate-400 line-through">
                    MRP {formatCurrency(item.baseOriginalPrice)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#0A2540]">
                    {formatCurrency(item.providerPrice)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeTest(item.testId)}
                    className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    aria-label={`Remove ${item.testName}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {/* Breakdown */}
          <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs">
            <div className="flex justify-between text-[#4B5F78]">
              <span>Provider Test Subtotal</span>
              <span className="font-semibold text-[#0A2540]">
                {formatCurrency(pricingQuote.testsSubtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#4B5F78]">
              <span>Collection Charges</span>
              <span
                className={
                  pricingQuote.collectionCharges === 0 ? 'font-semibold text-[#16A36A]' : 'font-semibold text-[#0A2540]'
                }
              >
                {pricingQuote.collectionCharges === 0
                  ? 'FREE'
                  : formatCurrency(pricingQuote.collectionCharges)}
              </span>
            </div>
            {pricingQuote.additionalCharges > 0 && (
              <div className="flex justify-between text-[#4B5F78]">
                <span>Sterile Kit & Bio-Safety</span>
                <span className="font-semibold text-[#0A2540]">
                  {formatCurrency(pricingQuote.additionalCharges)}
                </span>
              </div>
            )}
            {pricingQuote.couponDiscount > 0 && (
              <div className="flex justify-between font-semibold text-[#16A36A]">
                <span className="inline-flex items-center gap-1">
                  <Tag className="h-3 w-3" /> Coupon ({pricingQuote.couponCode})
                </span>
                <span>-{formatCurrency(pricingQuote.couponDiscount)}</span>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-baseline justify-between border-t border-slate-200 pt-3">
            <div>
              <span className="text-sm font-bold text-[#0A2540]">Final Payable</span>
              {pricingQuote.providerSavings > 0 && (
                <p className="text-[11px] font-medium text-[#16A36A]">
                  Total savings {formatCurrency(pricingQuote.providerSavings + pricingQuote.couponDiscount)}
                </p>
              )}
            </div>
            <span className="text-xl font-extrabold text-[#0E9AA7]">
              {formatCurrency(pricingQuote.finalPayable)}
            </span>
          </div>

          <div className="mt-3 flex items-start gap-1.5 rounded-xl bg-slate-50 p-2.5 text-[11px] text-[#4B5F78]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E9AA7]" />
            <span>{pricingQuote.disclaimer}</span>
          </div>

          {showCheckoutCta && onCtaClick && (
            <button
              type="button"
              onClick={onCtaClick}
              className="mt-4 w-full rounded-xl bg-[#0E9AA7] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B7A85]"
            >
              {ctaLabel}
            </button>
          )}
        </>
      )}
    </aside>
  );
};
