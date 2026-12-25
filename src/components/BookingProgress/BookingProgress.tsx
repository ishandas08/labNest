import React from 'react';
import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface BookingProgressProps {
  currentStep: 1 | 2 | 3 | 4;
}

const STEPS = [
  { step: 1, label: 'Select Tests', path: '/tests' },
  { step: 2, label: 'Customer & Location', path: '/login' },
  { step: 3, label: 'Collector / Centre', path: '/collectors' },
  { step: 4, label: 'Checkout & Confirm', path: '/checkout' },
] as const;

export const BookingProgress: React.FC<BookingProgressProps> = ({ currentStep }) => {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {STEPS.map((item, idx) => {
          const isCompleted = item.step < currentStep;
          const isCurrent = item.step === currentStep;
          return (
            <React.Fragment key={item.step}>
              <Link
                to={item.path}
                className={`flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-semibold transition-colors sm:text-sm ${
                  isCurrent
                    ? 'bg-[#E6F6F7] text-[#0E9AA7]'
                    : isCompleted
                      ? 'text-[#16A36A] hover:bg-slate-50'
                      : 'text-[#4B5F78] hover:bg-slate-50'
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                    isCurrent
                      ? 'bg-[#0E9AA7] text-white'
                      : isCompleted
                        ? 'bg-[#16A36A] text-white'
                        : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" /> : item.step}
                </span>
                <span>{item.label}</span>
              </Link>
              {idx < STEPS.length - 1 && (
                <div
                  className={`hidden h-0.5 flex-1 rounded sm:block ${
                    isCompleted ? 'bg-[#16A36A]/50' : 'bg-slate-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
