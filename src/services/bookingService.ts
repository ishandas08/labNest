import { isLiveApiEnabled } from '../config/env';
import { DEMO_REVIEWS, INITIAL_DEMO_BOOKINGS } from '../data/demoReviews';
import type {
  BookingRecord,
  CollectionMethod,
  CustomerLocation,
  DiagnosticCentre,
  DynamicPricingQuote,
  PathologyTest,
  ReportDeliveryPreference,
  ReviewItem,
  SampleCollector,
  UploadedPrescription,
} from '../types';
import { calculateDynamicPricingQuote } from '../utils/pricing';
import { readDemoStorage, writeDemoStorage } from '../utils/storage';
import { apiClient, simulateDemoLatency } from './api';

const BOOKINGS_STORAGE_KEY = 'pb_demo_bookings_v1';

export interface CreateBookingPayload {
  patientName: string;
  patientMobile: string;
  location: CustomerLocation;
  tests: PathologyTest[];
  collectionMethod: CollectionMethod;
  collector?: SampleCollector | null;
  centre?: DiagnosticCentre | null;
  processingLab?: DiagnosticCentre | null;
  customerMessage?: string;
  prescription?: UploadedPrescription | null;
  reportDelivery?: ReportDeliveryPreference;
  appointmentDate: string;
  appointmentSlot: string;
  couponCode?: string;
}

export const bookingService = {
  async calculateQuote(params: {
    tests: PathologyTest[];
    collectionMethod: CollectionMethod;
    collector?: SampleCollector | null;
    centre?: DiagnosticCentre | null;
    couponCode?: string;
  }): Promise<DynamicPricingQuote> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.post<DynamicPricingQuote>('/pricing/quote', {
        testIds: params.tests.map((t) => t.id),
        collectionMethod: params.collectionMethod,
        collectorId: params.collector?.id,
        centreId: params.centre?.id,
        couponCode: params.couponCode,
      });
      return data;
    }

    return calculateDynamicPricingQuote({
      ...params,
      pricingSource: 'demo',
    });
  },

  async createBooking(payload: CreateBookingPayload): Promise<BookingRecord> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.post<BookingRecord>('/bookings', {
        ...payload,
        testIds: payload.tests.map((t) => t.id),
        providerId:
          payload.collectionMethod === 'home' ? payload.collector?.id : payload.centre?.id,
        processingLabId: payload.processingLab?.id,
      });
      return data;
    }

    const quote = calculateDynamicPricingQuote({
      tests: payload.tests,
      collectionMethod: payload.collectionMethod,
      collector: payload.collector,
      centre: payload.centre,
      couponCode: payload.couponCode,
      pricingSource: 'demo',
    });

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const provider = payload.collectionMethod === 'home' ? payload.collector : payload.centre;

    const record: BookingRecord = {
      id: `bk-${Date.now()}`,
      bookingCode: `PB-2026-${randomCode}`,
      createdAt: new Date().toISOString(),
      status: 'upcoming',
      patientName: payload.patientName,
      patientMobile: payload.patientMobile,
      location: payload.location,
      tests: payload.tests.map((t) => {
        const quotedItem = quote.items.find((i) => i.testId === t.id);
        return {
          testId: t.id,
          testName: t.name,
          price: quotedItem ? quotedItem.providerPrice : t.baseDiscountedPrice,
          reportDeliveryLabel: t.reportDeliveryLabel,
        };
      }),
      collectionMethod: payload.collectionMethod,
      providerId: provider?.id || 'provider-demo',
      providerName: provider?.name || 'Assigned Diagnostic Partner',
      providerSubtitle:
        payload.collectionMethod === 'home'
          ? `${payload.collector?.qualification || 'Certified Phlebotomist'}`
          : `${payload.centre?.address || ''}`,
      processingLabId:
        payload.collectionMethod === 'home'
          ? payload.processingLab?.id
          : payload.centre?.id,
      processingLabName:
        payload.collectionMethod === 'home'
          ? payload.processingLab?.name
          : payload.centre?.name,
      processingLabAddress:
        payload.collectionMethod === 'home'
          ? payload.processingLab?.address
          : payload.centre?.address,
      customerMessage: payload.customerMessage?.trim() || '',
      prescription: payload.prescription || null,
      reportDelivery: payload.reportDelivery,
      reportDispatchedTo: [],
      appointmentDate: payload.appointmentDate,
      appointmentSlot: payload.appointmentSlot,
      pricing: {
        testsSubtotal: quote.testsSubtotal,
        collectionCharges: quote.collectionCharges,
        additionalCharges: quote.additionalCharges,
        discount: quote.couponDiscount,
        couponCode: quote.couponCode,
        finalPayable: quote.finalPayable,
      },
      pricingSource: 'demo',
      reportAvailable: false,
      invoiceNumber: `INV-PB-${randomCode}`,
    };

    const current = readDemoStorage<BookingRecord[]>(BOOKINGS_STORAGE_KEY, INITIAL_DEMO_BOOKINGS);
    writeDemoStorage(BOOKINGS_STORAGE_KEY, [record, ...current]);
    return simulateDemoLatency(record, 250);
  },

  async getBookings(): Promise<BookingRecord[]> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.get<BookingRecord[]>('/bookings');
      return data;
    }
    const stored = readDemoStorage<BookingRecord[]>(BOOKINGS_STORAGE_KEY, INITIAL_DEMO_BOOKINGS);
    return simulateDemoLatency(stored, 120);
  },

  async getBookingById(bookingId: string): Promise<BookingRecord | null> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.get<BookingRecord>(`/bookings/${bookingId}`);
      return data;
    }
    const stored = readDemoStorage<BookingRecord[]>(BOOKINGS_STORAGE_KEY, INITIAL_DEMO_BOOKINGS);
    return simulateDemoLatency(
      stored.find((b) => b.id === bookingId || b.bookingCode === bookingId) || null,
      80
    );
  },

  async rescheduleBooking(
    bookingId: string,
    appointmentDate: string,
    appointmentSlot: string
  ): Promise<BookingRecord> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.patch<BookingRecord>(`/bookings/${bookingId}/reschedule`, {
        appointmentDate,
        appointmentSlot,
      });
      return data;
    }
    const stored = readDemoStorage<BookingRecord[]>(BOOKINGS_STORAGE_KEY, INITIAL_DEMO_BOOKINGS);
    const updated = stored.map((b) =>
      b.id === bookingId ? { ...b, appointmentDate, appointmentSlot } : b
    );
    writeDemoStorage(BOOKINGS_STORAGE_KEY, updated);
    const target = updated.find((b) => b.id === bookingId);
    if (!target) throw new Error('Booking not found.');
    return simulateDemoLatency(target, 150);
  },

  async updateBookingMessage(bookingId: string, customerMessage: string): Promise<BookingRecord> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.patch<BookingRecord>(`/bookings/${bookingId}/message`, {
        customerMessage,
      });
      return data;
    }
    const stored = readDemoStorage<BookingRecord[]>(BOOKINGS_STORAGE_KEY, INITIAL_DEMO_BOOKINGS);
    const updated = stored.map((b) =>
      b.id === bookingId ? { ...b, customerMessage: customerMessage.trim() } : b
    );
    writeDemoStorage(BOOKINGS_STORAGE_KEY, updated);
    const target = updated.find((b) => b.id === bookingId);
    if (!target) throw new Error('Booking not found.');
    return simulateDemoLatency(target, 120);
  },

  async markBookingCompletedDemo(bookingId: string): Promise<BookingRecord> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.patch<BookingRecord>(`/bookings/${bookingId}/complete`);
      return data;
    }
    const stored = readDemoStorage<BookingRecord[]>(BOOKINGS_STORAGE_KEY, INITIAL_DEMO_BOOKINGS);
    const updated = stored.map((b) =>
      b.id === bookingId ? { ...b, status: 'completed' as const, reportAvailable: true } : b
    );
    writeDemoStorage(BOOKINGS_STORAGE_KEY, updated);
    const target = updated.find((b) => b.id === bookingId);
    if (!target) throw new Error('Booking not found.');
    return simulateDemoLatency(target, 150);
  },

  async dispatchReportPdf(
    bookingId: string,
    channel: 'whatsapp' | 'email',
    destination: string
  ): Promise<BookingRecord> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.post<BookingRecord>(`/bookings/${bookingId}/send-report`, {
        channel,
        destination,
      });
      return data;
    }
    const stored = readDemoStorage<BookingRecord[]>(BOOKINGS_STORAGE_KEY, INITIAL_DEMO_BOOKINGS);
    const logEntry = {
      channel,
      destination,
      sentAt: new Date().toISOString(),
    };
    const updated = stored.map((b) =>
      b.id === bookingId
        ? {
            ...b,
            reportDispatchedTo: [logEntry, ...(b.reportDispatchedTo || [])].slice(0, 6),
          }
        : b
    );
    writeDemoStorage(BOOKINGS_STORAGE_KEY, updated);
    const target = updated.find((b) => b.id === bookingId);
    if (!target) throw new Error('Booking not found.');
    return simulateDemoLatency(target, 200);
  },

  async cancelBooking(bookingId: string): Promise<BookingRecord> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.patch<BookingRecord>(`/bookings/${bookingId}/cancel`);
      return data;
    }
    const stored = readDemoStorage<BookingRecord[]>(BOOKINGS_STORAGE_KEY, INITIAL_DEMO_BOOKINGS);
    const updated = stored.map((b) =>
      b.id === bookingId ? { ...b, status: 'cancelled' as const } : b
    );
    writeDemoStorage(BOOKINGS_STORAGE_KEY, updated);
    const target = updated.find((b) => b.id === bookingId);
    if (!target) throw new Error('Booking not found.');
    return simulateDemoLatency(target, 150);
  },

  async getPlatformReviews(): Promise<ReviewItem[]> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.get<ReviewItem[]>('/reviews');
      return data;
    }
    return simulateDemoLatency(
      DEMO_REVIEWS.filter((r) => r.targetType === 'platform'),
      100
    );
  },
};
