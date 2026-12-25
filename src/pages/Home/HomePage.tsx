import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck2,
  Home,
  ShieldCheck,
  Sparkles,
  ThermometerSnowflake,
  UserCheck,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { CentreCard } from '../../components/CentreCard/CentreCard';
import { CollectorCard } from '../../components/CollectorCard/CollectorCard';
import { PackageCard } from '../../components/PackageCard/PackageCard';
import { ReviewCard } from '../../components/Rating/Rating';
import { TestCard } from '../../components/TestCard/TestCard';
import { brandConfig } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import { DEMO_REVIEWS } from '../../data/demoReviews';
import { DEMO_PACKAGES, DEMO_TESTS } from '../../data/demoTests';
import { bookingService } from '../../services/bookingService';
import { centreService } from '../../services/centreService';
import { collectorService } from '../../services/collectorService';
import type { DiagnosticCentre, ReviewItem, SampleCollector } from '../../types';

const FAQ_ITEMS = [
  {
    q: 'How does dynamic pricing work across home collectors and diagnostic centres?',
    a: 'Every home sample collector and partner diagnostic centre sets independent test tariffs and home collection charges. For instance, a Complete Blood Count (CBC) may cost ₹450–₹480 with a doorstep phlebotomist or ₹300–₹350 at a nearby diagnostic centre. You always see the exact itemized price before confirming.',
  },
  {
    q: 'Are the diagnostic labs NABL accredited and verified?',
    a: 'Yes. Every partner laboratory in our network adheres to strict NABL / CAP quality standards, automated barcoded sample tracking, and MD Pathologist sign-off on reports.',
  },
  {
    q: 'How soon will I receive my pathology test reports?',
    a: 'Routine blood tests such as CBC, Diabetes Profile, and Lipid Profile are typically delivered digitally within 12 to 16 hours. Comprehensive packages and Vitamin assays are delivered within 24 hours.',
  },
  {
    q: 'Can I reschedule or cancel my sample collection appointment?',
    a: 'Yes. Visit the My Bookings dashboard anytime before sample collection to pick a new date/time slot or cancel your booking.',
  },
];

export const HomePage: React.FC = () => {
  const {
    location,
    selectedCollector,
    selectedCentre,
    selectCollector,
    selectCentre,
  } = useApp();

  const navigate = useNavigate();
  const [collectors, setCollectors] = useState<SampleCollector[]>([]);
  const [centres, setCentres] = useState<DiagnosticCentre[]>([]);
  const [platformReviews, setPlatformReviews] = useState<ReviewItem[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const popularTests = DEMO_TESTS.filter((t) => t.isPopular).slice(0, 8);

  useEffect(() => {
    let active = true;
    collectorService
      .getAvailableCollectors({ location, selectedTests: [DEMO_TESTS[0]], sortBy: 'highest_rated' })
      .then((res) => {
        if (active) setCollectors(res.slice(0, 2));
      });
    centreService
      .getAvailableCentres({ location, selectedTests: [DEMO_TESTS[0]], sortBy: 'nearest' })
      .then((res) => {
        if (active) setCentres(res.slice(0, 2));
      });
    bookingService.getPlatformReviews().then((res) => {
      if (active) setPlatformReviews(res);
    });
    return () => {
      active = false;
    };
  }, [location]);

  return (
    <div className="bg-white">
      {/* HERO SECTION: full-screen photo behind the page */}
      <section className="relative isolate flex min-h-[calc(100vh-10rem)] w-full overflow-hidden bg-white">
        <img
          src="/anatomy-hero.jpg"
          alt="This is the place where death delights to help the living. An anatomical hand reaching toward a gloved clinician's hand."
          className="absolute inset-0 -z-10 h-full w-full object-cover object-[center_30%]"
          style={{ filter: 'brightness(1.03) contrast(1.04) saturate(1.12)' }}
        />
        <div className="hero-backdrop absolute inset-0 -z-10" />

        <div className="mx-auto flex w-full max-w-7xl items-center px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1769D2]/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1769D2] shadow-sm">
              <ShieldCheck className="h-4 w-4 text-[#16A36A]" />
              <span>NABL Accredited Labs • Transparent Provider Pricing</span>
            </div>

            <h1 className="mt-5 font-display text-4xl leading-tight font-extrabold tracking-tight text-[#0A2540] sm:text-5xl lg:text-[58px]">
              Book Your Lab Tests Online, <span className="text-[#1769D2]">Anytime.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4B5F78] sm:text-lg">
              Trusted diagnostic services at your doorstep or nearby diagnostic centres. Compare
              verified phlebotomists and accredited labs with real-time dynamic pricing.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-xl backdrop-blur sm:p-4">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-medium text-[#4B5F78]">Popular:</span>
                {['CBC', 'Thyroid', 'Lipid', 'Vitamin D', 'Full Body'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => navigate(`/tests?q=${encodeURIComponent(term)}`)}
                    className="hero-chip rounded-full bg-[#EAF3FF] px-2.5 py-1 text-[11px] font-semibold text-[#1769D2] transition hover:-translate-y-0.5 hover:bg-[#1769D2] hover:text-white"
                  >
                    {term}
                  </button>
                ))}
              </div>
              <Link
                to="/tests"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1769D2] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1256AE] hover:shadow-md"
              >
                Explore Tests
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { icon: Home, label: '60-Min Home Pickup', sub: 'Verified Collectors' },
                { icon: Building2, label: 'Nearby Centres', sub: 'Walk-in Discounts' },
                { icon: Clock, label: '12–24 Hr Reports', sub: 'MD Signed PDF' },
                { icon: ThermometerSnowflake, label: 'Cold-Chain Safe', sub: 'Barcoded Vials' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200/70 bg-white/90 p-2.5 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-[#1769D2]/40 hover:shadow-md"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF3FF] text-[#1769D2]">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#0A2540]">{item.label}</p>
                    <p className="truncate text-[11px] text-[#4B5F78]">{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* POPULAR TESTS */}
      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold tracking-wider text-[#0E9AA7] uppercase">
                Frequently Booked Diagnostics
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0A2540] sm:text-3xl">
                Popular Pathology Tests
              </h2>
              <p className="mt-1 text-sm text-[#4B5F78]">
                Add one or multiple tests to compare live rates across home collectors and nearby
                diagnostic centres.
              </p>
            </div>
            <Link
              to="/tests"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E9AA7]/25 bg-[#E6F6F7]/60 px-4 py-2 text-sm font-semibold text-[#0E9AA7] transition hover:bg-[#E6F6F7]"
            >
              View All Tests
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popularTests.map((test) => (
              <TestCard key={test.id} test={test} />
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR HEALTH PACKAGES */}
      <section className="bg-slate-50/80 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-bold tracking-wider text-[#0E9AA7] uppercase">
                <Sparkles className="h-3.5 w-3.5" /> Preventive Screening Bundles
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0A2540] sm:text-3xl">
                Popular Health Checkup Packages
              </h2>
            </div>
            <Link to="/tests" className="text-sm font-semibold text-[#0E9AA7] hover:underline">
              Customize Your Own Panel →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {DEMO_PACKAGES.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE OUR PLATFORM */}
      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold tracking-wider text-[#0E9AA7] uppercase">
              Clinical Precision + Choice
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0A2540] sm:text-3xl">
              Why Choose {brandConfig.name}?
            </h2>
            <p className="mt-2 text-sm text-[#4B5F78]">
              Designed for transparent provider choice, verified hygiene, and effortless diagnostic
              booking.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Award,
                title: 'Provider-Specific Pricing',
                desc: 'Compare exact rates between individual home collectors and diagnostic centres before you book.',
              },
              {
                icon: UserCheck,
                title: 'Verified Phlebotomists',
                desc: 'Trained, background-checked sample collectors with genuine patient ratings and reviews.',
              },
              {
                icon: ShieldCheck,
                title: 'NABL & CAP Standards',
                desc: 'Strict cold-chain transport, sterile single-use kits, and automated barcoded sample tracking.',
              },
              {
                icon: FileCheck2,
                title: 'Smart Digital Reports',
                desc: 'Download MD-verified PDF lab reports and itemized invoices directly from My Bookings.',
              },
            ].map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition hover:border-[#0E9AA7]/30 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6F6F7] text-[#0E9AA7]">
                  <pillar.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-[#0A2540]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4B5F78]">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOME SAMPLE COLLECTION */}
      <section className="bg-[#E6F6F7]/45 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold tracking-wider text-[#0E9AA7] uppercase">
                Option A • Doorstep Convenience
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0A2540] sm:text-3xl">
                Top Home Sample Collectors in {location.city}
              </h2>
              <p className="mt-1 text-sm text-[#4B5F78]">
                Select your preferred phlebotomist based on ratings, experience, availability, and
                transparent home-visit pricing.
              </p>
            </div>
            <Link
              to="/collectors"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E9AA7] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#0B7A85]"
            >
              View All Collectors
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-7 space-y-4">
            {collectors.map((collector) => (
              <CollectorCard
                key={collector.id}
                collector={collector}
                reviews={DEMO_REVIEWS.filter(
                  (r) => r.targetType === 'collector' && r.targetId === collector.id
                )}
                isSelected={selectedCollector?.id === collector.id}
                onSelect={(col, date, slot) => {
                  selectCollector(col, date, slot);
                  navigate('/checkout');
                }}
                onViewProfile={() => navigate('/collectors')}
              />
            ))}
          </div>
        </div>
      </section>

      {/* NEARBY DIAGNOSTIC CENTRES */}
      <section className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold tracking-wider text-[#0E9AA7] uppercase">
                Option B • Walk-In Savings
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0A2540] sm:text-3xl">
                Nearby Diagnostic Centres in {location.city}
              </h2>
              <p className="mt-1 text-sm text-[#4B5F78]">
                Zero collection fee and discounted centre-visit pricing with pre-booked time slots.
              </p>
            </div>
            <Link
              to="/centres"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#0E9AA7]/25 bg-[#E6F6F7]/60 px-4 py-2.5 text-xs font-semibold text-[#0E9AA7] transition hover:bg-[#E6F6F7]"
            >
              Explore All Centres
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-7 space-y-4">
            {centres.map((centre) => (
              <CentreCard
                key={centre.id}
                centre={centre}
                isSelected={selectedCentre?.id === centre.id}
                onSelect={(c) => {
                  selectCentre(c);
                  navigate('/checkout');
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CUSTOMER REVIEWS */}
      <section className="bg-slate-50/80 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold tracking-wider text-[#16A36A] uppercase">
                Patient Stories
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0A2540] sm:text-3xl">
                Trusted by Patients Across India
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#16A36A]">
              <CheckCircle2 className="h-4 w-4" />
              4.9 / 5 Average Service Rating
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
            {platformReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold tracking-wider text-[#0E9AA7] uppercase">
              Helpful Answers
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-[#0A2540] sm:text-3xl">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-bold text-[#0A2540] sm:text-base">{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#0E9AA7] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-5 pt-3 pb-4 text-sm leading-relaxed text-[#4B5F78]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};