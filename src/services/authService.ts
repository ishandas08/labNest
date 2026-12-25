import { envConfig, isLiveApiEnabled } from '../config/env';
import type { CustomerLocation, CustomerProfile } from '../types';
import { apiClient, simulateDemoLatency } from './api';
import { readDemoStorage, writeDemoStorage } from '../utils/storage';
import { DEFAULT_LOCATION } from '../data/demoLocations';

const AUTH_STORAGE_KEY = 'pb_demo_customer_v1';

export interface SendOtpResponse {
  success: boolean;
  message: string;
  demoOtpHint?: string;
}

export interface VerifyOtpPayload {
  mobile: string;
  otp: string;
  name?: string;
  location?: CustomerLocation;
}

export const authService = {
  async sendOtp(mobile: string): Promise<SendOtpResponse> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.post<SendOtpResponse>('/auth/send-otp', { mobile });
      return data;
    }
    return simulateDemoLatency({
      success: true,
      message: `Demo OTP sent to +91 ${mobile}`,
      demoOtpHint: envConfig.demoOtpCode,
    });
  },

  async verifyOtpAndRegister(payload: VerifyOtpPayload): Promise<CustomerProfile> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.post<CustomerProfile>('/auth/verify-otp', payload);
      return data;
    }

    if (payload.otp.trim() !== envConfig.demoOtpCode) {
      throw new Error(`Invalid OTP. For demo verification, please enter ${envConfig.demoOtpCode}.`);
    }

    const existing = readDemoStorage<CustomerProfile | null>(AUTH_STORAGE_KEY, null);
    const savedLocation = payload.location || existing?.savedLocations[0] || DEFAULT_LOCATION;

    const profile: CustomerProfile = {
      id: existing?.id || `cust-${payload.mobile}`,
      name: payload.name?.trim() || existing?.name || 'Guest Patient',
      mobile: payload.mobile,
      email: existing?.email || '',
      age: existing?.age,
      gender: existing?.gender,
      isVerified: true,
      savedLocations: [
        savedLocation,
        ...(existing?.savedLocations.filter((l) => l.id !== savedLocation.id) || []),
      ].slice(0, 4),
    };

    writeDemoStorage(AUTH_STORAGE_KEY, profile);
    return simulateDemoLatency(profile);
  },

  async updateProfile(profile: CustomerProfile): Promise<CustomerProfile> {
    if (isLiveApiEnabled()) {
      const { data } = await apiClient.put<CustomerProfile>('/auth/profile', profile);
      return data;
    }
    writeDemoStorage(AUTH_STORAGE_KEY, profile);
    return simulateDemoLatency(profile, 120);
  },

  getStoredDemoProfile(): CustomerProfile | null {
    return readDemoStorage<CustomerProfile | null>(AUTH_STORAGE_KEY, null);
  },

  logout(): void {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.localStorage.removeItem('pb_auth_token');
  },
};
