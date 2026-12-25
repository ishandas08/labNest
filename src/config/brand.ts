export const brandConfig = {
  name: import.meta.env.VITE_BRAND_NAME || 'LabNest',
  shortName: import.meta.env.VITE_BRAND_SHORT_NAME || 'LabNest',
  tagline: 'Trusted Diagnostic Services at Your Doorstep',
  description:
    'NABL & CAP accredited diagnostic labs, verified phlebotomists, transparent dynamic pricing, and rapid digital pathology reports.',
  supportPhone: '+91 1800-120-4824',
  supportEmail: 'care@pathologybooking.example',
  headquarters: '4th Floor, HealthTech Tower, Indiranagar, Bengaluru 560038',
  workingHours: 'Mon - Sun: 6:00 AM - 10:00 PM',
  colors: {
    primary: '#0E9AA7',
    secondary: '#E6F6F7',
    background: '#FFFFFF',
    text: '#0A2540',
    success: '#16A36A',
  },
  certifications: ['NABL Accredited Labs', 'ISO 9001:2015 Certified', '100% Cold-Chain Logistics'],
  socialLinks: {
    twitter: 'https://twitter.com',
    linkedin: 'https://linkedin.com',
    instagram: 'https://instagram.com',
  },
} as const;
