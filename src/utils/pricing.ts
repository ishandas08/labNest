import type {
  CollectionMethod,
  CouponDefinition,
  DiagnosticCentre,
  DynamicPricingQuote,
  PathologyTest,
  PricingBreakdownItem,
  SampleCollector,
} from '../types';

export const DEMO_COUPONS: CouponDefinition[] = [
  {
    code: 'HEALTH15',
    label: '15% OFF on Lab Tests',
    description: 'Get 15% instant discount up to ₹400 on orders above ₹500',
    discountType: 'percent',
    value: 15,
    maxDiscount: 400,
    minOrderAmount: 500,
  },
  {
    code: 'FIRST100',
    label: 'Flat ₹100 OFF',
    description: 'Flat ₹100 off on your booking above ₹400',
    discountType: 'flat',
    value: 100,
    minOrderAmount: 400,
  },
  {
    code: 'CARE20',
    label: '20% OFF Full Body & Profiles',
    description: 'Save 20% up to ₹600 on orders above ₹1,200',
    discountType: 'percent',
    value: 20,
    maxDiscount: 600,
    minOrderAmount: 1200,
  },
];

/**
 * Computes test price for a specific collector or diagnostic centre.
 * Uses explicit provider price map when available, otherwise applies provider priceFactor cleanly.
 */
export function getProviderTestPrice(
  test: PathologyTest,
  provider: SampleCollector | DiagnosticCentre | null | undefined
): number {
  if (!provider) {
    return test.baseDiscountedPrice;
  }
  const explicitPrice = provider.testPricing[test.id];
  if (typeof explicitPrice === 'number') {
    return explicitPrice;
  }
  return Math.round((test.baseDiscountedPrice * provider.priceFactor) / 10) * 10;
}

export function evaluateCouponDiscount(
  couponCode: string | undefined,
  testsSubtotal: number
): { discount: number; appliedCoupon?: CouponDefinition; error?: string } {
  if (!couponCode || !couponCode.trim()) {
    return { discount: 0 };
  }
  const normalized = couponCode.trim().toUpperCase();
  const coupon = DEMO_COUPONS.find((c) => c.code === normalized);
  if (!coupon) {
    return { discount: 0, error: 'Invalid coupon code. Try HEALTH15, FIRST100, or CARE20.' };
  }
  if (testsSubtotal < coupon.minOrderAmount) {
    return {
      discount: 0,
      error: `Minimum test subtotal of ₹${coupon.minOrderAmount} required for ${coupon.code}.`,
    };
  }
  let discount =
    coupon.discountType === 'percent'
      ? Math.round((testsSubtotal * coupon.value) / 100)
      : coupon.value;
  if (coupon.maxDiscount) {
    discount = Math.min(discount, coupon.maxDiscount);
  }
  discount = Math.min(discount, testsSubtotal);
  return { discount, appliedCoupon: coupon };
}

export interface CalculateDynamicQuoteParams {
  tests: PathologyTest[];
  collectionMethod: CollectionMethod;
  collector?: SampleCollector | null;
  centre?: DiagnosticCentre | null;
  couponCode?: string;
  pricingSource?: 'demo' | 'api';
}

/**
 * Centralized dynamic pricing engine:
 * Final Price = Test Price + Collection Charges + Additional Charges - Discounts
 */
export function calculateDynamicPricingQuote({
  tests,
  collectionMethod,
  collector,
  centre,
  couponCode,
  pricingSource = 'demo',
}: CalculateDynamicQuoteParams): DynamicPricingQuote {
  const activeProvider = collectionMethod === 'home' ? collector : centre;

  const items: PricingBreakdownItem[] = tests.map((test) => ({
    testId: test.id,
    testName: test.name,
    baseOriginalPrice: test.baseOriginalPrice,
    providerPrice: getProviderTestPrice(test, activeProvider),
  }));

  const testsSubtotal = items.reduce((sum, item) => sum + item.providerPrice, 0);
  const originalSubtotal = items.reduce((sum, item) => sum + item.baseOriginalPrice, 0);

  let collectionCharges = 0;
  if (collectionMethod === 'home' && tests.length > 0) {
    if (collector) {
      const freeThreshold = collector.freeCollectionAbove ?? 1500;
      collectionCharges = testsSubtotal >= freeThreshold ? 0 : collector.collectionCharge;
    } else {
      collectionCharges = testsSubtotal >= 1500 ? 0 : 99;
    }
  }

  // Sterile home kit / bio-safety consumables fee only when home collection has < ₹600 order
  const additionalCharges =
    collectionMethod === 'home' && tests.length > 0 && testsSubtotal < 600 ? 25 : 0;

  const { discount: couponDiscount, appliedCoupon } = evaluateCouponDiscount(
    couponCode,
    testsSubtotal
  );

  const providerSavings = Math.max(0, originalSubtotal - testsSubtotal);
  const finalPayable = Math.max(
    0,
    testsSubtotal + collectionCharges + additionalCharges - couponDiscount
  );

  return {
    items,
    testsSubtotal,
    collectionCharges,
    additionalCharges,
    providerSavings,
    couponDiscount,
    couponCode: appliedCoupon?.code,
    finalPayable,
    pricingSource,
    disclaimer:
      pricingSource === 'demo'
        ? 'Displayed prices are illustrative demo estimates and will sync with live partner tariffs upon backend API integration.'
        : 'Live verified diagnostic pricing.',
  };
}
