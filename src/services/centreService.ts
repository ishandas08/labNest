import { isLiveApiEnabled } from '../config/env';
import { DEMO_CENTRES } from '../data/demoCentres';
import { DEMO_REVIEWS } from '../data/demoReviews';
import type { CustomerLocation, DiagnosticCentre, PathologyTest, ReviewItem } from '../types';
import { getProviderTestPrice } from '../utils/pricing';
import { apiClient, simulateDemoLatency } from './api';

export type CentreSortBy = 'nearest' | 'lowest_price' | 'highest_rated';

export interface CentreAvailabilityQuery {
  location: CustomerLocation;
  selectedTests: PathologyTest[];
  sortBy?: CentreSortBy;
}

export const centreService = {
  async getAvailableCentres({
    location,
    selectedTests,
    sortBy = 'nearest',
  }: CentreAvailabilityQuery): Promise<DiagnosticCentre[]> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.get<DiagnosticCentre[]>('/centres/availability', {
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

    const cityMatches = DEMO_CENTRES.filter(
      (c) => c.city.toLowerCase() === location.city.toLowerCase()
    );

    const list = [...(cityMatches.length > 0 ? cityMatches : DEMO_CENTRES)].map((centre) => {
      // Adjust distance dynamically if customer is in the exact area or pin
      const sameArea = centre.area.toLowerCase() === location.area.toLowerCase();
      const sameCity = centre.city.toLowerCase() === location.city.toLowerCase();
      const adjustedDistance = sameArea
        ? Math.min(centre.distanceKm, 1.2)
        : sameCity
          ? centre.distanceKm
          : Number((centre.distanceKm + 6.4).toFixed(1));
      return { ...centre, distanceKm: adjustedDistance };
    });

    const getBundleTotal = (centre: DiagnosticCentre) => {
      if (selectedTests.length === 0) {
        return centre.testPricing['test-cbc'] ?? 320;
      }
      return selectedTests.reduce((sum, test) => sum + getProviderTestPrice(test, centre), 0);
    };

    switch (sortBy) {
      case 'lowest_price':
        list.sort((a, b) => getBundleTotal(a) - getBundleTotal(b));
        break;
      case 'highest_rated':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'nearest':
      default:
        list.sort((a, b) => a.distanceKm - b.distanceKm);
        break;
    }

    return simulateDemoLatency(list, 150);
  },

  async getCentreById(id: string): Promise<DiagnosticCentre | null> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.get<DiagnosticCentre>(`/centres/${id}`);
      return data;
    }
    return simulateDemoLatency(DEMO_CENTRES.find((c) => c.id === id) || null, 80);
  },

  async getCentreReviews(centreId: string): Promise<ReviewItem[]> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.get<ReviewItem[]>(`/centres/${centreId}/reviews`);
      return data;
    }
    return simulateDemoLatency(
      DEMO_REVIEWS.filter((r) => r.targetType === 'centre' && r.targetId === centreId),
      80
    );
  },
};
