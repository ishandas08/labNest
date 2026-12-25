export const envConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '',
  useDemoData: import.meta.env.VITE_USE_DEMO_DATA !== 'false',
  apiTimeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS || 12000),
  demoOtpCode: '123456',
} as const;

export const isLiveApiEnabled = (): boolean => Boolean(envConfig.apiBaseUrl && !envConfig.useDemoData);
