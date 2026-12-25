import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, Smartphone, X } from 'lucide-react';
import { envConfig } from '../../config/env';
import { useApp } from '../../context/AppContext';
import { authService } from '../../services/authService';
import { isValidIndianMobile, normalizeMobile } from '../../utils/validation';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, loginCustomer, location } = useApp();

  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isAuthModalOpen) return null;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isValidIndianMobile(mobile)) {
      setError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    setLoading(true);
    try {
      await authService.sendOtp(mobile);
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const profile = await authService.verifyOtpAndRegister({
        mobile,
        otp,
        name: name || 'Patient User',
        location,
      });
      loginCustomer(profile);
      setStep('mobile');
      setOtp('');
      closeAuthModal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        >
          <div className="flex items-start justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F6F7] text-[#0E9AA7]">
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#0A2540]">Verify Mobile Number</h2>
                <p className="text-xs text-[#4B5F78]">Quick OTP sign-in to manage bookings & reports</p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeAuthModal}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Close sign-in modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {step === 'mobile' ? (
            <form onSubmit={handleSendOtp} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0A2540]">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Rohan Sharma"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0A2540]">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="flex overflow-hidden rounded-xl border border-slate-200 focus-within:border-[#0E9AA7]">
                  <span className="flex items-center bg-slate-50 px-3 text-sm font-semibold text-[#4B5F78]">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(normalizeMobile(e.target.value))}
                    placeholder="Enter 10-digit mobile number"
                    className="w-full px-3 py-2.5 text-sm outline-none"
                    required
                  />
                </div>
              </div>

              {error && <p className="text-xs font-medium text-red-600">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#0E9AA7] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B7A85] disabled:opacity-60"
              >
                {loading ? 'Sending OTP...' : 'Send Demo OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-4 space-y-4">
              <div className="rounded-xl bg-[#E6F6F7] p-3 text-xs text-[#0A2540]">
                <div className="flex items-center gap-1.5 font-semibold text-[#0E9AA7]">
                  <ShieldCheck className="h-4 w-4" />
                  Demo OTP Mode
                </div>
                <p className="mt-1">
                  Enter OTP <strong className="font-mono text-[#0E9AA7]">{envConfig.demoOtpCode}</strong>{' '}
                  for +91 {mobile}.
                </p>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0A2540]">
                  6-Digit OTP
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 123456"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-center font-mono text-base tracking-[0.35em] outline-none focus:border-[#0E9AA7]"
                  required
                />
              </div>

              {error && <p className="text-xs font-medium text-red-600">{error}</p>}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('mobile')}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#4B5F78] hover:bg-slate-50"
                >
                  Change Number
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-xl bg-[#16A36A] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B7A85] disabled:opacity-60"
                >
                  {loading ? 'Verifying...' : 'Verify & Continue'}
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
