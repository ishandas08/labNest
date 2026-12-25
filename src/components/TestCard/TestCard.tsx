import React from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, FlaskConical, Home, Plus, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import type { PathologyTest } from '../../types';
import { formatCurrency, formatDiscountPercent } from '../../utils/formatters';

interface TestCardProps {
  test: PathologyTest;
}

export const TestCard: React.FC<TestCardProps> = ({ test }) => {
  const { addTest, removeTest, isTestInCart } = useApp();
  const navigate = useNavigate();
  const inCart = isTestInCart(test.id);
  const discountPct = formatDiscountPercent(test.baseOriginalPrice, test.baseDiscountedPrice);

  const handleBookNow = () => {
    if (!inCart) {
      addTest(test);
    }
    navigate('/collectors');
  };

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18 }}
      className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:border-[#0E9AA7]/35 hover:shadow-md"
    >
      <div>
        {/* Category & Badge row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2.5 py-1 text-[11px] font-semibold text-[#0E9AA7]">
            <FlaskConical className="h-3 w-3" />
            {test.category}
          </span>
          {discountPct > 0 && (
            <span className="rounded-full bg-[#16A36A]/10 px-2 py-0.5 text-[11px] font-bold text-[#16A36A]">
              {discountPct}% OFF
            </span>
          )}
        </div>

        {/* Title & Parameters */}
        <Link to={`/tests/${test.slug}`} className="mt-3 block">
          <h3 className="font-display text-base font-bold text-[#0A2540] transition group-hover:text-[#0E9AA7]">
            {test.name}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4B5F78]">
          {test.description}
        </p>

        {/* Key Metadata Chips */}
        <div className="mt-3.5 flex flex-wrap gap-2 text-[11px] font-medium text-[#4B5F78]">
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1">
            <Clock className="h-3 w-3 text-[#0E9AA7]" />
            {test.reportDeliveryLabel}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1">
            <ShieldCheck className="h-3 w-3 text-[#16A36A]" />
            {test.parametersCount} {test.parametersCount === 1 ? 'Parameter' : 'Parameters'}
          </span>
          {test.availableForHome && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1">
              <Home className="h-3 w-3 text-[#0E9AA7]" />
              Home Visit
            </span>
          )}
        </div>
      </div>

      {/* Footer Price + Actions */}
      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <span className="text-[11px] font-medium text-[#4B5F78]">Starts from</span>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold text-[#0A2540]">
                {formatCurrency(test.baseDiscountedPrice)}
              </span>
              <span className="text-xs text-slate-400 line-through">
                {formatCurrency(test.baseOriginalPrice)}
              </span>
            </div>
          </div>
          <Link
            to={`/tests/${test.slug}`}
            className="text-xs font-semibold text-[#0E9AA7] hover:underline"
          >
            View Details
          </Link>
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => (inCart ? removeTest(test.id) : addTest(test))}
            className={`inline-flex items-center justify-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              inCart
                ? 'border-[#16A36A]/30 bg-[#16A36A]/10 text-[#16A36A]'
                : 'border-slate-200 bg-white text-[#0A2540] hover:border-[#0E9AA7]/40 hover:bg-[#E6F6F7]/40'
            }`}
          >
            {inCart ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                Add
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleBookNow}
            className="flex-1 rounded-xl bg-[#0E9AA7] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#0B7A85]"
          >
            Book Now
          </button>
        </div>
      </div>
    </motion.div>
  );
};
