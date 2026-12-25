import { isLiveApiEnabled } from '../config/env';
import { DEMO_COLLECTORS } from '../data/demoCollectors';
import { DEMO_REVIEWS } from '../data/demoReviews';
import type { CustomerLocation, PathologyTest, ReviewItem, SampleCollector } from '../types';
import { getProviderTestPrice } from '../utils/pricing';
import { apiClient, simulateDemoLatency } from './api';

export type CollectorSortBy = 'highest_rated' | 'lowest_price' | 'most_experienced' | 'earliest_available';

export interface CollectorAvailabilityQuery {
  location: CustomerLocation;
  selectedTests: PathologyTest[];
  sortBy?: CollectorSortBy;
}

export const collectorService = {
  async getAvailableCollectors({
    location,
    selectedTests,
    sortBy = 'highest_rated',
  }: CollectorAvailabilityQuery): Promise<SampleCollector[]> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.get<SampleCollector[]>('/collectors/availability', {
        params: {
          city: location.city,
          area: location.area,
          pinCode: location.pinCode,
          testIds: selectedTests.map((t) => t.id).join(','),
          sortBy,
        },
      });
      return data;
    }

    const pinPrefix = location.pinCode.slice(0, 3);
    const cityMatches = DEMO_COLLECTORS.filter(
      (c) =>
        c.serviceableCities.some((city) => city.toLowerCase() === location.city.toLowerCase()) ||
        c.serviceablePinPrefixes.includes(pinPrefix)
    );

    const list = [...(cityMatches.length > 0 ? cityMatches : DEMO_COLLECTORS)];

    const getBundleTotal = (collector: SampleCollector) => {
      if (selectedTests.length === 0) {
        return collector.testPricing['test-cbc'] ?? 450;
      }
      const subtotal = selectedTests.reduce(
        (sum, test) => sum + getProviderTestPrice(test, collector),
        0
      );
      const freeThreshold = collector.freeCollectionAbove ?? 1500;
      const charge = subtotal >= freeThreshold ? 0 : collector.collectionCharge;
      return subtotal + charge;
    };

    switch (sortBy) {
      case 'lowest_price':
        list.sort((a, b) => getBundleTotal(a) - getBundleTotal(b));
        break;
      case 'most_experienced':
        list.sort((a, b) => b.experienceYears - a.experienceYears);
        break;
      case 'earliest_available':
        list.sort((a, b) => a.nextAvailableDate.localeCompare(b.nextAvailableDate));
        break;
      case 'highest_rated':
      default:
        list.sort((a, b) => b.rating - a.rating);
        break;
    }

    return simulateDemoLatency(list, 150);
  },

  async getCollectorById(id: string): Promise<SampleCollector | null> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.get<SampleCollector>(`/collectors/${id}`);
      return data;
    }
    return simulateDemoLatency(DEMO_COLLECTORS.find((c) => c.id === id) || null, 80);
  },

  async getCollectorReviews(collectorId: string): Promise<ReviewItem[]> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.get<ReviewItem[]>(`/collectors/${collectorId}/reviews`);
      return data;
    }
    return simulateDemoLatency(
      DEMO_REVIEWS.filter((r) => r.targetType === 'collector' && r.targetId === collectorId),
      80
    );
  },
};
