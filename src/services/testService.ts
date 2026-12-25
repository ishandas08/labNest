import { isLiveApiEnabled } from '../config/env';
import { CITY_PRESETS, type CityPreset } from '../data/demoLocations';
import { DEMO_TESTS } from '../data/demoTests';
import type { HealthPackage, PathologyTest } from '../types';
import { DEMO_PACKAGES } from '../data/demoTests';
import { apiClient, simulateDemoLatency } from './api';

export interface TestQueryFilters {
  search?: string;
  category?: string;
  maxPrice?: number;
  collectionMode?: 'all' | 'home' | 'centre';
  fastingFilter?: 'all' | 'fasting' | 'non-fasting';
  sortBy?: 'popularity' | 'price_asc' | 'price_desc' | 'fastest_report';
}

export const testService = {
  async getTests(filters?: TestQueryFilters): Promise<PathologyTest[]> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.get<PathologyTest[]>('/tests', { params: filters });
      return data;
    }

    let list = [...DEMO_TESTS];

    if (filters?.search?.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.shortName.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    if (filters?.category && filters.category !== 'All Categories') {
      list = list.filter((t) => t.category === filters.category);
    }

    if (typeof filters?.maxPrice === 'number') {
      list = list.filter((t) => t.baseDiscountedPrice <= filters.maxPrice!);
    }

    if (filters?.collectionMode === 'home') {
      list = list.filter((t) => t.availableForHome);
    } else if (filters?.collectionMode === 'centre') {
      list = list.filter((t) => t.availableForCentre);
    }

    if (filters?.fastingFilter === 'fasting') {
      list = list.filter((t) => t.fastingRequired);
    } else if (filters?.fastingFilter === 'non-fasting') {
      list = list.filter((t) => !t.fastingRequired);
    }

    switch (filters?.sortBy) {
      case 'price_asc':
        list.sort((a, b) => a.baseDiscountedPrice - b.baseDiscountedPrice);
        break;
      case 'price_desc':
        list.sort((a, b) => b.baseDiscountedPrice - a.baseDiscountedPrice);
        break;
      case 'fastest_report':
        list.sort((a, b) => a.reportDeliveryHours - b.reportDeliveryHours);
        break;
      case 'popularity':
      default:
        list.sort((a, b) => b.popularityScore - a.popularityScore);
        break;
    }

    return simulateDemoLatency(list, 140);
  },

  async getTestById(idOrSlug: string): Promise<PathologyTest | null> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.get<PathologyTest>(`/tests/${idOrSlug}`);
      return data;
    }
    const found = DEMO_TESTS.find((t) => t.id === idOrSlug || t.slug === idOrSlug) || null;
    return simulateDemoLatency(found, 100);
  },

  async getPackages(): Promise<HealthPackage[]> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.get<HealthPackage[]>('/packages');
      return data;
    }
    return simulateDemoLatency(DEMO_PACKAGES, 100);
  },

  async searchLocations(query: string): Promise<CityPreset[]> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.get<CityPreset[]>('/locations/search', {
        params: { q: query },
      });
      return data;
    }
    const q = query.trim().toLowerCase();
    if (!q) return CITY_PRESETS;
    return CITY_PRESETS.map((city) => ({
      city: city.city,
      areas: city.areas.filter(
        (a) =>
          city.city.toLowerCase().includes(q) ||
          a.area.toLowerCase().includes(q) ||
          a.pinCode.includes(q)
      ),
    })).filter((c) => c.areas.length > 0 || c.city.toLowerCase().includes(q));
  },
};
