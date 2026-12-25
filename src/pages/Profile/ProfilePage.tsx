import React, { useState } from 'react';
import { CheckCircle2, LogOut, MapPin, ShieldCheck, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { authService } from '../../services/authService';
import { isValidEmail } from '../../utils/validation';

export const ProfilePage: React.FC = () => {
  const {
    customer,
    updateCustomer,
    logoutCustomer,
    location,
    openLocationModal,
    openAuthModal,
    showToast,
  } = useApp();
  const navigate = useNavigate();

  const [name, setName] = useState(customer?.name || '');
  const [email, setEmail] = useState(customer?.email || '');
  const [age, setAge] = useState(customer?.age ? String(customer.age) : '');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>(customer?.gender || 'Male');

  if (!customer) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6F6F7] text-[#0E9AA7]">
          <User className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-[#0A2540]">
          Sign In to Manage Your Profile
        </h1>
        <p className="mt-2 text-sm text-[#4B5F78]">
          Verify your mobile number via Demo OTP to save patient details and addresses.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={openAuthModal}
            className="rounded-xl bg-[#0E9AA7] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Quick OTP Sign In
          </button>
          <Link
            to="/login"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-[#0A2540]"
          >
            Full Registration Page
          </Link>
        </div>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      showToast('error', 'Invalid Email', 'Please enter a valid email address.');
      return;
    }
    const updated = await authService.updateProfile({
      ...customer,
      name: name.trim() || customer.name,
      email: email.trim(),
      age: age ? Number(age) : undefined,
      gender,
    });
    updateCustomer(updated);
    showToast('success', 'Profile Saved', 'Your patient details have been updated.');
  };

  return (
    <div className="bg-slate-50/70 py-8">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-extrabold text-[#0A2540]">Patient Profile</h1>
          <button
            type="button"
            onClick={() => {
              logoutCustomer();
              navigate('/');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
          <form
            onSubmit={handleSave}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:col-span-7"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-base font-bold text-[#0A2540]">
                Personal Information
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#16A36A]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#16A36A]">
                <CheckCircle2 className="h-3 w-3" /> +91 {customer.mobile}
              </span>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0A2540]">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0A2540]">
                Email Address (For Digital PDF Reports)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patient@example.com"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0A2540]">Age</label>
                <input
                  type="number"
                  min={1}
                  max={110}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0A2540]">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | 'Other')}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0E9AA7]"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="rounded-xl bg-[#0E9AA7] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#0B7A85]"
            >
              Save Profile Changes
            </button>
          </form>

          <div className="space-y-4 md:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#0A2540]">
                  Active Service Location
                </h2>
                <button
                  type="button"
                  onClick={openLocationModal}
                  className="text-xs font-semibold text-[#0E9AA7] hover:underline"
                >
                  Edit
                </button>
              </div>
              <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-[#E6F6F7]/60 p-3.5 text-xs">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0E9AA7]" />
                <div>
                  <p className="font-bold text-[#0A2540]">
                    {location.area}, {location.city}
                  </p>
                  <p className="text-[#4B5F78]">PIN Code: {location.pinCode}</p>
                  {location.fullAddress && (
                    <p className="mt-1 text-[#0A2540]/85">{location.fullAddress}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0A2540]">
                <ShieldCheck className="h-4 w-4 text-[#16A36A]" />
                Demo Session Security Notice
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#4B5F78]">
                Profile details and bookings are stored temporarily in browser localStorage for demo
                demonstration. Connect a backend API in <code className="text-[#0E9AA7]">src/config/env.ts</code>{' '}
                for production persistence.
              </p>
              <Link
                to="/bookings"
                className="mt-4 inline-block text-xs font-semibold text-[#0E9AA7] hover:underline"
              >
                View My Bookings & Lab Reports →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
