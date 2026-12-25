import axios from 'axios';
import { envConfig } from '../config/env';

export const apiClient = axios.create({
  baseURL: envConfig.apiBaseUrl || '/api',
  timeout: envConfig.apiTimeoutMs,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('pb_auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Unable to connect to diagnostic service. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export const simulateDemoLatency = <T>(data: T, ms = 180): Promise<T> =>
  new Promise((resolve) => {
    window.setTimeout(() => resolve(data), ms);
  });
