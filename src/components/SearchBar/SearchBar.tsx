import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, FlaskConical, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DEMO_TESTS } from '../../data/demoTests';
import { formatCurrency } from '../../utils/formatters';

interface SearchBarProps {
  placeholder?: string;
  initialValue?: string;
  onSearchSubmit?: (query: string) => void;
  variant?: 'header' | 'hero';
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = 'Search pathology tests (e.g., CBC, Thyroid, Lipid, Vitamin D)...',
  initialValue = '',
  onSearchSubmit,
  variant = 'header',
}) => {
  const [query, setQuery] = useState(initialValue);
  const [prevInitial, setPrevInitial] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  if (initialValue !== prevInitial) {
    setPrevInitial(initialValue);
    setQuery(initialValue);
  }

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const suggestions = query.trim()
    ? DEMO_TESTS.filter((test) => {
        const q = query.trim().toLowerCase();
        return (
          test.name.toLowerCase().includes(q) ||
          test.shortName.toLowerCase().includes(q) ||
          test.category.toLowerCase().includes(q) ||
          test.tags.some((t) => t.toLowerCase().includes(q))
        );
      }).slice(0, 6)
    : DEMO_TESTS.filter((t) => t.isPopular).slice(0, 5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    if (onSearchSubmit) {
      onSearchSubmit(query.trim());
    } else {
      navigate(query.trim() ? `/tests?q=${encodeURIComponent(query.trim())}` : '/tests');
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search
          className={`pointer-events-none absolute left-3.5 text-slate-400 ${
            variant === 'hero' ? 'h-5 w-5' : 'h-4 w-4'
          }`}
        />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          aria-label="Search pathology tests"
          className={`w-full rounded-xl border border-slate-200 bg-white pr-20 text-[#0A2540] placeholder-slate-400 outline-none transition focus:border-[#0E9AA7] focus:ring-2 focus:ring-[#0E9AA7]/15 ${
            variant === 'hero' ? 'py-3.5 pl-11 text-sm sm:text-base shadow-xs' : 'py-2 pl-10 text-sm'
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              if (onSearchSubmit) onSearchSubmit('');
            }}
            className="absolute right-14 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className={`absolute right-1.5 rounded-lg bg-[#0E9AA7] font-semibold text-white transition hover:bg-[#0B7A85] ${
            variant === 'hero' ? 'px-4 py-2 text-sm' : 'px-3 py-1 text-xs'
          }`}
        >
          Search
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <div className="absolute top-full right-0 left-0 z-40 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2 text-[11px] font-semibold tracking-wide text-[#4B5F78] uppercase">
            {query.trim() ? 'Matching Pathology Tests' : 'Popular Diagnostic Tests'}
          </div>
          <ul className="divide-y divide-slate-100">
            {suggestions.map((test) => (
              <li key={test.id}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate(`/tests/${test.slug}`);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-[#E6F6F7]/60"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F6F7] text-[#0E9AA7]">
                      <FlaskConical className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0A2540]">{test.name}</p>
                      <p className="truncate text-xs text-[#4B5F78]">
                        {test.category} • {test.parametersCount} parameters • {test.reportDeliveryLabel}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="text-sm font-bold text-[#0E9AA7]">
                      {formatCurrency(test.baseDiscountedPrice)}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
