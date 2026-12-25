import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import type { DiagnosticCentre, PathologyTest, SampleCollector } from '../types';
import { calculateDynamicPricingQuote, getProviderTestPrice } from '../utils/pricing';

export function useBookingPricing() {
  const {
    selectedTests,
    collectionMethod,
    selectedCollector,
    selectedCentre,
    couponCode,
    pricingQuote,
  } = useApp();

  const estimateForCollector = useMemo(
    () => (collector: SampleCollector, tests: PathologyTest[] = selectedTests) =>
      calculateDynamicPricingQuote({
        tests,
        collectionMethod: 'home',
        collector,
        couponCode,
        pricingSource: 'demo',
      }),
    [selectedTests, couponCode]
  );

  const estimateForCentre = useMemo(
    () => (centre: DiagnosticCentre, tests: PathologyTest[] = selectedTests) =>
      calculateDynamicPricingQuote({
        tests,
        collectionMethod: 'centre',
        centre,
        couponCode,
        pricingSource: 'demo',
      }),
    [selectedTests, couponCode]
  );

  return {
    selectedTests,
    collectionMethod,
    selectedCollector,
    selectedCentre,
    pricingQuote,
    estimateForCollector,
    estimateForCentre,
    getProviderTestPrice,
  };
}
