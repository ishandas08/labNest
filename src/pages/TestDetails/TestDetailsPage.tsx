import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Check,
  Clock,
  Droplets,
  Home,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookingProgress } from '../../components/BookingProgress/BookingProgress';
import { SmartImage } from '../../components/SmartImage/SmartImage';
import { useApp } from '../../context/AppContext';
import { DEMO_CENTRES } from '../../data/demoCentres';
import { DEMO_COLLECTORS } from '../../data/demoCollectors';
import { testService } from '../../services/testService';
import type { PathologyTest } from '../../types';
import { formatCurrency, formatDiscountPercent } from '../../utils/formatters';
import { getProviderTestPrice } from '../../utils/pricing';

export const TestDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const {
    addTest,
    removeTest,
    isTestInCart,
    selectCollector,
    selectCentre,
    location,
  } = useApp();

  const requestKey = slug || '';
  const [resultState, setResultState] = useState<{ key: string | null; item: PathologyTest | null }>({
    key: null,
    item: null,
  });
  const test = resultState.item;
  const loading = resultState.key !== requestKey;

  useEffect(() => {
    let active = true;
    testService.getTestById(requestKey).then((res) => {
      if (active) {
        setResultState({ key: requestKey, item: res });
      }
    });
    return () => {
      active = false;
    };
  }, [requestKey]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-3xl bg-slate-100" />
      </div>
    );
  }

  if (!test) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0A2540]">Test Not Found</h1>
        <p className="mt-2 text-sm text-[#4B5F78]">
          The requested pathology test could not be located.
        </p>
        <Link
          to="/tests"
          className="mt-5 inline-block rounded-xl bg-[#0E9AA7] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Browse All Tests
        </Link>
      </div>
    );
  }

  const inCart = isTestInCart(test.id);
  const discountPct = formatDiscountPercent(test.baseOriginalPrice, test.baseDiscountedPrice);

  const localCollectors = DEMO_COLLECTORS.filter((c) =>
    c.serviceableCities.some((city) => city.toLowerCase() === location.city.toLowerCase())
  );
  const shownCollectors = (localCollectors.length > 0 ? localCollectors : DEMO_COLLECTORS).slice(0, 3);

  const localCentres = DEMO_CENTRES.filter(
    (c) => c.city.toLowerCase() === location.city.toLowerCase()
  );
  const shownCentres = (localCentres.length > 0 ? localCentres : DEMO_CENTRES).slice(0, 3);

  return (
    <div className="bg-slate-50/70 py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <BookingProgress currentStep={1} />

        <div className="mt-5">
          <Link
            to="/tests"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E9AA7] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Pathology Tests
          </Link>
        </div>

        {/* Hero Detail Card */}
        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
              <div className="grid grid-cols-1 sm:grid-cols-12">
                <div className="h-48 sm:col-span-5 sm:h-auto">
                  <SmartImage
                    src={test.imageUrl}
                    alt={test.name}
                    fallbackLabel={test.shortName}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6 sm:col-span-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#E6F6F7] px-3 py-1 text-xs font-semibold text-[#0E9AA7]">
                      {test.category}
                    </span>
                    {discountPct > 0 && (
                      <span className="rounded-full bg-[#16A36A]/10 px-2.5 py-1 text-xs font-bold text-[#16A36A]">
                        Up to {discountPct}% OFF
                      </span>
                    )}
                  </div>

                  <h1 className="mt-3 font-display text-2xl font-extrabold text-[#0A2540]">
                    {test.name}
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5F78]">{test.description}</p>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-slate-50 p-2.5">
                      <span className="flex items-center gap-1 font-semibold text-[#4B5F78]">
                        <Droplets className="h-3.5 w-3.5 text-[#0E9AA7]" /> Sample Type
                      </span>
                      <p className="mt-0.5 font-bold text-[#0A2540]">{test.sampleType}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-2.5">
                      <span className="flex items-center gap-1 font-semibold text-[#4B5F78]">
                        <Clock className="h-3.5 w-3.5 text-[#0E9AA7]" /> Report Delivery
                      </span>
                      <p className="mt-0.5 font-bold text-[#0A2540]">{test.reportDeliveryLabel}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-2.5">
                      <span className="flex items-center gap-1 font-semibold text-[#4B5F78]">
                        <AlertCircle className="h-3.5 w-3.5 text-[#0E9AA7]" /> Fasting
                      </span>
                      <p className="mt-0.5 font-bold text-[#0A2540]">
                        {test.fastingRequired
                          ? `${test.fastingHours || 8}-10 hrs Fasting`
                          : 'No Fasting Required'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-2.5">
                      <span className="flex items-center gap-1 font-semibold text-[#4B5F78]">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#16A36A]" /> Parameters
                      </span>
                      <p className="mt-0.5 font-bold text-[#0A2540]">
                        {test.parametersCount} Biomarkers
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Preparation Instructions */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-lg font-bold text-[#0A2540]">
                Preparation & Fasting Instructions
              </h2>
              <ul className="mt-3 space-y-2">
                {test.preparationInstructions.map((inst) => (
                  <li key={inst} className="flex items-start gap-2.5 text-sm text-[#0A2540]/85">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#16A36A]" />
                    <span>{inst}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Parameters Included */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-lg font-bold text-[#0A2540]">
                Parameters Included ({test.parametersCount})
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-[#4B5F78] uppercase">
                      <th className="py-2 pr-4">Parameter Name</th>
                      <th className="py-2 pr-4">Unit</th>
                      <th className="py-2">Typical Reference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {test.parameters.map((param) => (
                      <tr key={param.name}>
                        <td className="py-2.5 pr-4 font-semibold text-[#0A2540]">{param.name}</td>
                        <td className="py-2.5 pr-4 text-xs text-[#4B5F78]">{param.unit || '—'}</td>
                        <td className="py-2.5 text-xs text-[#4B5F78]">
                          {param.referenceRange || 'Lab-specific range'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Provider Pricing Comparison */}
          <div className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-xs font-bold text-[#4B5F78] uppercase">Starting Price</span>
              <div className="mt-1 flex items-baseline gap-2.5">
                <span className="text-2xl font-extrabold text-[#0A2540]">
                  {formatCurrency(test.baseDiscountedPrice)}
                </span>
                <span className="text-sm text-slate-400 line-through">
                  {formatCurrency(test.baseOriginalPrice)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#4B5F78]">
                Final price depends on your chosen home collector or diagnostic centre.
              </p>

              <div className="mt-4 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    if (!inCart) addTest(test);
                    navigate('/collectors');
                  }}
                  className="w-full rounded-xl bg-[#0E9AA7] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B7A85]"
                >
                  Select Collector / Centre
                </button>
                <button
                  type="button"
                  onClick={() => (inCart ? removeTest(test.id) : addTest(test))}
                  className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition ${
                    inCart
                      ? 'border-[#16A36A]/40 bg-[#16A36A]/10 text-[#16A36A]'
                      : 'border-slate-200 text-[#0A2540] hover:bg-slate-50'
                  }`}
                >
                  {inCart ? (
                    <>
                      <Check className="h-4 w-4" /> Added to Booking Cart
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" /> Add to Multi-Test Cart
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Live Provider Price Comparison Widget */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="font-display text-sm font-bold text-[#0A2540]">
                Dynamic Price Comparison ({location.city})
              </h3>
              <p className="mt-0.5 text-[11px] text-[#4B5F78]">
                Click any provider to lock this rate immediately.
              </p>

              <div className="mt-3 space-y-2">
                <p className="flex items-center gap-1 text-[11px] font-bold text-[#0E9AA7] uppercase">
                  <Home className="h-3 w-3" /> Home Sample Collectors
                </p>
                {shownCollectors.map((col) => (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => {
                      if (!inCart) addTest(test);
                      selectCollector(col);
                      navigate('/checkout');
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left text-xs transition hover:border-[#0E9AA7] hover:bg-[#E6F6F7]/40"
                  >
                    <div>
                      <p className="font-semibold text-[#0A2540]">{col.name}</p>
                      <p className="text-[11px] text-[#4B5F78]">
                        {col.rating}★ • +{formatCurrency(col.collectionCharge)} home fee
                      </p>
                    </div>
                    <span className="font-bold text-[#0E9AA7]">
                      {formatCurrency(getProviderTestPrice(test, col))}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                <p className="flex items-center gap-1 text-[11px] font-bold text-[#16A36A] uppercase">
                  <Building2 className="h-3 w-3" /> Diagnostic Centres (₹0 Visit Fee)
                </p>
                {shownCentres.map((centre) => (
                  <button
                    key={centre.id}
                    type="button"
                    onClick={() => {
                      if (!inCart) addTest(test);
                      selectCentre(centre);
                      navigate('/checkout');
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-left text-xs transition hover:border-[#16A36A] hover:bg-[#16A36A]/5"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate font-semibold text-[#0A2540]">{centre.name}</p>
                      <p className="text-[11px] text-[#4B5F78]">
                        {centre.area} • {centre.distanceKm} km
                      </p>
                    </div>
                    <span className="shrink-0 font-bold text-[#16A36A]">
                      {formatCurrency(getProviderTestPrice(test, centre))}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
