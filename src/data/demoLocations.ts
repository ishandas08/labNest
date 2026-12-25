import type { CustomerLocation } from '../types';

export interface CityPreset {
  city: string;
  areas: { area: string; pinCode: string }[];
}

export const CITY_PRESETS: CityPreset[] = [
  {
    city: 'Bengaluru',
    areas: [
      { area: 'Indiranagar', pinCode: '560038' },
      { area: 'Koramangala', pinCode: '560034' },
      { area: 'Whitefield', pinCode: '560066' },
      { area: 'Jayanagar', pinCode: '560041' },
      { area: 'HSR Layout', pinCode: '560102' },
    ],
  },
  {
    city: 'Mumbai',
    areas: [
      { area: 'Bandra West', pinCode: '400050' },
      { area: 'Andheri East', pinCode: '400069' },
      { area: 'Powai', pinCode: '400076' },
      { area: 'Dadar West', pinCode: '400028' },
    ],
  },
  {
    city: 'Delhi NCR',
    areas: [
      { area: 'South Extension', pinCode: '110049' },
      { area: 'Dwarka Sector 12', pinCode: '110075' },
      { area: 'Gurugram DLF Phase 3', pinCode: '122002' },
      { area: 'Noida Sector 18', pinCode: '201301' },
    ],
  },
  {
    city: 'Hyderabad',
    areas: [
      { area: 'Banjara Hills', pinCode: '500034' },
      { area: 'Gachibowli', pinCode: '500032' },
      { area: 'Madhapur', pinCode: '500081' },
    ],
  },
  {
    city: 'Pune',
    areas: [
      { area: 'Koregaon Park', pinCode: '411001' },
      { area: 'Baner', pinCode: '411045' },
      { area: 'Kothrud', pinCode: '411038' },
    ],
  },
];

export const DEFAULT_LOCATION: CustomerLocation = {
  id: 'loc-blr-indiranagar',
  city: 'Bengaluru',
  area: 'Indiranagar',
  pinCode: '560038',
  fullAddress: '',
};
