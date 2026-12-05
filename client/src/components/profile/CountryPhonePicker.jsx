import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes } from 'react-icons/fa';
import { COUNTRY_CODES } from '../../lib/countryCodes';

export const CountryFlag = ({ iso, name, className = 'w-5 h-3.5' }) => {
  if (!iso) return null;
  return (
    <img
      src={`https://flagcdn.com/w40/${iso.toLowerCase()}.png`}
      srcSet={`https://flagcdn.com/w80/${iso.toLowerCase()}.png 2x`}
      alt={name || iso}
      loading="lazy"
      className={`${className} object-cover rounded-xs inline-block border border-gray-200/70 dark:border-gray-700/80 shadow-2xs`}
    />
  );
};

export default function CountryPhonePicker({
  selectedCountry,
  onSelectCountry,
  phoneDigits,
  onDigitsChange,
  showDropdown,
  setShowDropdown,
  countrySearch,
  setCountrySearch,
}) {
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown, setShowDropdown]);

  const filteredCountries = COUNTRY_CODES.filter(
    (c) =>
      c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
      c.code.includes(countrySearch) ||
      c.iso.toLowerCase().includes(countrySearch.toLowerCase())
  );

  return (
    <div className="flex items-center gap-2 relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 px-3.5 py-2.5 bg-white dark:bg-gray-700/80 border border-gray-200 dark:border-gray-600 rounded-xl hover:border-teal-500 transition-all shadow-xs flex-shrink-0 cursor-pointer"
        title="Select country code"
      >
        <CountryFlag iso={selectedCountry.iso} name={selectedCountry.name} className="w-5 h-3.5" />
        <span className="font-bold text-xs text-gray-800 dark:text-gray-200 font-mono">{selectedCountry.code}</span>
        <svg className={`w-3 h-3 text-gray-400 transition-transform ${showDropdown ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            className="absolute left-0 top-full mt-2 w-72 sm:w-80 max-h-64 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            <div className="p-2.5 border-b border-gray-100 dark:border-gray-700/80 bg-gray-50/80 dark:bg-gray-900/50">
              <div className="relative">
                <input
                  type="text"
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  placeholder="Search country name or code..."
                  autoFocus
                  className="w-full text-xs py-2 pl-3 pr-8 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white outline-none focus:border-teal-500"
                />
                {countrySearch && (
                  <button
                    type="button"
                    onClick={() => setCountrySearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <FaTimes size={10} />
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-y-auto flex-1 p-1.5 space-y-0.5 divide-y divide-gray-50 dark:divide-gray-800/60">
              {filteredCountries.map((c) => {
                const isSelected = c.code === selectedCountry.code && c.iso === selectedCountry.iso;
                return (
                  <button
                    key={`${c.iso}-${c.code}`}
                    type="button"
                    onClick={() => onSelectCountry(c)}
                    className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 font-bold'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700/60 text-gray-700 dark:text-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CountryFlag iso={c.iso} name={c.name} className="w-5 h-3.5 flex-shrink-0" />
                      <span className="truncate">{c.name}</span>
                    </div>
                    <span className="text-[11px] text-teal-600 dark:text-teal-400 font-bold font-mono ml-2 flex-shrink-0">{c.code}</span>
                  </button>
                );
              })}
              {filteredCountries.length === 0 && (
                <div className="text-center py-6 text-gray-400 text-xs">No matching countries found</div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 min-w-0">
        <input
          type="tel"
          inputMode="numeric"
          disabled={!selectedCountry}
          value={phoneDigits}
          onChange={onDigitsChange}
          placeholder={`e.g. ${selectedCountry.placeholder || '98765 43210'}`}
          maxLength={selectedCountry.maxDigits}
          className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-gray-700/80 border border-gray-200 dark:border-gray-600 focus:border-teal-500 focus:outline-none font-semibold text-gray-900 dark:text-white text-sm tracking-wide disabled:opacity-50 transition-colors shadow-xs"
        />
      </div>
    </div>
  );
}
