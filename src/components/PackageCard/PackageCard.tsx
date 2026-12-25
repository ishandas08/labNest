import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import type { HealthPackage } from '../../types';
import { formatCurrency, formatDiscountPercent } from '../../utils/formatters';
import { SmartImage } from '../SmartImage/SmartImage';

interface PackageCardProps {
  pkg: HealthPackage;
}

export const PackageCard: React.FC<PackageCardProps> = ({ pkg }) => {
  const { addMultipleTestsByIds } = useApp();
  const navigate = useNavigate();
  const discountPct = formatDiscountPercent(pkg.originalPrice, pkg.discountedPrice);

  const handleBookPackage = () => {
    addMultipleTestsByIds(pkg.includedTestIds);
    navigate('/collectors');
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-shadow hover:border-[#0E9AA7]/40 hover:shadow-lg"
    >
      <div className="relative h-44 w-full overflow-hidden bg-[#E6F6F7]">
        <SmartImage
          src={pkg.imageUrl}
          alt={pkg.name}
          fallbackLabel={pkg.name}
          className="h-full w-full object-cover transition duration-500 hover:scale-105"
        />
        <div className="package-image-shade absolute inset-0" />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {pkg.badge && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#0E9AA7] shadow-xs">
              <Sparkles className="h-3 w-3" />
              {pkg.badge}
            </span>
          )}
        </div>
        <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between text-white">
          <span className="rounded-lg bg-white/20 px-2.5 py-1 text-xs font-semibold backdrop-blur-xs">
            {pkg.parametersCount} Parameters Included
          </span>
          {discountPct > 0 && (
            <span className="rounded-lg bg-[#16A36A] px-2 py-0.5 text-xs font-bold text-white">
              Save {discountPct}%
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="font-display text-lg font-bold text-[#0A2540]">{pkg.name}</h3>
          <p className="mt-1 text-xs font-medium text-[#0E9AA7]">{pkg.subtitle}</p>
          <p className="mt-2.5 text-xs leading-relaxed text-[#4B5F78]">{pkg.description}</p>

          <div className="mt-3.5 space-y-1.5 text-xs text-[#0A2540]/85">
            <div className="flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-[#0E9AA7]" />
              <span>{pkg.reportDeliveryLabel}</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#16A36A]" />
              <span>{pkg.idealFor}</span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold text-[#0A2540]">
                {formatCurrency(pkg.discountedPrice)}
              </span>
              <span className="text-xs text-slate-400 line-through">
                {formatCurrency(pkg.originalPrice)}
              </span>
            </div>
            <p className="text-[11px] text-[#4B5F78]">
              {pkg.fastingRequired ? 'Overnight fasting required' : 'No fasting needed'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleBookPackage}
            className="rounded-xl bg-[#0E9AA7] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#0B7A85]"
          >
            Select Package
          </button>
        </div>
      </div>
    </motion.div>
  );
};