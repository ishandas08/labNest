import React, { useEffect, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  FlaskConical,
  Home,
  Mail,
  MapPin,
  MessageSquare,
  MessageSquareShare,
  ShieldCheck,
  Tag,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { BookingProgress } from '../../components/BookingProgress/BookingProgress';
import { PrescriptionUpload } from '../../components/PrescriptionUpload/PrescriptionUpload';
import { envConfig } from '../../config/env';
import { useApp } from '../../context/AppContext';
import { DEMO_CENTRES } from '../../data/demoCentres';
import { DEMO_COLLECTORS } from '../../data/demoCollectors';
import { authService } from '../../services/authService';
import { bookingService } from '../../services/bookingService';
import type { ReportDeliveryChannel } from '../../types';
import { formatCurrency, formatDateDisplay, getRelativeDayLabel } from '../../utils/formatters';
import { DEMO_COUPONS } from '../../utils/pricing';
import { isValidEmail, isValidIndianMobile, isValidPinCode, normalizeMobile } from '../../utils/validation';

export const BookingCheckoutPage: React.FC = () => {
  const {
    customer,
    loginCustomer,
    location,
    setLocation,
    openLocationModal,
    selectedTests,
    removeTest,
    collectionMethod,
    setCollectionMethod,
    selectedCollector,
    selectedCentre,
    processingLab,
    selectCollector,
    selectCentre,
    selectProcessingLab,
    customerMessage,
    setCustomerMessage,
    prescription,
    setPrescription,
    reportDelivery,
    setReportDelivery,
    appointmentDate,
    appointmentSlot,
    setAppointment,
    couponCode,
    applyCoupon,
    clearCoupon,
    pricingQuote,
    clearCart,
    showToast,
  } = useApp();

  const navigate = useNavigate();

  const [patientName, setPatientName] = useState(customer?.name || '');
  const [patientMobile, setPatientMobile] = useState(customer?.mobile || '');
  const [fullAddress, setFullAddress] = useState(location.fullAddress || '');
  const [prevCustomerId, setPrevCustomerId] = useState(customer?.id || '');
  const [prevLocationAddr, setPrevLocationAddr] = useState(location.fullAddress || '');
  const [whatsappNumber, setWhatsappNumber] = useState(
    reportDelivery.whatsappNumber || customer?.mobile || ''
  );
  const [reportEmail, setReportEmail] = useState(
    reportDelivery.emailId || customer?.email || ''
  );
  const [deliveryChannel, setDeliveryChannel] = useState<ReportDeliveryChannel>(
    reportDelivery.channel || 'both'
  );
  const [couponInput, setCouponInput] = useState(couponCode || '');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Inline quick OTP verification if user hasn't signed in yet
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  if ((customer?.id || '') !== prevCustomerId) {
    setPrevCustomerId(customer?.id || '');
    if (customer) {
      if (!patientName) setPatientName(customer.name);
      if (!patientMobile) setPatientMobile(customer.mobile);
      if (!whatsappNumber) setWhatsappNumber(customer.mobile);
      if (!reportEmail && customer.email) setReportEmail(customer.email);
    }
  }

  if ((location.fullAddress || '') !== prevLocationAddr) {
    setPrevLocationAddr(location.fullAddress || '');
    setFullAddress(location.fullAddress || '');
  }

  const localCollectors = DEMO_COLLECTORS.filter((c) =>
    c.serviceableCities.some((city) => city.toLowerCase() === location.city.toLowerCase())
  );
  const availableCollectors = localCollectors.length > 0 ? localCollectors : DEMO_COLLECTORS;

  const localCentres = DEMO_CENTRES.filter(
    (c) => c.city.toLowerCase() === location.city.toLowerCase()
  );
  const availableCentres = localCentres.length > 0 ? localCentres : DEMO_CENTRES;

  const activeCollector = selectedCollector || availableCollectors[0];
  const activeCentre = selectedCentre || availableCentres[0];
  const activeProcessingLab = processingLab || availableCentres[0];
  const activeProvider = collectionMethod === 'home' ? selectedCollector : selectedCentre;

  // Ensure a provider (and processing lab for home collection) is selected for accurate live pricing
  useEffect(() => {
    if (selectedTests.length > 0) {
      if (collectionMethod === 'home' && !selectedCollector && availableCollectors[0]) {
        selectCollector(availableCollectors[0]);
      } else if (collectionMethod === 'centre' && !selectedCentre && availableCentres[0]) {
        selectCentre(availableCentres[0]);
      }
      if (collectionMethod === 'home' && !processingLab && availableCentres[0]) {
        selectProcessingLab(availableCentres[0]);
      }
    }
  }, [
    collectionMethod,
    selectedCollector,
    selectedCentre,
    processingLab,
    selectedTests.length,
    availableCollectors,
    availableCentres,
    selectCollector,
    selectCentre,
    selectProcessingLab,
  ]);

  const handleApplyCoupon = (codeToApply?: string) => {
    const target = codeToApply ?? couponInput;
    const res = applyCoupon(target);
    setCouponFeedback({ ok: res.ok, msg: res.message });
    if (res.ok) setCouponInput(target.toUpperCase());
  };

  const handleSendInlineOtp = async () => {
    setFormError('');
    if (!isValidIndianMobile(patientMobile)) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setOtpLoading(true);
    try {
      await authService.sendOtp(patientMobile);
      setOtpSent(true);
      showToast('info', 'Demo OTP Sent', `Enter ${envConfig.demoOtpCode} to verify your mobile.`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to send OTP.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyInlineOtp = async () => {
    setFormError('');
    setOtpLoading(true);
    try {
      const profile = await authService.verifyOtpAndRegister({
        mobile: patientMobile,
        otp: otpCode,
        name: patientName || 'Patient User',
        location: { ...location, fullAddress },
      });
      loginCustomer(profile);
      setOtpSent(false);
      setOtpCode('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (selectedTests.length === 0) {
      setFormError('Please select at least one pathology test.');
      return;
    }
    if (!patientName.trim()) {
      setFormError('Please enter the patient full name.');
      return;
    }
    if (!isValidIndianMobile(patientMobile)) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!customer?.isVerified) {
      setFormError('Please complete mobile OTP verification (Demo OTP: 123456) before confirming.');
      return;
    }
    if (!isValidPinCode(location.pinCode)) {
      setFormError('Please select a valid 6-digit service PIN code.');
      return;
    }
    if (collectionMethod === 'home' && !fullAddress.trim()) {
      setFormError('Please enter your complete street/flat address for home sample collection.');
      return;
    }
    const effectiveWhatsapp = (whatsappNumber || patientMobile).trim();
    if ((deliveryChannel === 'whatsapp' || deliveryChannel === 'both') && !isValidIndianMobile(effectiveWhatsapp)) {
      setFormError('Please enter a valid 10-digit WhatsApp number for Report PDF delivery.');
      return;
    }
    if ((deliveryChannel === 'email' || deliveryChannel === 'both') && (!reportEmail.trim() || !isValidEmail(reportEmail))) {
      setFormError('Please enter a valid Email ID for Report PDF delivery.');
      return;
    }

    setSubmitting(true);
    try {
      const updatedLoc = { ...location, fullAddress: fullAddress.trim() };
      if (fullAddress.trim() !== (location.fullAddress || '')) {
        setLocation(updatedLoc);
      }

      const finalDelivery = {
        channel: deliveryChannel,
        whatsappNumber: effectiveWhatsapp,
        emailId: reportEmail.trim(),
      };
      setReportDelivery(finalDelivery);

      const record = await bookingService.createBooking({
        patientName: patientName.trim(),
        patientMobile: patientMobile.trim(),
        location: updatedLoc,
        tests: selectedTests,
        collectionMethod,
        collector: collectionMethod === 'home' ? activeCollector : null,
        centre: collectionMethod === 'centre' ? activeCentre : null,
        processingLab: collectionMethod === 'home' ? activeProcessingLab : activeCentre,
        customerMessage: customerMessage.trim(),
        prescription,
        reportDelivery: finalDelivery,
        appointmentDate,
        appointmentSlot,
        couponCode: pricingQuote.couponCode,
      });

      clearCart();
      showToast('success', 'Booking Confirmed!', `Booking ID: ${record.bookingCode}`);
      navigate(`/confirmation/${record.id}`, { state: { booking: record } });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to confirm booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (selectedTests.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-extrabold text-[#0A2540]">
          Your Booking Cart is Empty
        </h1>
        <p className="mt-2 text-sm text-[#4B5F78]">
          Add pathology tests or health packages to compare provider prices and book an appointment.
        </p>
        <Link
          to="/tests"
          className="mt-6 inline-block rounded-xl bg-[#0E9AA7] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#0B7A85]"
        >
          Explore Pathology Tests
        </Link>
      </div>
    );
  }

  const slotSource =
    collectionMethod === 'home' ? activeCollector.availableSlots : activeCentre.availableSlots;
  const dateSource =
    collectionMethod === 'home' ? activeCollector.availableDates : activeCentre.availableDates;

  return (
    <div className="bg-slate-50/70 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BookingProgress currentStep={4} />

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#0A2540]">
              Review & Confirm Your Booking
            </h1>
            <p className="text-sm text-[#4B5F78]">
              Switching collection method, collector, or diagnostic centre updates prices
              instantly.
            </p>
          </div>
          <Link
            to="/tests"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0E9AA7] hover:bg-slate-50"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit Selected Tests
          </Link>
        </div>

        <form onSubmit={handleConfirmBooking} className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Form Sections */}
          <div className="space-y-5 lg:col-span-8">
            {/* 1. Customer & OTP Verification */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
                <h2 className="font-display text-base font-bold text-[#0A2540]">
                  1. Patient Information & Verification
                </h2>
                {customer?.isVerified ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#16A36A]/10 px-3 py-1 text-xs font-semibold text-[#16A36A]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Mobile Verified
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                    OTP Verification Required
                  </span>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0A2540]">
                    Patient Full Name *
                  </label>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Enter patient name"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0A2540]">
                    Mobile Number *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      value={patientMobile}
                      onChange={(e) => setPatientMobile(normalizeMobile(e.target.value))}
                      placeholder="10-digit mobile"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                      required
                    />
                    {!customer?.isVerified && !otpSent && (
                      <button
                        type="button"
                        onClick={handleSendInlineOtp}
                        disabled={otpLoading}
                        className="shrink-0 rounded-xl bg-[#0E9AA7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B7A85]"
                      >
                        {otpLoading ? 'Sending...' : 'Send OTP'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {!customer?.isVerified && otpSent && (
                <div className="mt-4 rounded-xl border border-[#0E9AA7]/25 bg-[#E6F6F7]/60 p-4">
                  <p className="text-xs font-semibold text-[#0A2540]">
                    Enter Demo OTP (<span className="font-mono text-[#0E9AA7]">{envConfig.demoOtpCode}</span>)
                    sent to +91 {patientMobile}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="w-40 rounded-xl border border-slate-200 bg-white px-3 py-2 text-center font-mono text-sm tracking-widest outline-none focus:border-[#0E9AA7]"
                    />
                    <button
                      type="button"
                      onClick={handleVerifyInlineOtp}
                      disabled={otpLoading}
                      className="rounded-xl bg-[#16A36A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B7A85]"
                    >
                      {otpLoading ? 'Verifying...' : 'Verify OTP'}
                    </button>
                  </div>
                </div>
              )}

              {/* Location & Address */}
              <div className="mt-4 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <MapPin className="h-4 w-4 text-[#0E9AA7]" />
                    <span className="font-semibold text-[#0A2540]">
                      {location.area}, {location.city} — PIN {location.pinCode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={openLocationModal}
                    className="text-xs font-semibold text-[#0E9AA7] hover:underline"
                  >
                    Change City / Area / PIN
                  </button>
                </div>

                {collectionMethod === 'home' && (
                  <div className="mt-3">
                    <label className="mb-1 block text-xs font-semibold text-[#0A2540]">
                      Full Doorstep Collection Address *
                    </label>
                    <textarea
                      rows={2}
                      value={fullAddress}
                      onChange={(e) => setFullAddress(e.target.value)}
                      placeholder="House / Flat No., Building, Street, Cross, Landmark..."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                      required={collectionMethod === 'home'}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* 2. Collection Method & Dynamic Provider Switcher */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-base font-bold text-[#0A2540]">
                2. Collection Method & Provider Selection
              </h2>
              <p className="mt-0.5 text-xs text-[#4B5F78]">
                Compare and switch between home collectors and diagnostic centres — pricing updates
                automatically.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setCollectionMethod('home')}
                  className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                    collectionMethod === 'home'
                      ? 'border-[#0E9AA7] bg-[#E6F6F7]/60 ring-2 ring-[#0E9AA7]/15'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Home className="mt-0.5 h-5 w-5 shrink-0 text-[#0E9AA7]" />
                  <div>
                    <p className="text-sm font-bold text-[#0A2540]">Home Sample Collection</p>
                    <p className="mt-0.5 text-xs text-[#4B5F78]">
                      Phlebotomist visits your doorstep at your chosen slot
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setCollectionMethod('centre')}
                  className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                    collectionMethod === 'centre'
                      ? 'border-[#0E9AA7] bg-[#E6F6F7]/60 ring-2 ring-[#0E9AA7]/15'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A36A]" />
                  <div>
                    <p className="text-sm font-bold text-[#0A2540]">Visit Diagnostic Centre</p>
                    <p className="mt-0.5 text-xs text-[#4B5F78]">
                      Zero home collection fee & lower walk-in test tariffs
                    </p>
                  </div>
                </button>
              </div>

              {/* Provider Selector */}
              <div className="mt-4">
                <label className="mb-2 block text-xs font-bold text-[#0A2540] uppercase">
                  {collectionMethod === 'home'
                    ? 'Select Home Sample Collector'
                    : 'Select Nearby Diagnostic Centre'}
                </label>

                {collectionMethod === 'home' ? (
                  <>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {availableCollectors.map((col) => {
                        const isSel = activeCollector.id === col.id;
                        const cbcPrice = col.testPricing['test-cbc'] ?? 450;
                        return (
                          <button
                            key={col.id}
                            type="button"
                            onClick={() => selectCollector(col)}
                            className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                              isSel
                                ? 'border-[#0E9AA7] bg-[#E6F6F7]/70'
                                : 'border-slate-200 hover:border-[#0E9AA7]/40'
                            }`}
                          >
                            <div>
                              <p className="text-sm font-bold text-[#0A2540]">{col.name}</p>
                              <p className="text-[11px] text-[#4B5F78]">
                                {col.rating}★ • {col.experienceYears} yrs • +{formatCurrency(col.collectionCharge)} fee
                              </p>
                            </div>
                            <span className="text-xs font-bold text-[#0E9AA7]">
                              {selectedTests.some((t) => t.id === 'test-cbc')
                                ? `CBC ${formatCurrency(cbcPrice)}`
                                : 'Select'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Choose Laboratory / Diagnostic Centre after choosing Collector */}
                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <label className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#0A2540] uppercase">
                        <FlaskConical className="h-3.5 w-3.5 text-[#16A36A]" />
                        Choose Laboratory / Diagnostic Centre (Sample Testing)
                      </label>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {availableCentres.map((lab) => {
                          const isLabSel = activeProcessingLab.id === lab.id;
                          return (
                            <button
                              key={lab.id}
                              type="button"
                              onClick={() => selectProcessingLab(lab)}
                              className={`flex items-center justify-between rounded-xl border bg-white p-2.5 text-left transition ${
                                isLabSel
                                  ? 'border-[#16A36A] bg-[#16A36A]/5 ring-1 ring-[#16A36A]/30'
                                  : 'border-slate-200 hover:border-[#0E9AA7]/40'
                              }`}
                            >
                              <div className="min-w-0 pr-2">
                                <p className="truncate text-xs font-bold text-[#0A2540]">{lab.name}</p>
                                <p className="truncate text-[11px] text-[#4B5F78]">
                                  {lab.accreditation[0]} • {lab.area}
                                </p>
                              </div>
                              <span
                                className={`shrink-0 text-[11px] font-bold ${
                                  isLabSel ? 'text-[#16A36A]' : 'text-[#0E9AA7]'
                                }`}
                              >
                                {isLabSel ? 'Selected ✓' : 'Select'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {availableCentres.map((centre) => {
                      const isSel = activeCentre.id === centre.id;
                      const cbcPrice = centre.testPricing['test-cbc'] ?? 320;
                      return (
                        <button
                          key={centre.id}
                          type="button"
                          onClick={() => selectCentre(centre)}
                          className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                            isSel
                              ? 'border-[#0E9AA7] bg-[#E6F6F7]/70'
                              : 'border-slate-200 hover:border-[#0E9AA7]/40'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <p className="truncate text-sm font-bold text-[#0A2540]">{centre.name}</p>
                            <p className="truncate text-[11px] text-[#4B5F78]">
                              {centre.area} • {centre.distanceKm} km • ₹0 visit fee
                            </p>
                          </div>
                          <span className="shrink-0 text-xs font-bold text-[#16A36A]">
                            {selectedTests.some((t) => t.id === 'test-cbc')
                              ? `CBC ${formatCurrency(cbcPrice)}`
                              : 'Select'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Date & Time Slot */}
              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0A2540]">
                      <Calendar className="h-3.5 w-3.5 text-[#0E9AA7]" /> Appointment Date
                    </label>
                    <select
                      value={appointmentDate}
                      onChange={(e) => setAppointment(e.target.value, appointmentSlot)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-[#0E9AA7]"
                    >
                      {dateSource.map((d) => (
                        <option key={d} value={d}>
                          {getRelativeDayLabel(d)} ({formatDateDisplay(d)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0A2540]">
                      <Clock className="h-3.5 w-3.5 text-[#0E9AA7]" /> Time Slot
                    </label>
                    <select
                      value={appointmentSlot}
                      onChange={(e) => setAppointment(appointmentDate, e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-[#0E9AA7]"
                    >
                      {slotSource
                        .filter((s) => s.available)
                        .map((s) => (
                          <option key={s.id} value={s.label}>
                            {s.label} ({s.period})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Selected Tests & Coupon */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="font-display text-base font-bold text-[#0A2540]">
                  3. Selected Pathology Tests ({selectedTests.length})
                </h2>
                <Link to="/tests" className="text-xs font-semibold text-[#0E9AA7] hover:underline">
                  + Add More Tests
                </Link>
              </div>

              <div className="mt-3 divide-y divide-slate-100">
                {pricingQuote.items.map((item) => (
                  <div key={item.testId} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <p className="font-semibold text-[#0A2540]">{item.testName}</p>
                      <p className="text-xs text-[#4B5F78]">
                        Provider tariff • MRP{' '}
                        <span className="line-through">{formatCurrency(item.baseOriginalPrice)}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-[#0A2540]">
                        {formatCurrency(item.providerPrice)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeTest(item.testId)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Remove ${item.testName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon Box */}
              <div className="mt-4 border-t border-slate-100 pt-4">
                <label className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#0A2540]">
                  <Tag className="h-3.5 w-3.5 text-[#16A36A]" /> Apply Promo Coupon
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code (e.g., HEALTH15)"
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm uppercase outline-none focus:border-[#0E9AA7]"
                  />
                  {pricingQuote.couponCode ? (
                    <button
                      type="button"
                      onClick={() => {
                        clearCoupon();
                        setCouponInput('');
                        setCouponFeedback(null);
                      }}
                      className="rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon()}
                      className="rounded-xl bg-[#E6F6F7] px-4 py-2 text-xs font-bold text-[#0E9AA7] hover:bg-[#0E9AA7] hover:text-white"
                    >
                      Apply
                    </button>
                  )}
                </div>

                {couponFeedback && (
                  <p
                    className={`mt-1.5 text-xs font-medium ${
                      couponFeedback.ok ? 'text-[#16A36A]' : 'text-red-600'
                    }`}
                  >
                    {couponFeedback.msg}
                  </p>
                )}

                <div className="mt-2.5 flex flex-wrap gap-2">
                  {DEMO_COUPONS.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => handleApplyCoupon(c.code)}
                      className="rounded-lg border border-dashed border-[#0E9AA7]/40 bg-[#E6F6F7]/50 px-2.5 py-1 text-[11px] font-semibold text-[#0E9AA7] hover:bg-[#E6F6F7]"
                    >
                      {c.code} — {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Upload Prescription & Message to Collector / Lab */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-base font-bold text-[#0A2540]">
                4. Upload Prescription & Message Option
              </h2>
              <p className="mt-0.5 text-xs text-[#4B5F78]">
                Attach your doctor&apos;s prescription and leave special instructions for the
                collector or laboratory.
              </p>

              <div className="mt-4 space-y-5">
                <PrescriptionUpload prescription={prescription} onChange={setPrescription} />

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0A2540]">
                    <MessageSquare className="h-3.5 w-3.5 text-[#0E9AA7]" />
                    Message to {collectionMethod === 'home' ? 'Collector & Laboratory' : 'Diagnostic Centre'}
                  </label>
                  <textarea
                    rows={2}
                    value={customerMessage}
                    onChange={(e) => setCustomerMessage(e.target.value)}
                    placeholder="e.g., Please call 10 mins before reaching, elderly patient at home, prefer butterfly needle..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {[
                      'Please call 10 mins before arrival',
                      'Senior citizen patient — gentle collection',
                      'Fasting sample ready early morning',
                    ].map((quickMsg) => (
                      <button
                        key={quickMsg}
                        type="button"
                        onClick={() =>
                          setCustomerMessage(
                            customerMessage ? `${customerMessage}; ${quickMsg}` : quickMsg
                          )
                        }
                        className="rounded-full bg-[#E6F6F7]/70 px-2.5 py-1 text-[11px] font-semibold text-[#0E9AA7] hover:bg-[#E6F6F7]"
                      >
                        + {quickMsg}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 5. Report PDF Delivery Preference (WhatsApp / Email ID) */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-base font-bold text-[#0A2540]">
                5. Report Result PDF Delivery (WhatsApp / Email ID)
              </h2>
              <p className="mt-0.5 text-xs text-[#4B5F78]">
                Once your pathology test is completed, receive your verified Report PDF automatically
                on WhatsApp, Email, or both.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {(
                  [
                    { id: 'both', label: 'WhatsApp + Email', desc: 'Recommended instant delivery' },
                    { id: 'whatsapp', label: 'WhatsApp Only', desc: 'PDF sent to WhatsApp' },
                    { id: 'email', label: 'Email ID Only', desc: 'PDF sent to inbox' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDeliveryChannel(opt.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      deliveryChannel === opt.id
                        ? 'border-[#0E9AA7] bg-[#E6F6F7]/70 ring-1 ring-[#0E9AA7]/30'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#0A2540]">{opt.label}</p>
                    <p className="mt-0.5 text-[11px] text-[#4B5F78]">{opt.desc}</p>
                  </button>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {(deliveryChannel === 'whatsapp' || deliveryChannel === 'both') && (
                  <div>
                    <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#0A2540]">
                      <MessageSquareShare className="h-3.5 w-3.5 text-[#16A36A]" />
                      WhatsApp Number for PDF *
                    </label>
                    <input
                      type="tel"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(normalizeMobile(e.target.value))}
                      placeholder="10-digit WhatsApp number"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                    />
                  </div>
                )}

                {(deliveryChannel === 'email' || deliveryChannel === 'both') && (
                  <div>
                    <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#0A2540]">
                      <Mail className="h-3.5 w-3.5 text-[#0E9AA7]" />
                      Email ID for Report PDF *
                    </label>
                    <input
                      type="email"
                      value={reportEmail}
                      onChange={(e) => setReportEmail(e.target.value)}
                      placeholder="patient@example.com"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Summary & Confirm Button */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
              <h2 className="font-display text-lg font-bold text-[#0A2540]">Payment Summary</h2>

              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs">
                <p className="font-bold text-[#0A2540]">
                  {collectionMethod === 'home' ? 'Home Collection By:' : 'Diagnostic Centre:'}
                </p>
                <p className="mt-0.5 text-[#0E9AA7] font-semibold">
                  {activeProvider?.name || 'Selected Provider'}
                </p>
                {collectionMethod === 'home' && activeProcessingLab && (
                  <p className="mt-1 flex items-center gap-1 font-semibold text-[#16A36A]">
                    <FlaskConical className="h-3 w-3 shrink-0" />
                    Testing Lab: {activeProcessingLab.name}
                  </p>
                )}
                <p className="mt-1 text-[#4B5F78]">
                  {formatDateDisplay(appointmentDate)} • {appointmentSlot}
                </p>
                {(prescription || customerMessage) && (
                  <div className="mt-2 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-2">
                    {prescription && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#16A36A]/10 px-2 py-0.5 text-[10px] font-semibold text-[#16A36A]">
                        <FileText className="h-3 w-3" /> Rx Attached
                      </span>
                    )}
                    {customerMessage && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F6F7] px-2 py-0.5 text-[10px] font-semibold text-[#0E9AA7]">
                        <MessageSquare className="h-3 w-3" /> Message Added
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#4B5F78]">
                  <span>Test Charges ({selectedTests.length})</span>
                  <span className="font-semibold text-[#0A2540]">
                    {formatCurrency(pricingQuote.testsSubtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#4B5F78]">
                  <span>Collection Charges</span>
                  <span
                    className={
                      pricingQuote.collectionCharges === 0
                        ? 'font-semibold text-[#16A36A]'
                        : 'font-semibold text-[#0A2540]'
                    }
                  >
                    {pricingQuote.collectionCharges === 0
                      ? 'FREE'
                      : formatCurrency(pricingQuote.collectionCharges)}
                  </span>
                </div>
                {pricingQuote.additionalCharges > 0 && (
                  <div className="flex justify-between text-[#4B5F78]">
                    <span>Sterile Kit & Consumables</span>
                    <span className="font-semibold text-[#0A2540]">
                      {formatCurrency(pricingQuote.additionalCharges)}
                    </span>
                  </div>
                )}
                {pricingQuote.couponDiscount > 0 && (
                  <div className="flex justify-between font-semibold text-[#16A36A]">
                    <span>Coupon Discount ({pricingQuote.couponCode})</span>
                    <span>-{formatCurrency(pricingQuote.couponDiscount)}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-baseline justify-between border-t border-slate-200 pt-4">
                <span className="text-base font-bold text-[#0A2540]">Final Payable Amount</span>
                <span className="text-2xl font-extrabold text-[#0E9AA7]">
                  {formatCurrency(pricingQuote.finalPayable)}
                </span>
              </div>

              {formError && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 w-full rounded-xl bg-[#16A36A] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0B7A85] disabled:opacity-60"
              >
                {submitting
                  ? 'Confirming Booking...'
                  : `Confirm Booking • ${formatCurrency(pricingQuote.finalPayable)}`}
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#4B5F78]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#16A36A]" />
                Pay online or at sample collection (Demo Mode)
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
