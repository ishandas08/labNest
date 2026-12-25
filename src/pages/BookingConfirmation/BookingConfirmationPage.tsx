import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  Home,
  MapPin,
} from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { bookingService } from '../../services/bookingService';
import type { BookingRecord } from '../../types';
import { formatCurrency, formatDateDisplay } from '../../utils/formatters';

export const BookingConfirmationPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const routeLoc = useLocation();
  const stateBooking = (routeLoc.state as { booking?: BookingRecord } | null)?.booking || null;

  const [booking, setBooking] = useState<BookingRecord | null>(stateBooking);
  const [loading, setLoading] = useState(!stateBooking);

  useEffect(() => {
    if (!stateBooking && bookingId) {
      bookingService.getBookingById(bookingId).then((res) => {
        setBooking(res);
        setLoading(false);
      });
    }
  }, [bookingId, stateBooking]);

  const handleDownloadReceipt = () => {
    if (!booking) return;
    const receiptText = [
      `PATHOLOGY BOOKING - APPOINTMENT RECEIPT`,
      `Booking ID: ${booking.bookingCode}`,
      `Invoice No: ${booking.invoiceNumber}`,
      `Patient: ${booking.patientName} (+91 ${booking.patientMobile})`,
      `Collection Method: ${booking.collectionMethod === 'home' ? 'Home Sample Collection' : 'Diagnostic Centre Visit'}`,
      `Provider: ${booking.providerName}`,
      `Schedule: ${formatDateDisplay(booking.appointmentDate)} | ${booking.appointmentSlot}`,
      `Location: ${booking.location.fullAddress || `${booking.location.area}, ${booking.location.city} - ${booking.location.pinCode}`}`,
      ``,
      `TESTS:`,
      ...booking.tests.map((t) => `- ${t.testName}: ${formatCurrency(t.price)}`),
      ``,
      `Tests Subtotal: ${formatCurrency(booking.pricing.testsSubtotal)}`,
      `Collection Charges: ${formatCurrency(booking.pricing.collectionCharges)}`,
      `Additional Charges: ${formatCurrency(booking.pricing.additionalCharges)}`,
      `Discount: -${formatCurrency(booking.pricing.discount)}`,
      `FINAL PAYABLE: ${formatCurrency(booking.pricing.finalPayable)}`,
    ].join('\n');

    const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${booking.bookingCode}-receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="h-64 animate-pulse rounded-3xl bg-slate-100" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0A2540]">Booking Not Found</h1>
        <Link
          to="/bookings"
          className="mt-4 inline-block rounded-xl bg-[#0E9AA7] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Go to My Bookings
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/70 py-10">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg"
        >
          <div className="bg-gradient-to-r from-[#16A36A] to-[#128456] px-6 py-8 text-center text-white">
            <CheckCircle2 className="mx-auto h-12 w-12" />
            <h1 className="mt-3 font-display text-2xl font-extrabold sm:text-3xl">
              Booking Confirmed!
            </h1>
            <p className="mt-1 text-sm text-emerald-50">
              Your diagnostic appointment has been scheduled in demo mode.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 font-mono text-sm font-bold">
              Booking ID: {booking.bookingCode}
            </div>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="grid grid-cols-1 gap-4 rounded-2xl bg-[#E6F6F7]/50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-[#4B5F78] uppercase">Patient Details</p>
                <p className="mt-1 text-sm font-bold text-[#0A2540]">{booking.patientName}</p>
                <p className="text-xs text-[#4B5F78]">+91 {booking.patientMobile}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#4B5F78] uppercase">
                  Appointment Schedule
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#0E9AA7]">
                  <Calendar className="h-4 w-4" />
                  {formatDateDisplay(booking.appointmentDate)}
                </p>
                <p className="text-xs font-semibold text-[#0A2540]">{booking.appointmentSlot}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#4B5F78] uppercase">
                  {booking.collectionMethod === 'home'
                    ? 'Home Sample Collector'
                    : 'Diagnostic Centre'}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#0A2540]">
                  {booking.collectionMethod === 'home' ? (
                    <Home className="h-4 w-4 text-[#0E9AA7]" />
                  ) : (
                    <Building2 className="h-4 w-4 text-[#16A36A]" />
                  )}
                  {booking.providerName}
                </p>
                <p className="text-xs text-[#4B5F78]">{booking.providerSubtitle}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[#4B5F78] uppercase">Service Location</p>
                <p className="mt-1 flex items-start gap-1.5 text-xs text-[#0A2540]">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0E9AA7]" />
                  <span>
                    {booking.location.fullAddress ||
                      `${booking.location.area}, ${booking.location.city} - ${booking.location.pinCode}`}
                  </span>
                </p>
              </div>
            </div>

            <div>
              <h2 className="font-display text-sm font-bold text-[#0A2540] uppercase">
                Booked Pathology Tests
              </h2>
              <div className="mt-2 divide-y divide-slate-100 rounded-2xl border border-slate-200 px-4">
                {booking.tests.map((t) => (
                  <div key={t.testId} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <p className="font-semibold text-[#0A2540]">{t.testName}</p>
                      <p className="text-xs text-[#4B5F78]">{t.reportDeliveryLabel}</p>
                    </div>
                    <span className="font-bold text-[#0A2540]">{formatCurrency(t.price)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm">
              <div className="flex justify-between text-xs text-[#4B5F78]">
                <span>Tests Subtotal</span>
                <span>{formatCurrency(booking.pricing.testsSubtotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#4B5F78]">
                <span>Collection Charges</span>
                <span>
                  {booking.pricing.collectionCharges === 0
                    ? 'FREE'
                    : formatCurrency(booking.pricing.collectionCharges)}
                </span>
              </div>
              {booking.pricing.additionalCharges > 0 && (
                <div className="flex justify-between text-xs text-[#4B5F78]">
                  <span>Sterile Kit & Consumables</span>
                  <span>{formatCurrency(booking.pricing.additionalCharges)}</span>
                </div>
              )}
              {booking.pricing.discount > 0 && (
                <div className="flex justify-between text-xs font-semibold text-[#16A36A]">
                  <span>Discount ({booking.pricing.couponCode})</span>
                  <span>-{formatCurrency(booking.pricing.discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-[#0A2540]">
                <span>Total Amount</span>
                <span className="text-[#0E9AA7]">
                  {formatCurrency(booking.pricing.finalPayable)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleDownloadReceipt}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-[#0A2540] hover:bg-slate-50"
              >
                <Download className="h-4 w-4 text-[#0E9AA7]" />
                Download Receipt
              </button>

              <div className="flex flex-wrap gap-2.5">
                <Link
                  to="/tests"
                  className="rounded-xl border border-[#0E9AA7]/30 px-4 py-2.5 text-xs font-semibold text-[#0E9AA7] hover:bg-[#E6F6F7]"
                >
                  Book Another Test
                </Link>
                <Link
                  to="/bookings"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E9AA7] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#0B7A85]"
                >
                  <FileText className="h-4 w-4" />
                  Go to My Bookings
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
