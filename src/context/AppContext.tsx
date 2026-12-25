import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEMO_CENTRES } from '../data/demoCentres';
import { DEMO_COLLECTORS } from '../data/demoCollectors';
import { DEFAULT_LOCATION } from '../data/demoLocations';
import { DEMO_TESTS } from '../data/demoTests';
import { authService } from '../services/authService';
import type {
  CollectionMethod,
  CustomerLocation,
  CustomerProfile,
  DiagnosticCentre,
  DynamicPricingQuote,
  PathologyTest,
  ReportDeliveryPreference,
  SampleCollector,
  ToastMessage,
  ToastType,
  UploadedPrescription,
} from '../types';
import { generateUpcomingDates } from '../utils/formatters';
import { calculateDynamicPricingQuote, evaluateCouponDiscount } from '../utils/pricing';
import { readDemoStorage, writeDemoStorage } from '../utils/storage';

const LOCATION_KEY = 'pb_demo_location_v1';
const CART_KEY = 'pb_demo_cart_v1';
const DRAFT_KEY = 'pb_demo_draft_v1';

interface PersistedDraft {
  collectionMethod: CollectionMethod;
  selectedCollectorId: string | null;
  selectedCentreId: string | null;
  processingLabId: string | null;
  customerMessage: string;
  prescription: UploadedPrescription | null;
  reportDelivery: ReportDeliveryPreference;
  appointmentDate: string;
  appointmentSlot: string;
  couponCode: string;
}

interface AppContextValue {
  customer: CustomerProfile | null;
  location: CustomerLocation;
  selectedTests: PathologyTest[];
  collectionMethod: CollectionMethod;
  selectedCollector: SampleCollector | null;
  selectedCentre: DiagnosticCentre | null;
  processingLab: DiagnosticCentre | null;
  customerMessage: string;
  prescription: UploadedPrescription | null;
  reportDelivery: ReportDeliveryPreference;
  appointmentDate: string;
  appointmentSlot: string;
  couponCode: string;
  pricingQuote: DynamicPricingQuote;
  toasts: ToastMessage[];
  isLocationModalOpen: boolean;
  isAuthModalOpen: boolean;
  openLocationModal: () => void;
  closeLocationModal: () => void;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  setLocation: (loc: CustomerLocation) => void;
  loginCustomer: (profile: CustomerProfile) => void;
  logoutCustomer: () => void;
  updateCustomer: (profile: CustomerProfile) => void;
  addTest: (test: PathologyTest) => void;
  removeTest: (testId: string) => void;
  toggleTest: (test: PathologyTest) => void;
  addMultipleTestsByIds: (testIds: string[]) => void;
  clearCart: () => void;
  isTestInCart: (testId: string) => boolean;
  setCollectionMethod: (method: CollectionMethod) => void;
  selectCollector: (collector: SampleCollector, date?: string, slot?: string) => void;
  selectCentre: (centre: DiagnosticCentre, date?: string, slot?: string) => void;
  selectProcessingLab: (lab: DiagnosticCentre) => void;
  setCustomerMessage: (message: string) => void;
  setPrescription: (rx: UploadedPrescription | null) => void;
  setReportDelivery: (pref: ReportDeliveryPreference) => void;
  setAppointment: (date: string, slot: string) => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  clearCoupon: () => void;
  resetBookingProvider: () => void;
  showToast: (type: ToastType, title: string, description?: string) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const UPCOMING_DATES = generateUpcomingDates(6);

const DEFAULT_DRAFT: PersistedDraft = {
  collectionMethod: 'home',
  selectedCollectorId: null,
  selectedCentreId: null,
  processingLabId: null,
  customerMessage: '',
  prescription: null,
  reportDelivery: {
    channel: 'both',
    whatsappNumber: '',
    emailId: '',
  },
  appointmentDate: UPCOMING_DATES[0],
  appointmentSlot: '07:30 AM - 08:30 AM',
  couponCode: '',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customer, setCustomer] = useState<CustomerProfile | null>(() =>
    authService.getStoredDemoProfile()
  );
  const [location, setLocationState] = useState<CustomerLocation>(() =>
    readDemoStorage<CustomerLocation>(LOCATION_KEY, DEFAULT_LOCATION)
  );
  const [selectedTests, setSelectedTests] = useState<PathologyTest[]>(() =>
    readDemoStorage<PathologyTest[]>(CART_KEY, [DEMO_TESTS[0]])
  );
  const [draft, setDraft] = useState<PersistedDraft>(() => ({
    ...DEFAULT_DRAFT,
    ...readDemoStorage<Partial<PersistedDraft>>(DRAFT_KEY, DEFAULT_DRAFT),
  }));

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    writeDemoStorage(LOCATION_KEY, location);
  }, [location]);

  useEffect(() => {
    writeDemoStorage(CART_KEY, selectedTests);
  }, [selectedTests]);

  useEffect(() => {
    writeDemoStorage(DRAFT_KEY, draft);
  }, [draft]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastType, title: string, description?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const selectedCollector = useMemo(
    () => DEMO_COLLECTORS.find((c) => c.id === draft.selectedCollectorId) || null,
    [draft.selectedCollectorId]
  );

  const selectedCentre = useMemo(
    () => DEMO_CENTRES.find((c) => c.id === draft.selectedCentreId) || null,
    [draft.selectedCentreId]
  );

  const processingLab = useMemo(
    () => DEMO_CENTRES.find((c) => c.id === draft.processingLabId) || null,
    [draft.processingLabId]
  );

  const pricingQuote = useMemo(
    () =>
      calculateDynamicPricingQuote({
        tests: selectedTests,
        collectionMethod: draft.collectionMethod,
        collector: selectedCollector,
        centre: selectedCentre,
        couponCode: draft.couponCode,
        pricingSource: 'demo',
      }),
    [selectedTests, draft.collectionMethod, selectedCollector, selectedCentre, draft.couponCode]
  );

  const setLocation = useCallback(
    (loc: CustomerLocation) => {
      setLocationState(loc);
      showToast('success', 'Location Updated', `${loc.area}, ${loc.city} (${loc.pinCode})`);
    },
    [showToast]
  );

  const loginCustomer = useCallback(
    (profile: CustomerProfile) => {
      setCustomer(profile);
      if (profile.savedLocations[0]) {
        setLocationState(profile.savedLocations[0]);
      }
      setDraft((prev) => ({
        ...prev,
        reportDelivery: {
          ...prev.reportDelivery,
          whatsappNumber: prev.reportDelivery.whatsappNumber || profile.mobile,
          emailId: prev.reportDelivery.emailId || profile.email || '',
        },
      }));
      showToast('success', 'Mobile Verified', `Signed in as ${profile.name}`);
    },
    [showToast]
  );

  const logoutCustomer = useCallback(() => {
    authService.logout();
    setCustomer(null);
    showToast('info', 'Logged Out', 'Your demo session has been cleared.');
  }, [showToast]);

  const updateCustomer = useCallback((profile: CustomerProfile) => {
    setCustomer(profile);
  }, []);

  const addTest = useCallback(
    (test: PathologyTest) => {
      setSelectedTests((prev) => {
        if (prev.some((t) => t.id === test.id)) {
          return prev;
        }
        showToast('success', 'Added to Booking Cart', test.name);
        return [...prev, test];
      });
    },
    [showToast]
  );

  const removeTest = useCallback(
    (testId: string) => {
      setSelectedTests((prev) => {
        const target = prev.find((t) => t.id === testId);
        if (target) {
          showToast('info', 'Removed from Cart', target.name);
        }
        return prev.filter((t) => t.id !== testId);
      });
    },
    [showToast]
  );

  const toggleTest = useCallback(
    (test: PathologyTest) => {
      setSelectedTests((prev) => {
        const exists = prev.some((t) => t.id === test.id);
        if (exists) {
          showToast('info', 'Removed from Cart', test.name);
          return prev.filter((t) => t.id !== test.id);
        }
        showToast('success', 'Added to Booking Cart', test.name);
        return [...prev, test];
      });
    },
    [showToast]
  );

  const addMultipleTestsByIds = useCallback(
    (testIds: string[]) => {
      const matched = DEMO_TESTS.filter((t) => testIds.includes(t.id));
      if (matched.length === 0) return;
      setSelectedTests((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const additions = matched.filter((t) => !existingIds.has(t.id));
        if (additions.length === 0) {
          showToast('info', 'Already in Cart', 'All tests in this package are already selected.');
          return prev;
        }
        showToast(
          'success',
          `Added ${additions.length} Test${additions.length > 1 ? 's' : ''}`,
          'Package tests added to your booking cart.'
        );
        return [...prev, ...additions];
      });
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setSelectedTests([]);
    setDraft((prev) => ({
      ...prev,
      selectedCollectorId: null,
      selectedCentreId: null,
      processingLabId: null,
      customerMessage: '',
      prescription: null,
      couponCode: '',
    }));
  }, []);

  const isTestInCart = useCallback(
    (testId: string) => selectedTests.some((t) => t.id === testId),
    [selectedTests]
  );

  const setCollectionMethod = useCallback((method: CollectionMethod) => {
    setDraft((prev) => ({ ...prev, collectionMethod: method }));
  }, []);

  const selectCollector = useCallback(
    (collector: SampleCollector, date?: string, slot?: string) => {
      const firstOpenSlot =
        slot ||
        collector.availableSlots.find((s) => s.available)?.label ||
        '07:30 AM - 08:30 AM';
      setDraft((prev) => ({
        ...prev,
        collectionMethod: 'home',
        selectedCollectorId: collector.id,
        appointmentDate: date || collector.nextAvailableDate || prev.appointmentDate,
        appointmentSlot: firstOpenSlot,
      }));
      showToast('success', 'Collector Selected', `${collector.name} • Choose processing laboratory next`);
    },
    [showToast]
  );

  const selectCentre = useCallback(
    (centre: DiagnosticCentre, date?: string, slot?: string) => {
      const firstOpenSlot =
        slot ||
        centre.availableSlots.find((s) => s.available)?.label ||
        '08:30 AM - 09:30 AM';
      setDraft((prev) => ({
        ...prev,
        collectionMethod: 'centre',
        selectedCentreId: centre.id,
        appointmentDate: date || centre.availableDates[0] || prev.appointmentDate,
        appointmentSlot: firstOpenSlot,
      }));
      showToast('success', 'Diagnostic Centre Selected', `${centre.name} • Pricing updated`);
    },
    [showToast]
  );

  const selectProcessingLab = useCallback(
    (lab: DiagnosticCentre) => {
      setDraft((prev) => ({ ...prev, processingLabId: lab.id }));
      showToast('success', 'Laboratory Selected', `Samples will be tested at ${lab.name}`);
    },
    [showToast]
  );

  const setCustomerMessage = useCallback((message: string) => {
    setDraft((prev) => ({ ...prev, customerMessage: message }));
  }, []);

  const setPrescription = useCallback(
    (rx: UploadedPrescription | null) => {
      setDraft((prev) => ({ ...prev, prescription: rx }));
      if (rx) {
        showToast('success', 'Prescription Uploaded', rx.fileName);
      }
    },
    [showToast]
  );

  const setReportDelivery = useCallback((pref: ReportDeliveryPreference) => {
    setDraft((prev) => ({ ...prev, reportDelivery: pref }));
  }, []);

  const setAppointment = useCallback((date: string, slot: string) => {
    setDraft((prev) => ({ ...prev, appointmentDate: date, appointmentSlot: slot }));
  }, []);

  const applyCoupon = useCallback(
    (code: string) => {
      const res = evaluateCouponDiscount(code, pricingQuote.testsSubtotal);
      if (res.error) {
        return { ok: false, message: res.error };
      }
      const normalized = code.trim().toUpperCase();
      setDraft((prev) => ({ ...prev, couponCode: normalized }));
      showToast('success', 'Coupon Applied', `${normalized} saved ₹${res.discount}!`);
      return { ok: true, message: `Coupon ${normalized} applied! You save ₹${res.discount}.` };
    },
    [pricingQuote.testsSubtotal, showToast]
  );

  const clearCoupon = useCallback(() => {
    setDraft((prev) => ({ ...prev, couponCode: '' }));
  }, []);

  const resetBookingProvider = useCallback(() => {
    setDraft((prev) => ({
      ...prev,
      selectedCollectorId: null,
      selectedCentreId: null,
      processingLabId: null,
      couponCode: '',
    }));
  }, []);

  return (
    <AppContext.Provider
      value={{
        customer,
        location,
        selectedTests,
        collectionMethod: draft.collectionMethod,
        selectedCollector,
        selectedCentre,
        processingLab,
        customerMessage: draft.customerMessage,
        prescription: draft.prescription,
        reportDelivery: draft.reportDelivery,
        appointmentDate: draft.appointmentDate,
        appointmentSlot: draft.appointmentSlot,
        couponCode: draft.couponCode,
        pricingQuote,
        toasts,
        isLocationModalOpen,
        isAuthModalOpen,
        openLocationModal: () => setIsLocationModalOpen(true),
        closeLocationModal: () => setIsLocationModalOpen(false),
        openAuthModal: () => setIsAuthModalOpen(true),
        closeAuthModal: () => setIsAuthModalOpen(false),
        setLocation,
        loginCustomer,
        logoutCustomer,
        updateCustomer,
        addTest,
        removeTest,
        toggleTest,
        addMultipleTestsByIds,
        clearCart,
        isTestInCart,
        setCollectionMethod,
        selectCollector,
        selectCentre,
        selectProcessingLab,
        setCustomerMessage,
        setPrescription,
        setReportDelivery,
        setAppointment,
        applyCoupon,
        clearCoupon,
        resetBookingProvider,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
