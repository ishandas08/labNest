import React from 'react';
import { Mail, MapPin, Microscope, Phone, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { brandConfig } from '../../config/brand';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 bg-[#0A2540] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0E9AA7] text-white">
                <Microscope className="h-5 w-5" />
              </div>
              <div>
                <span className="block font-display text-lg font-extrabold text-white">
                  {brandConfig.name}
                </span>
                <span className="text-xs text-slate-300">Diagnostic Booking Platform</span>
              </div>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {brandConfig.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {brandConfig.certifications.map((cert) => (
                <span
                  key={cert}
                  className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-slate-200"
                >
                  <ShieldCheck className="h-3 w-3 text-[#16A36A]" />
                  {cert}
                </span>
              ))}
            </div>
          </div>

          {/* Patient Services */}
          <div>
            <h3 className="text-sm font-bold tracking-wider text-white uppercase">
              Diagnostic Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/tests" className="transition hover:text-white">
                  All Pathology Tests
                </Link>
              </li>
              <li>
                <Link to="/tests/comprehensive-full-body-checkup" className="transition hover:text-white">
                  Full Body Health Checkup
                </Link>
              </li>
              <li>
                <Link to="/collectors" className="transition hover:text-white">
                  Home Sample Collectors
                </Link>
              </li>
              <li>
                <Link to="/centres" className="transition hover:text-white">
                  Nearby Diagnostic Centres
                </Link>
              </li>
              <li>
                <Link to="/bookings" className="transition hover:text-white">
                  Track Bookings & Reports
                </Link>
              </li>
            </ul>
          </div>

          {/* Patient Account */}
          <div>
            <h3 className="text-sm font-bold tracking-wider text-white uppercase">
              Patient Portal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/login" className="transition hover:text-white">
                  Mobile OTP Login / Sign Up
                </Link>
              </li>
              <li>
                <Link to="/profile" className="transition hover:text-white">
                  Saved Addresses & Profile
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="transition hover:text-white">
                  Booking Checkout
                </Link>
              </li>
              <li>
                <Link to="/tests?fasting=fasting" className="transition hover:text-white">
                  Fasting Blood Profiles
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold tracking-wider text-white uppercase">
              Contact & Support
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
                <span>{brandConfig.supportPhone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
                <span>{brandConfig.supportEmail}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]" />
                <span>{brandConfig.headquarters}</span>
              </li>
            </ul>
            <p className="mt-3 text-xs text-slate-400">{brandConfig.workingHours}</p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            © {CURRENT_YEAR} {brandConfig.name}. Configurable Healthcare Booking
            Frontend.
          </p>
          <p>
            Demo mode active — illustrative prices & schedules shown until live diagnostic partner APIs
            are connected.
          </p>
        </div>
      </div>
    </footer>
  );
};
