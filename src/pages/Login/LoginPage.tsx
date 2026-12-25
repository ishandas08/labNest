import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Smartphone } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookingProgress } from '../../components/BookingProgress/BookingProgress';
import { envConfig } from '../../config/env';
import { useApp } from '../../context/AppContext';
import { CITY_PRESETS } from '../../data/demoLocations';
import { authService } from '../../services/authService';
import { isValidIndianMobile, isValidPinCode, normalizeMobile } from '../../utils/validation';

export const LoginPage: React.FC = () => {
  const { location, customer, loginCustomer, setLocation } = useApp();
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const redirectTo =
    (routeLocation.state as { from?: string } | null)?.from || '/tests';

  const [name, setName] = useState(customer?.name || '');
  const [mobile, setMobile] = useState(customer?.mobile || '');
  const [city, setCity] = useState(location.city);
  const [area, setArea] = useState(location.area);
  const [pinCode, setPinCode] = useState(location.pinCode);
  const [fullAddress, setFullAddress] = useState(location.fullAddress || '');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedCityObj = CITY_PRESETS.find((c) => c.city === city) || CITY_PRESETS[0];

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Please enter patient full name.');
      return;
    }
    if (!isValidIndianMobile(mobile)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!city.trim() || !area.trim() || !isValidPinCode(pinCode)) {
      setError('Please provide a valid city, area, and 6-digit PIN code.');
      return;
    }

    setLoading(true);
    try {
      await authService.sendOtp(mobile);
      setOtpSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const updatedLoc = {
        id: `loc-${city.toLowerCase().replace(/\s+/g, '-')}-${pinCode}`,
        city: city.trim(),
        area: area.trim(),
        pinCode: pinCode.trim(),
        fullAddress: fullAddress.trim(),
      };
      setLocation(updatedLoc);
      const profile = await authService.verifyOtpAndRegister({
        mobile,
        otp,
        name: name.trim(),
        location: updatedLoc,
      });
      loginCustomer(profile);
      navigate(redirectTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50/70 py-8 sm:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <BookingProgress currentStep={2} />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 grid grid-cols-1 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg md:grid-cols-12"
        >
          {/* Left info panel */}
          <div className="flex flex-col justify-between bg-gradient-to-br from-[#0E9AA7] to-[#0F4C9E] p-7 text-white md:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <ShieldCheck className="h-3.5 w-3.5" />
                Patient Onboarding
              </span>
              <h1 className="mt-4 font-display text-2xl font-extrabold">
                Customer Details & Service Location
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-blue-100">
                Verify your mobile number and service area so we can show real-time collector
                availability, nearby diagnostic centres, and accurate pricing.
              </p>

              <ul className="mt-6 space-y-3 text-xs text-blue-50">
                {[
                  'Location updates nearby labs & home collectors',
                  'OTP-protected access to reports & invoices',
                  'Demo OTP mode ready for instant testing',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6EE7B7]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 rounded-2xl bg-white/10 p-3.5 text-xs text-blue-100">
              <p className="font-semibold text-white">Demo OTP Verification</p>
              <p className="mt-1">
                Use OTP <span className="font-mono font-bold text-white">{envConfig.demoOtpCode}</span>{' '}
                to verify any valid 10-digit mobile number in demo mode.
              </p>
            </div>
          </div>

          {/* Right Form */}
          <div className="p-6 sm:p-8 md:col-span-7">
            {!otpSent ? (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <h2 className="font-display text-lg font-bold text-[#0A2540]">
                  Enter Patient & Location Details
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0A2540]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Rohan Sharma"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0A2540]">
                      Mobile Number *
                    </label>
                    <div className="flex overflow-hidden rounded-xl border border-slate-200 focus-within:border-[#0E9AA7]">
                      <span className="flex items-center bg-slate-50 px-3 text-xs font-bold text-[#4B5F78]">
                        +91
                      </span>
                      <input
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(normalizeMobile(e.target.value))}
                        placeholder="9876543210"
                        className="w-full px-3 py-2.5 text-sm outline-none"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#0E9AA7]">
                    <MapPin className="h-3.5 w-3.5" />
                    Location Selection
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0A2540]">City *</label>
                      <select
                        value={city}
                        onChange={(e) => {
                          const nextCity = e.target.value;
                          setCity(nextCity);
                          const preset = CITY_PRESETS.find((c) => c.city === nextCity);
                          if (preset && preset.areas[0]) {
                            setArea(preset.areas[0].area);
                            setPinCode(preset.areas[0].pinCode);
                          }
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                      >
                        {CITY_PRESETS.map((c) => (
                          <option key={c.city} value={c.city}>
                            {c.city}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0A2540]">Area *</label>
                      <select
                        value={area}
                        onChange={(e) => {
                          const nextArea = e.target.value;
                          setArea(nextArea);
                          const matched = selectedCityObj.areas.find((a) => a.area === nextArea);
                          if (matched) setPinCode(matched.pinCode);
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                      >
                        {selectedCityObj.areas.map((a) => (
                          <option key={a.pinCode} value={a.area}>
                            {a.area}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0A2540]">
                        PIN Code *
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0A2540]">
                    Full Address (Required for Home Sample Collection)
                  </label>
                  <textarea
                    rows={2}
                    value={fullAddress}
                    onChange={(e) => setFullAddress(e.target.value)}
                    placeholder="Flat / House No., Apartment, Street, Landmark..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                  />
                </div>

                {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0E9AA7] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B7A85] disabled:opacity-60"
                >
                  <Smartphone className="h-4 w-4" />
                  {loading ? 'Sending OTP...' : 'Send Demo OTP & Verify'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0A2540]">
                    Enter Verification OTP
                  </h2>
                  <p className="mt-1 text-xs text-[#4B5F78]">
                    We sent a 6-digit demo OTP to <strong>+91 {mobile}</strong>.
                  </p>
                </div>

                <div className="rounded-xl bg-[#E6F6F7] p-3.5 text-xs text-[#0A2540]">
                  Demo OTP Code: <strong className="font-mono text-[#0E9AA7]">{envConfig.demoOtpCode}</strong>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#0A2540]">
                    6-Digit OTP
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-center font-mono text-lg tracking-[0.4em] outline-none focus:border-[#0E9AA7]"
                    required
                  />
                </div>

                {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-[#4B5F78] hover:bg-slate-50"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#16A36A] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B7A85] disabled:opacity-60"
                  >
                    {loading ? 'Verifying...' : 'Verify & Continue'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
