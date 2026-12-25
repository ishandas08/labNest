import React from 'react';

export const SkeletonCard: React.FC<{ lines?: number }> = ({ lines = 3 }) => {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="h-4 w-24 rounded-full bg-slate-200" />
      <div className="mt-3 h-5 w-3/4 rounded-md bg-slate-200" />
      <div className="mt-3 space-y-2">
        {Array.from({ length: lines }).map((_, idx) => (
          <div key={idx} className="h-3.5 w-full rounded bg-slate-100" />
        ))}
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div className="h-6 w-20 rounded bg-slate-200" />
        <div className="h-9 w-28 rounded-xl bg-slate-200" />
      </div>
    </div>
  );
};
