export type CollectionMethod = 'home' | 'centre';

export type BookingStatus = 'upcoming' | 'sample_collected' | 'processing' | 'completed' | 'cancelled';

export type ReportDeliveryChannel = 'whatsapp' | 'email' | 'both';

export interface UploadedPrescription {
  id: string;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  uploadedAt: string;
  previewDataUrl?: string;
}

export interface ReportDeliveryPreference {
  channel: ReportDeliveryChannel;
  whatsappNumber: string;
  emailId: string;
}

export interface ReportDispatchLog {
  channel: 'whatsapp' | 'email';
  destination: string;
  sentAt: string;
}

export interface CustomerLocation {
  id: string;
  city: string;
  area: string;
  pinCode: string;
  fullAddress?: string;
  landmark?: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  isVerified: boolean;
  savedLocations: CustomerLocation[];
}

export interface TestParameter {
  name: string;
  unit?: string;
  referenceRange?: string;
}

export interface PathologyTest {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  category: string;
  description: string;
  sampleType: string;
  fastingRequired: boolean;
  fastingHours?: number;
  preparationInstructions: string[];
  parametersCount: number;
  parameters: TestParameter[];
  reportDeliveryHours: number;
  reportDeliveryLabel: string;
  baseOriginalPrice: number;
  baseDiscountedPrice: number;
  isPopular: boolean;
  popularityScore: number;
  availableForHome: boolean;
  availableForCentre: boolean;
  recommendedFor: string[];
  imageUrl: string;
  tags: string[];
}

export interface HealthPackage {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  includedTestIds: string[];
  parametersCount: number;
  originalPrice: number;
  discountedPrice: number;
  reportDeliveryLabel: string;
  fastingRequired: boolean;
  idealFor: string;
  badge?: string;
  imageUrl: string;
}

export interface ReviewItem {
  id: string;
  targetType: 'collector' | 'centre' | 'platform';
  targetId: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
  verifiedBooking: boolean;
  testName?: string;
}

export interface TimeSlot {
  id: string;
  label: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
  available: boolean;
}

export interface SampleCollector {
  id: string;
  name: string;
  photoUrl: string;
  experienceYears: number;
  qualification: string;
  bio: string;
  languages: string[];
  rating: number;
  reviewCount: number;
  serviceableCities: string[];
  serviceableAreas: string[];
  serviceablePinPrefixes: string[];
  collectionCharge: number;
  freeCollectionAbove?: number;
  nextAvailableDate: string;
  availableDates: string[];
  availableSlots: TimeSlot[];
  /** Provider-specific test prices keyed by testId */
  testPricing: Record<string, number>;
  /** Fallback multiplier against baseDiscountedPrice if testId is not explicitly mapped */
  priceFactor: number;
  verifiedBadge: boolean;
  completedCollections: number;
  isDemoData: boolean;
}

export interface DiagnosticCentre {
  id: string;
  name: string;
  photoUrl: string;
  galleryUrls: string[];
  city: string;
  area: string;
  pinCode: string;
  address: string;
  distanceKm: number;
  coordinates: { lat: number; lng: number };
  rating: number;
  reviewCount: number;
  accreditation: string[];
  openingHours: string;
  isOpenNow: boolean;
  availableTestIds: string[];
  availableDates: string[];
  availableSlots: TimeSlot[];
  /** Centre-specific test prices keyed by testId */
  testPricing: Record<string, number>;
  /** Fallback multiplier against baseDiscountedPrice if testId is not explicitly mapped */
  priceFactor: number;
  facilities: string[];
  isDemoData: boolean;
}

export interface PricingBreakdownItem {
  testId: string;
  testName: string;
  baseOriginalPrice: number;
  providerPrice: number;
}

export interface DynamicPricingQuote {
  items: PricingBreakdownItem[];
  testsSubtotal: number;
  collectionCharges: number;
  additionalCharges: number;
  providerSavings: number;
  couponDiscount: number;
  couponCode?: string;
  finalPayable: number;
  pricingSource: 'demo' | 'api';
  disclaimer: string;
}

export interface BookingDraft {
  selectedTests: PathologyTest[];
  collectionMethod: CollectionMethod;
  selectedCollectorId: string | null;
  selectedCentreId: string | null;
  appointmentDate: string;
  appointmentSlot: string;
  couponCode: string;
  patientName: string;
  patientAge: string;
  patientGender: 'Male' | 'Female' | 'Other';
  patientMobile: string;
  patientAddress: string;
  notes?: string;
}

export interface BookingRecord {
  id: string;
  bookingCode: string;
  createdAt: string;
  status: BookingStatus;
  patientName: string;
  patientMobile: string;
  location: CustomerLocation;
  tests: {
    testId: string;
    testName: string;
    price: number;
    reportDeliveryLabel: string;
  }[];
  collectionMethod: CollectionMethod;
  providerId: string;
  providerName: string;
  providerSubtitle: string;
  processingLabId?: string;
  processingLabName?: string;
  processingLabAddress?: string;
  customerMessage?: string;
  prescription?: UploadedPrescription | null;
  reportDelivery?: ReportDeliveryPreference;
  reportDispatchedTo?: ReportDispatchLog[];
  appointmentDate: string;
  appointmentSlot: string;
  pricing: {
    testsSubtotal: number;
    collectionCharges: number;
    additionalCharges: number;
    discount: number;
    couponCode?: string;
    finalPayable: number;
  };
  pricingSource: 'demo' | 'api';
  reportAvailable: boolean;
  invoiceNumber: string;
}

export interface CouponDefinition {
  code: string;
  label: string;
  description: string;
  discountType: 'percent' | 'flat';
  value: number;
  maxDiscount?: number;
  minOrderAmount: number;
}

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}
