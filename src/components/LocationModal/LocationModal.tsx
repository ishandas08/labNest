import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, MapPin, Navigation, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CITY_PRESETS } from '../../data/demoLocations';
import type { CustomerLocation } from '../../types';
import { isValidPinCode } from '../../utils/validation';

interface LocationModalInnerProps {
  location: CustomerLocation;
  collectionMethod: 'home' | 'centre';
  onSaveLocation: (loc: CustomerLocation) => void;
  onClose: () => void;
}

const LocationModalInner: React.FC<LocationModalInnerProps> = ({
  location,
  collectionMethod,
  onSaveLocation,
  onClose,
}) => {
  const [city, setCity] = useState(location.city);
  const [area, setArea] = useState(location.area);
  const [pinCode, setPinCode] = useState(location.pinCode);
  const [fullAddress, setFullAddress] = useState(location.fullAddress || '');
  const [landmark] = useState(location.landmark || '');
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

  const currentCityPreset = CITY_PRESETS.find((c) => c.city === city) || CITY_PRESETS[0];

  const filteredAreas = searchQuery.trim()
    ? CITY_PRESETS.flatMap((c) =>
        c.areas
          .filter(
            (a) =>
              a.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
              c.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
              a.pinCode.includes(searchQuery)
          )
          .map((a) => ({ city: c.city, ...a }))
      )
    : currentCityPreset.areas.map((a) => ({ city: currentCityPreset.city, ...a }));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim() || !area.trim()) {
      setError('Please select or enter both city and area.');
      return;
    }
    if (!isValidPinCode(pinCode)) {
      setError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    onSaveLocation({
      id: `loc-${city.toLowerCase().replace(/\s+/g, '-')}-${pinCode}`,
      city: city.trim(),
      area: area.trim(),
      pinCode: pinCode.trim(),
      fullAddress: fullAddress.trim(),
      landmark: landmark.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 12 }}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F6F7] text-[#0E9AA7]">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#0A2540]">Select Your Service Location</h2>
              <p className="text-xs text-[#4B5F78]">
                Available home collectors and nearby diagnostic centres adjust based on your area.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search city, locality, or PIN code (e.g., Indiranagar, 560038)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-[#0A2540] outline-none transition focus:border-[#0E9AA7] focus:bg-white"
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold tracking-wide text-[#4B5F78] uppercase">
              Popular Cities
            </p>
            <div className="flex flex-wrap gap-2">
              {CITY_PRESETS.map((c) => (
                <button
                  key={c.city}
                  type="button"
                  onClick={() => {
                    setCity(c.city);
                    setArea(c.areas[0].area);
                    setPinCode(c.areas[0].pinCode);
                    setSearchQuery('');
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    city === c.city
                      ? 'bg-[#0E9AA7] text-white shadow-xs'
                      : 'bg-[#E6F6F7] text-[#0E9AA7] hover:bg-[#0E9AA7]/15'
                  }`}
                >
                  {c.city}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold tracking-wide text-[#4B5F78] uppercase">
              Quick Select Locality
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {filteredAreas.map((item) => {
                const isSelected = area === item.area && pinCode === item.pinCode;
                return (
                  <button
                    key={`${item.city}-${item.pinCode}`}
                    type="button"
                    onClick={() => {
                      setCity(item.city);
                      setArea(item.area);
                      setPinCode(item.pinCode);
                    }}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                      isSelected
                        ? 'border-[#0E9AA7] bg-[#E6F6F7]/70 text-[#0A2540]'
                        : 'border-slate-200 hover:border-[#0E9AA7]/40 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-[#0A2540]">{item.area}</p>
                      <p className="text-[11px] text-[#4B5F78]">
                        {item.city} • {item.pinCode}
                      </p>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-[#0E9AA7]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0A2540]">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0E9AA7]"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0A2540]">Area / Locality</label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0E9AA7]"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#0A2540]">PIN Code</label>
              <input
                type="text"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                placeholder="560038"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0E9AA7]"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 flex items-center justify-between text-xs font-semibold text-[#0A2540]">
              <span>Full Address {collectionMethod === 'home' ? '(For Home Collection)' : '(Optional)'}</span>
              <span className="inline-flex items-center gap-1 font-normal text-[#0E9AA7]">
                <Navigation className="h-3 w-3" /> Doorstep accuracy
              </span>
            </label>
            <textarea
              rows={2}
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
              placeholder="House/Flat No., Building Name, Street, Cross..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0E9AA7]"
            />
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#4B5F78] hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#0E9AA7] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B7A85]"
            >
              Confirm Location
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export const LocationModal: React.FC = () => {
  const { location, setLocation, isLocationModalOpen, closeLocationModal, collectionMethod } =
    useApp();

  return (
    <AnimatePresence>
      {isLocationModalOpen && (
        <LocationModalInner
          key={`${location.id}-${location.fullAddress || ''}`}
          location={location}
          collectionMethod={collectionMethod}
          onSaveLocation={setLocation}
          onClose={closeLocationModal}
        />
      )}
    </AnimatePresence>
  );
};
