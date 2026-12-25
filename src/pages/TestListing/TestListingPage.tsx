import React, { useEffect, useState } from 'react';
import { Filter, FlaskConical, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BookingProgress } from '../../components/BookingProgress/BookingProgress';
import { BookingSummary } from '../../components/BookingSummary/BookingSummary';
import { SearchBar } from '../../components/SearchBar/SearchBar';
import { SkeletonCard } from '../../components/Skeleton/SkeletonCard';
import { TestCard } from '../../components/TestCard/TestCard';
import { TEST_CATEGORIES } from '../../data/demoTests';
import { testService, type TestQueryFilters } from '../../services/testService';
import type { PathologyTest } from '../../types';

export const TestListingPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const paramQuery = searchParams.get('q') || '';
  const [prevParamQuery, setPrevParamQuery] = useState(paramQuery);
  const [search, setSearch] = useState(paramQuery);
  const [category, setCategory] = useState(searchParams.get('category') || 'All Categories');
  const [maxPrice, setMaxPrice] = useState<number>(2500);
  const [collectionMode, setCollectionMode] = useState<'all' | 'home' | 'centre'>('all');
  const [fastingFilter, setFastingFilter] = useState<'all' | 'fasting' | 'non-fasting'>(
    (searchParams.get('fasting') as 'all' | 'fasting' | 'non-fasting') || 'all'
  );
  const [sortBy, setSortBy] = useState<TestQueryFilters['sortBy']>('popularity');

  if (paramQuery !== prevParamQuery) {
    setPrevParamQuery(paramQuery);
    setSearch(paramQuery);
  }

  const requestKey = `${search}|${category}|${maxPrice}|${collectionMode}|${fastingFilter}|${sortBy}`;
  const [resultState, setResultState] = useState<{ key: string; items: PathologyTest[] }>({
    key: '',
    items: [],
  });
  const tests = resultState.items;
  const loading = resultState.key !== requestKey;

  useEffect(() => {
    let active = true;
    testService
      .getTests({
        search,
        category,
        maxPrice,
        collectionMode,
        fastingFilter,
        sortBy,
      })
      .then((res) => {
        if (active) {
          setResultState({ key: requestKey, items: res });
        }
      });
    return () => {
      active = false;
    };
  }, [search, category, maxPrice, collectionMode, fastingFilter, sortBy, requestKey]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All Categories');
    setMaxPrice(2500);
    setCollectionMode('all');
    setFastingFilter('all');
    setSortBy('popularity');
    setSearchParams({});
  };

  return (
    <div className="bg-slate-50/70 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BookingProgress currentStep={1} />

        {/* Page Header + Search */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#0E9AA7] uppercase">
                <FlaskConical className="h-3.5 w-3.5" /> Pathology Catalogue
              </span>
              <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0A2540]">
                Search & Select Diagnostic Tests
              </h1>
              <p className="mt-1 text-sm text-[#4B5F78]">
                Add one or more lab tests to compare home collector and diagnostic centre prices.
              </p>
            </div>
            <div className="w-full lg:max-w-md">
              <SearchBar
                initialValue={search}
                onSearchSubmit={(q) => {
                  setSearch(q);
                  setSearchParams(q ? { q } : {});
                }}
              />
            </div>
          </div>

          {/* Category Pills */}
          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {TEST_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-[#0E9AA7] text-white shadow-xs'
                    : 'bg-[#E6F6F7]/70 text-[#0E9AA7] hover:bg-[#E6F6F7]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Main Tests Column */}
          <div className="lg:col-span-8">
            {/* Filters Bar */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1 font-bold text-[#0A2540]">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#0E9AA7]" />
                  Filters:
                </span>

                <select
                  value={collectionMode}
                  onChange={(e) => setCollectionMode(e.target.value as 'all' | 'home' | 'centre')}
                  aria-label="Filter by availability"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-[#0A2540] outline-none focus:border-[#0E9AA7]"
                >
                  <option value="all">All Availability</option>
                  <option value="home">Home Collection Available</option>
                  <option value="centre">Centre Visit Available</option>
                </select>

                <select
                  value={fastingFilter}
                  onChange={(e) =>
                    setFastingFilter(e.target.value as 'all' | 'fasting' | 'non-fasting')
                  }
                  aria-label="Filter by fasting"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-[#0A2540] outline-none focus:border-[#0E9AA7]"
                >
                  <option value="all">Fasting: Any</option>
                  <option value="non-fasting">No Fasting Required</option>
                  <option value="fasting">Fasting Required</option>
                </select>

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
                  <span className="font-semibold text-[#4B5F78]">Max ₹{maxPrice}</span>
                  <input
                    type="range"
                    min={350}
                    max={2500}
                    step={100}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-20 accent-[#0E9AA7]"
                    aria-label="Maximum test price"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <Filter className="h-3.5 w-3.5 text-[#4B5F78]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as TestQueryFilters['sortBy'])}
                  aria-label="Sort tests"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-semibold text-[#0A2540] outline-none focus:border-[#0E9AA7]"
                >
                  <option value="popularity">Sort: Most Popular</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="fastest_report">Fastest Report Delivery</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {[1, 2, 3, 4].map((n) => (
                  <SkeletonCard key={n} />
                ))}
              </div>
            ) : tests.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
                <FlaskConical className="mx-auto h-10 w-10 text-[#0E9AA7]/50" />
                <h3 className="mt-3 font-display text-lg font-bold text-[#0A2540]">
                  No Matching Tests Found
                </h3>
                <p className="mt-1 text-sm text-[#4B5F78]">
                  Try adjusting your search keywords, category, or maximum price filter.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0E9AA7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B7A85]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {tests.map((test) => (
                  <TestCard key={test.id} test={test} />
                ))}
              </div>
            )}
          </div>

          {/* Sticky Booking Summary Sidebar */}
          <div className="lg:col-span-4">
            <div className="sticky top-24">
              <BookingSummary
                ctaLabel="Choose Collection Method"
                onCtaClick={() => navigate('/collectors')}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
