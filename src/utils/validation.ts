export function isValidIndianMobile(mobile: string): boolean {
  const cleaned = mobile.replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(cleaned);
}

export function normalizeMobile(mobile: string): string {
  return mobile.replace(/\D/g, '').slice(0, 10);
}

export function isValidPinCode(pin: string): boolean {
  return /^[1-9]\d{5}$/.test(pin.trim());
}

export function isValidEmail(email: string): boolean {
  if (!email.trim()) return true; // optional field
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
