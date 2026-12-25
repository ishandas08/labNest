import React, { useEffect, useState } from 'react';
import {
  CalendarCheck,
  ChevronDown,
  MapPin,
  Menu,
  Microscope,
  Moon,
  Sun,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { brandConfig } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import { SearchBar } from '../SearchBar/SearchBar';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/tests', label: 'Lab Tests' },
  { to: '/collectors', label: 'Home Collectors' },
  { to: '/centres', label: 'Diagnostic Centres' },
  { to: '/bookings', label: 'My Bookings' },
];

export const Header: React.FC = () => {
  const {
    customer,
    location,
    selectedTests,
    pricingQuote,
    openLocationModal,
    openAuthModal,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('pathology-theme') === 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    localStorage.setItem('pathology-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Top utility strip */}
      <div className="hidden border-b border-slate-100 bg-[#E6F6F7]/60 py-1.5 text-xs text-[#0A2540] md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="font-medium text-[#0E9AA7]">
              NABL Accredited Partner Network • Express Digital Reports
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-[#4B5F78]">Helpline: {brandConfig.supportPhone}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0E9AA7] shadow-2xs">
              Dynamic Provider Pricing Active
            </span>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3 lg:h-[70px]">
          {/* Configurable Brand Logo + Location Selector */}
          <div className="flex items-center gap-3 lg:gap-5">
            <Link to="/" className="flex shrink-0 items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0E9AA7] text-white shadow-sm">
                <Microscope className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <span className="block font-display text-base font-extrabold tracking-tight text-[#0A2540] sm:text-lg">
                  {brandConfig.name}
                </span>
                <span className="hidden text-[11px] font-medium text-[#4B5F78] sm:block">
                  Diagnostics & Lab Care
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={openLocationModal}
              className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-left transition hover:border-[#0E9AA7]/40 hover:bg-[#E6F6F7]/50 sm:flex"
            >
              <MapPin className="h-4 w-4 shrink-0 text-[#0E9AA7]" />
              <div className="max-w-[140px]">
                <p className="truncate text-[10px] font-medium text-[#4B5F78] uppercase">
                  Sample Location
                </p>
                <p className="truncate text-xs font-bold text-[#0A2540]">
                  {location.area}, {location.city}
                </p>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-[#4B5F78]" />
            </button>
          </div>

          {/* Desktop Search */}
          <div className="hidden max-w-md flex-1 xl:block">
            <SearchBar variant="header" />
          </div>

          {/* Desktop Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/bookings"
              className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-[#0A2540] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E6F6F7] hover:text-[#0E9AA7] hover:shadow-sm md:inline-flex"
            >
              <CalendarCheck className="h-4 w-4 text-[#0E9AA7]" />
              <span>My Bookings</span>
            </Link>

            {customer ? (
              <Link
                to="/profile"
                className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-[#0A2540] transition hover:border-[#0E9AA7] sm:inline-flex"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E6F6F7] text-xs font-bold text-[#0E9AA7]">
                  {customer.name.charAt(0).toUpperCase()}
                </div>
                <span className="max-w-[95px] truncate">{customer.name.split(' ')[0]}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                className="hidden items-center gap-1.5 rounded-xl border border-[#0E9AA7]/25 bg-[#E6F6F7]/60 px-3.5 py-2 text-sm font-semibold text-[#0E9AA7] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E6F6F7] hover:shadow-sm sm:inline-flex"
              >
                <User className="h-4 w-4" />
                <span>Login / Sign Up</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsDarkMode((current) => !current)}
              className="theme-toggle inline-flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E9AA7] focus-visible:ring-offset-2"
              aria-label={isDarkMode ? 'Switch to day mode' : 'Switch to night mode'}
              title={isDarkMode ? 'Switch to day mode' : 'Switch to night mode'}
              aria-pressed={isDarkMode}
            >
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <button
              type="button"
              onClick={() => navigate(selectedTests.length > 0 ? '/checkout' : '/tests')}
              className="relative inline-flex items-center gap-2 rounded-xl bg-[#0E9AA7] px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B7A85]"
              aria-label="Open selected tests cart"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">
                {selectedTests.length > 0
                  ? `${selectedTests.length} Test${selectedTests.length > 1 ? 's' : ''} • ${formatCurrency(
                      pricingQuote.finalPayable
                    )}`
                  : 'Book Test'}
              </span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-xs font-bold text-[#0E9AA7] sm:hidden">
                {selectedTests.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-[#0A2540] lg:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Sub-Nav */}
        <nav className="hidden items-center justify-between border-t border-slate-100 py-2.5 lg:flex">
          <div className="flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all duration-200 after:absolute after:inset-x-3.5 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-current after:transition-transform after:duration-300 hover:-translate-y-0.5 hover:bg-[#E6F6F7] hover:text-[#0E9AA7] hover:shadow-sm hover:after:scale-x-100 ${
                    isActive
                      ? 'bg-[#E6F6F7] text-[#0E9AA7] after:scale-x-100'
                      : 'text-[#4B5F78] after:scale-x-0'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-3 xl:hidden">
            <div className="w-72">
              <SearchBar variant="header" />
            </div>
          </div>

          <div className="hidden items-center gap-2 text-xs text-[#4B5F78] xl:flex">
            <span>PIN:</span>
            <button
              type="button"
              onClick={openLocationModal}
              className="font-semibold text-[#0E9AA7] hover:underline"
            >
              {location.pinCode} (Change)
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 shadow-lg lg:hidden">
          <div className="mb-3">
            <SearchBar variant="header" />
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              openLocationModal();
            }}
            className="mb-3 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left"
          >
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#0E9AA7]" />
              <div>
                <p className="text-[11px] text-[#4B5F78]">Selected Location</p>
                <p className="text-xs font-bold text-[#0A2540]">
                  {location.area}, {location.city} - {location.pinCode}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#0E9AA7]">Change</span>
          </button>

          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                    isActive ? 'bg-[#E6F6F7] text-[#0E9AA7]' : 'text-[#0A2540] hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to={customer ? '/profile' : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#0E9AA7] hover:bg-[#E6F6F7]"
            >
              {customer ? `Profile (${customer.name})` : 'Login / Sign Up with OTP'}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};