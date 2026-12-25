import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Home,
  RefreshCw,
  X,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { bookingService } from '../../services/bookingService';
import type { BookingRecord, BookingStatus } from '../../types';
import { formatCurrency, formatDateDisplay, generateUpcomingDates } from '../../utils/formatters';

type TabFilter = 'all' | 'upcoming' | 'completed' | 'cancelled';

const RESCHEDULE_SLOTS = [
  '06:30 AM - 07:30 AM',
  '07:30 AM - 08:30 AM',
  '09:00 AM - 10:00 AM',
  '11:00 AM - 12:00 PM',
  '04:00 PM - 05:00 PM',
];

export const MyBookingsPage: React.FC = () => {
  const { showToast } = useApp();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabFilter>('all');

  const [detailModal, setDetailModal] = useState<BookingRecord | null>(null);
  const [rescheduleTarget, setRescheduleTarget] = useState<BookingRecord | null>(null);
  const [newDate, setNewDate] = useState(generateUpcomingDates(5)[1]);
  const [newSlot, setNewSlot] = useState(RESCHEDULE_SLOTS[1]);
  const [reportModal, setReportModal] = useState<BookingRecord | null>(null);

  useEffect(() => {
    let active = true;
    bookingService.getBookings().then((res) => {
      if (active) {
        setBookings(res);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = bookings.filter((b) => {
    if (tab === 'all') return true;
    return b.status === tab;
  });

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    try {
      const updated = await bookingService.rescheduleBooking(
        rescheduleTarget.id,
        newDate,
        newSlot
      );
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setRescheduleTarget(null);
      showToast('success', 'Appointment Rescheduled', `${formatDateDisplay(newDate)} • ${newSlot}`);
    } catch (err) {
      showToast('error', 'Reschedule Failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleCancel = async (booking: BookingRecord) => {
    try {
      const updated = await bookingService.cancelBooking(booking.id);
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      showToast('info', 'Booking Cancelled', `${booking.bookingCode} has been cancelled.`);
    } catch (err) {
      showToast('error', 'Cancellation Failed', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDownloadInvoice = (b: BookingRecord) => {
    const content = [
      `TAX INVOICE (DEMO) — ${b.invoiceNumber}`,
      `Booking Code: ${b.bookingCode}`,
      `Patient: ${b.patientName} (+91 ${b.patientMobile})`,
      `Provider: ${b.providerName} (${b.collectionMethod.toUpperCase()})`,
      `Appointment: ${formatDateDisplay(b.appointmentDate)} ${b.appointmentSlot}`,
      ``,
      `ITEMIZED CHARGES:`,
      ...b.tests.map((t) => `- ${t.testName}: ${formatCurrency(t.price)}`),
      `Collection Charges: ${formatCurrency(b.pricing.collectionCharges)}`,
      `Additional Charges: ${formatCurrency(b.pricing.additionalCharges)}`,
      `Discount: -${formatCurrency(b.pricing.discount)}`,
      `TOTAL PAID: ${formatCurrency(b.pricing.finalPayable)}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${b.invoiceNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', 'Invoice Downloaded', b.invoiceNumber);
  };

  const statusBadge = (status: BookingStatus) => {
    switch (status) {
      case 'completed':
        return 'bg-[#16A36A]/10 text-[#16A36A]';
      case 'cancelled':
        return 'bg-red-50 text-red-600';
      case 'upcoming':
      default:
        return 'bg-[#E6F6F7] text-[#0E9AA7]';
    }
  };

  return (
    <div className="bg-slate-50/70 py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#0A2540]">My Bookings</h1>
            <p className="mt-1 text-sm text-[#4B5F78]">
              Track sample collection appointments, reschedule slots, download invoices, and view
              lab reports.
            </p>
          </div>
          <Link
            to="/tests"
            className="rounded-xl bg-[#0E9AA7] px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#0B7A85]"
          >
            + Book New Test
          </Link>
        </div>

        {/* Status Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: `All (${bookings.length})` },
              {
                id: 'upcoming',
                label: `Upcoming (${bookings.filter((b) => b.status === 'upcoming').length})`,
              },
              {
                id: 'completed',
                label: `Completed (${bookings.filter((b) => b.status === 'completed').length})`,
              },
              {
                id: 'cancelled',
                label: `Cancelled (${bookings.filter((b) => b.status === 'cancelled').length})`,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                tab === item.id
                  ? 'bg-[#0E9AA7] text-white shadow-xs'
                  : 'bg-white text-[#4B5F78] border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        <div className="mt-6 space-y-4">
          {loading ? (
            <div className="h-44 animate-pulse rounded-2xl bg-white" />
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-sm font-semibold text-[#4B5F78]">
                No bookings found in this category.
              </p>
              <Link
                to="/tests"
                className="mt-4 inline-block rounded-xl bg-[#0E9AA7] px-4 py-2 text-xs font-semibold text-white"
              >
                Explore Lab Tests
              </Link>
            </div>
          ) : (
            filtered.map((booking) => (
              <div
                key={booking.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-[#0A2540]">
                        {booking.bookingCode}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${statusBadge(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#0A2540]">
                        {booking.collectionMethod === 'home' ? (
                          <Home className="h-3 w-3 text-[#0E9AA7]" />
                        ) : (
                          <Building2 className="h-3 w-3 text-[#16A36A]" />
                        )}
                        {booking.collectionMethod === 'home' ? 'Home Collection' : 'Centre Visit'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[#0A2540]">
                      {booking.tests.map((t) => t.testName).join(' + ')}
                    </p>
                    <p className="mt-0.5 text-xs text-[#4B5F78]">
                      Provider: <strong className="text-[#0A2540]">{booking.providerName}</strong> •
                      Patient: {booking.patientName}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-[#4B5F78]">Total Amount</span>
                    <p className="text-xl font-extrabold text-[#0E9AA7]">
                      {formatCurrency(booking.pricing.finalPayable)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#4B5F78]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0A2540]">
                      <Calendar className="h-3.5 w-3.5 text-[#0E9AA7]" />
                      {formatDateDisplay(booking.appointmentDate)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#0E9AA7]" />
                      {booking.appointmentSlot}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailModal(booking)}
                      className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0A2540] hover:bg-slate-50"
                    >
                      Booking Details
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadInvoice(booking)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0E9AA7] hover:bg-[#E6F6F7]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Invoice
                    </button>

                    {booking.status === 'completed' && (
                      <button
                        type="button"
                        onClick={() => setReportModal(booking)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[#16A36A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0B7A85]"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        View Report
                      </button>
                    )}

                    {booking.status === 'upcoming' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setRescheduleTarget(booking);
                            setNewDate(booking.appointmentDate);
                            setNewSlot(booking.appointmentSlot);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#E6F6F7] px-3 py-1.5 text-xs font-semibold text-[#0E9AA7] hover:bg-[#0E9AA7] hover:text-white"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Reschedule
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCancel(booking)}
                          className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Booking Detail Modal */}
      <AnimatePresence>
        {detailModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="font-display text-lg font-bold text-[#0A2540]">
                  Booking {detailModal.bookingCode}
                </h2>
                <button
                  type="button"
                  onClick={() => setDetailModal(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-4 space-y-3 text-xs">
                <p>
                  <strong>Patient:</strong> {detailModal.patientName} (+91{' '}
                  {detailModal.patientMobile})
                </p>
                <p>
                  <strong>Provider:</strong> {detailModal.providerName}
                </p>
                <p>
                  <strong>Location:</strong>{' '}
                  {detailModal.location.fullAddress ||
                    `${detailModal.location.area}, ${detailModal.location.city} - ${detailModal.location.pinCode}`}
                </p>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="mb-1.5 font-bold text-[#0A2540]">Price Breakdown</p>
                  {detailModal.tests.map((t) => (
                    <div key={t.testId} className="flex justify-between py-0.5">
                      <span>{t.testName}</span>
                      <span>{formatCurrency(t.price)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between py-0.5 text-[#4B5F78]">
                    <span>Collection Charges</span>
                    <span>{formatCurrency(detailModal.pricing.collectionCharges)}</span>
                  </div>
                  <div className="flex justify-between py-0.5 text-[#16A36A]">
                    <span>Discounts</span>
                    <span>-{formatCurrency(detailModal.pricing.discount)}</span>
                  </div>
                  <div className="mt-1 flex justify-between border-t border-slate-200 pt-1.5 font-bold text-[#0A2540]">
                    <span>Total Paid</span>
                    <span>{formatCurrency(detailModal.pricing.finalPayable)}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reschedule Modal */}
      <AnimatePresence>
        {rescheduleTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="font-display text-lg font-bold text-[#0A2540]">
                  Reschedule {rescheduleTarget.bookingCode}
                </h2>
                <button
                  type="button"
                  onClick={() => setRescheduleTarget(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleReschedule} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0A2540]">New Date</label>
                  <select
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0E9AA7]"
                  >
                    {generateUpcomingDates(6).map((d) => (
                      <option key={d} value={d}>
                        {formatDateDisplay(d)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0A2540]">
                    New Time Slot
                  </label>
                  <select
                    value={newSlot}
                    onChange={(e) => setNewSlot(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0E9AA7]"
                  >
                    {RESCHEDULE_SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setRescheduleTarget(null)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-[#4B5F78]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0E9AA7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B7A85]"
                  >
                    Confirm New Slot
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sample Digital Report Modal */}
      <AnimatePresence>
        {reportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#16A36A]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#16A36A]">
                    <CheckCircle2 className="h-3 w-3" /> MD Pathologist Signed (Demo Report)
                  </span>
                  <h2 className="mt-1 font-display text-lg font-bold text-[#0A2540]">
                    Diagnostic Report — {reportModal.bookingCode}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setReportModal(null)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-xs">
                <div className="flex flex-wrap justify-between rounded-xl bg-slate-50 p-3 text-[#4B5F78]">
                  <span>
                    Patient: <strong className="text-[#0A2540]">{reportModal.patientName}</strong>
                  </span>
                  <span>
                    Lab: <strong className="text-[#0A2540]">{reportModal.providerName}</strong>
                  </span>
                </div>

                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] text-[#4B5F78] uppercase">
                      <th className="py-2">Parameter</th>
                      <th className="py-2">Observed Value</th>
                      <th className="py-2">Reference Range</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-2 font-semibold text-[#0A2540]">Hemoglobin (Hb)</td>
                      <td className="py-2 font-bold text-[#16A36A]">14.4 g/dL</td>
                      <td className="py-2 text-[#4B5F78]">13.0 - 17.0 g/dL</td>
                    </tr>
                    <tr>
                      <td className="py-2 font-semibold text-[#0A2540]">Total WBC Count</td>
                      <td className="py-2 font-bold text-[#16A36A]">6,800 /mcL</td>
                      <td className="py-2 text-[#4B5F78]">4,000 - 11,000 /mcL</td>
                    </tr>
                    <tr>
                      <td className="py-2 font-semibold text-[#0A2540]">25-OH Vitamin D</td>
                      <td className="py-2 font-bold text-amber-600">24.5 ng/mL (Insufficient)</td>
                      <td className="py-2 text-[#4B5F78]">30.0 - 100.0 ng/mL</td>
                    </tr>
                  </tbody>
                </table>
                <p className="text-[11px] text-[#4B5F78]">
                  Note: Placeholder clinical report preview for frontend demonstration. Live lab PDFs
                  will load from backend diagnostic report storage.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
