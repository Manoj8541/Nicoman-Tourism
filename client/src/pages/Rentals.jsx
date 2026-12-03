// client/src/pages/Rentals.jsx
// Island Vehicle & Scooter Rental Stations across Andaman (Port Blair, Havelock, Neil)
// Station Hub Selection ➔ Multi-Vehicle Fleet Booking in booking-demo

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaMotorcycle, FaCar, FaMapMarkerAlt, FaRupeeSign,
  FaSearch, FaLock, FaExternalLinkAlt, FaClock,
  FaExclamationTriangle, FaChevronDown, FaCheck, FaBan
} from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { SkeletonGrid } from '../components/SkeletonCard';
import { supabase } from '../lib/supabase';

const BOOKING_BASE = import.meta.env.VITE_BOOKING_DEMO_URL;

const ISLAND_OPTIONS = ['All Islands', 'Port Blair', 'Havelock Island', 'Neil Island', 'Diglipur'];

const formatIndianDate = (iso) => {
  const parts = String(iso || '').trim().split('-');
  return parts.length === 3 && parts[0].length === 4 ? `${parts[2]}-${parts[1]}-${parts[0]}` : iso;
};

const formatIndianBlackoutEntry = (cd) => {
  const str = String(cd || '').trim();
  if (str.includes(':') || str.includes(' to ') || str.includes('→')) {
    const [s, e] = str.split(/[:→]|\s+to\s+/).map(p => p.trim());
    return `${formatIndianDate(s)} to ${formatIndianDate(e)}`;
  }
  return formatIndianDate(str);
};

// Unmistakable Step-Through Scooter / Moped (Activa / Jupiter / Vespa)
const IconScooter = ({ size = 16, className = 'text-teal-500' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {/* Rear and Front Wheels */}
    <circle cx="6.5" cy="17.5" r="2.5" />
    <circle cx="18.5" cy="17.5" r="2.5" />
    {/* Step-through flat floorboard */}
    <path d="M8.5 17.5h5" />
    {/* Rear seat & engine curved cowl */}
    <path d="M4 14.5c0-1.8 1.2-3 3-3h3.5v6" />
    {/* Seat cushion top */}
    <path d="M5.5 11.5h4.5" />
    {/* Upright front steering column */}
    <path d="M16.5 17.5l-2.5-9.5h-1.5" />
    {/* Front visor / apron shield */}
    <path d="M13.5 8l2 5h-2" />
    {/* Handlebars */}
    <path d="M14 6.5h3.5" />
  </svg>
);

export default function Rentals() {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [islandFilter, setIslandFilter] = useState('All Islands');
  const [islandDropdownOpen, setIslandDropdownOpen] = useState(false);
  const [search, setSearch] = useState('');

  const islandDropdownRef = useRef(null);
  const { user, profile } = useAuth();

  // Close island dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (islandDropdownRef.current && !islandDropdownRef.current.contains(e.target)) {
        setIslandDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    fetchStations();
  }, []);

  // Real-time live listener for instant station/fleet inventory updates
  useEffect(() => {
    const channel = supabase
      .channel('public:rental_stations_client')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rental_stations' }, () => {
        fetchStations();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchStations = async () => {
    try {
      // 1. Direct Supabase query (matching Hotels.jsx & Ferries.jsx pattern)
      const { data, error } = await supabase
        .from('rental_stations')
        .select('*')
        .order('island', { ascending: true });

      if (!error && Array.isArray(data) && data.length > 0) {
        setStations(data);
        setLoading(false);
        return;
      }

      // 2. Secondary API fetch
      const res = await axios.get('/api/rental-stations');
      if (Array.isArray(res.data) && res.data.length > 0) {
        setStations(res.data);
      }
    } catch (err) {
      console.warn('[Rentals] fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredStations = stations.filter(station => {
    const matchesIsland = islandFilter === 'All Islands' || station.island === islandFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch = !q ||
      station.name?.toLowerCase().includes(q) ||
      station.island?.toLowerCase().includes(q) ||
      station.landmark?.toLowerCase().includes(q) ||
      station.fleet?.some(f => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q));

    return matchesIsland && matchesSearch;
  });

  const handleBookStation = (station) => {
    if (!user) {
      toast.error('Please sign in to rent a vehicle', {
        icon: (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        ),
      });
      setTimeout(() => { window.location.href = '/auth'; }, 800);
      return;
    }

    if (!station.is_active) {
      toast.error('This station is temporarily closed for maintenance or weather advisory.');
      return;
    }

    const params = new URLSearchParams({
      type: 'rental',
      name: station.name,
      stationId: station.id,
      stationName: station.name,
      island: station.island,
      landmark: station.landmark,
      phone: station.phone,
      deposit: station.deposit_amount || 1000,
    });

    if (profile?.full_name) params.set('guestName', profile.full_name);
    if (user.email) params.set('guestEmail', user.email);
    if (profile?.phone) params.set('guestPhone', profile.phone);
    if (user.id) params.set('userId', user.id);

    const base = (BOOKING_BASE || '').replace(/\/+$/, '');
    const bookingUrl = base
      ? `${base}/book/?${params.toString()}`
      : `/book/?${params.toString()}`;
    window.open(bookingUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-3.5 sm:gap-5 mb-4 flex-wrap">
            <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 md:w-[5.25rem] md:h-[5.25rem] rounded-2xl md:rounded-3xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-lg shadow-teal-500/30 shrink-0">
              <FaMotorcycle className="text-3xl sm:text-4xl md:text-5xl" />
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white">
              Explore Island on <span className="gradient-text">Wheels</span>
            </h1>
          </div>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Leave the rush behind, pick up your keys and cruise sunlit beaches, forest bends and quiet island cafés on your own schedule.
          </p>
        </motion.div>

        {/* Modern Travel Search & Filter Bar (Custom Island Dropdown + Search Action) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="mb-10 max-w-4xl mx-auto"
        >
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200/80 dark:border-gray-700/80 p-3 sm:p-3.5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              {/* 1. Keyword search (station or landmark) */}
              <div className="md:col-span-6 relative">
                <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-500 text-sm" />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search hub name or landmark..."
                  className="w-full pl-10 pr-8 py-2.5 bg-gray-50 dark:bg-gray-900/60 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-500 flex items-center justify-center text-xs hover:text-gray-700 dark:hover:text-gray-200 cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* 2. Custom Island Glassmorphism Dropdown */}
              <div className="md:col-span-4 relative" ref={islandDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIslandDropdownOpen(!islandDropdownOpen)}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900/60 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all cursor-pointer"
                  aria-haspopup="listbox"
                  aria-expanded={islandDropdownOpen}
                >
                  <span className="truncate">{islandFilter}</span>
                  <FaChevronDown
                    className={`text-teal-500 text-xs transition-transform duration-200 ${islandDropdownOpen ? 'rotate-180' : ''
                      }`}
                  />
                </button>

                <AnimatePresence>
                  {islandDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 right-0 mt-2 bg-white/95 dark:bg-gray-800/95 rounded-2xl shadow-2xl border border-gray-200/80 dark:border-gray-700/80 p-1.5 z-50 backdrop-blur-2xl"
                      role="listbox"
                    >
                      {ISLAND_OPTIONS.map((island) => {
                        const isSelected = islandFilter === island;
                        return (
                          <button
                            key={island}
                            type="button"
                            onClick={() => {
                              setIslandFilter(island);
                              setIslandDropdownOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${isSelected
                              ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-500/20'
                              : 'text-gray-700 dark:text-gray-200 hover:bg-teal-50 dark:hover:bg-gray-700/60 hover:text-teal-600 dark:hover:text-teal-400'
                              }`}
                            role="option"
                            aria-selected={isSelected}
                          >
                            <span>{island}</span>
                            {isSelected && <FaCheck className="text-white text-xs" />}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 3. Search & Reset Actions */}
              <div className="md:col-span-2 flex items-center gap-1.5">
                <button
                  type="button"
                  className="w-full py-2.5 px-3 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white rounded-xl text-sm font-bold shadow-md shadow-teal-500/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FaSearch size={12} />
                  <span>Search</span>
                </button>
                {(islandFilter !== 'All Islands' || search) && (
                  <button
                    type="button"
                    onClick={() => { setIslandFilter('All Islands'); setSearch(''); }}
                    className="p-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 bg-gray-100 dark:bg-gray-700/60 rounded-xl transition-all cursor-pointer"
                    title="Reset filters"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stations Grid */}
        {loading ? (
          <SkeletonGrid count={3} />
        ) : filteredStations.length === 0 ? (
          <div className="text-center py-16 bg-white/40 dark:bg-gray-800/40 backdrop-blur-md rounded-2xl border border-gray-200 dark:border-gray-700 p-8 max-w-lg mx-auto">
            <FaMotorcycle className="text-5xl text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2">No matching rental stations found</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Try adjusting your island selection or clear the search query.
            </p>
            <button
              type="button"
              onClick={() => { setIslandFilter('All Islands'); setSearch(''); }}
              className="btn-primary px-6 py-2.5 text-sm cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {filteredStations.map((station, index) => {
              const prices = (station.fleet || []).map(f => f.price_per_day);
              const minPrice = prices.length > 0 ? Math.min(...prices) : 500;
              const maxPrice = prices.length > 0 ? Math.max(...prices) : 3800;
              const totalActiveUnits = (station.fleet || []).reduce((acc, f) => acc + (f.total_stock - (f.under_maintenance || 0)), 0);

              // Distinct categories in fleet
              const categories = Array.from(new Set((station.fleet || []).map(f => f.category || 'Scooty')));

              return (
                <motion.div
                  key={station.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                  className="card bg-white dark:bg-gray-800/95 rounded-3xl shadow-xl border border-gray-200/80 dark:border-gray-700/80 p-6 sm:p-7 flex flex-col justify-between hover:shadow-2xl transition-all duration-300"
                >
                  <div>
                    {/* Top Status & Location */}
                    <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                      <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                        {station.island}
                      </span>

                      <div className="flex items-center gap-1.5 flex-wrap">
                        {station.is_active ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-200/80 dark:border-emerald-800/80">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Active Counter</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-3 py-1 rounded-full border border-amber-200/80 dark:border-amber-800/80">
                            <FaExclamationTriangle size={11} />
                            <span>Maintenance Pause</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {Array.isArray(station.closed_dates) && station.closed_dates.length > 0 && (
                      <div className="mb-3 px-3 py-1.5 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-800/60 text-[11px] text-rose-700 dark:text-rose-300 font-medium flex items-center gap-1.5">
                        <FaBan size={10} className="shrink-0" />
                        <span className="truncate">
                          Blackout / Curfew Dates: {station.closed_dates.map(formatIndianBlackoutEntry).join(', ')}
                        </span>
                      </div>
                    )}

                    {/* Station Name - Enlarged */}
                    <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white leading-tight mb-3">
                      {station.name}
                    </h2>

                    {/* Landmark & Timing Card */}
                    <div className="bg-gray-50/80 dark:bg-gray-900/40 rounded-2xl p-3.5 mb-5 border border-gray-100 dark:border-gray-700/60 space-y-2">
                      <div className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
                        <FaMapMarkerAlt className="text-teal-500 flex-shrink-0 mt-0.5" size={13} />
                        <span className="font-semibold leading-relaxed">{station.landmark}</span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-gray-200/50 dark:border-gray-700/50 text-[11px] text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1.5">
                          <FaClock className="text-teal-500" />
                          <span>Hours: {station.operating_hours || '07:00 AM - 08:00 PM'}</span>
                        </span>
                        <a
                          href={station.google_maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-teal-600 dark:text-teal-400 hover:underline"
                        >
                          <FaExternalLinkAlt size={10} />
                          <span>Google Maps ↗</span>
                        </a>
                      </div>
                    </div>

                    {/* Fleet Categories Overview (Dynamic SVG Icons + Text) */}
                    <div className="mb-5">
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 font-bold mb-2.5">
                        <span>AVAILABLE FLEET TYPES</span>
                        <span className="text-teal-600 dark:text-teal-400 font-semibold">
                          {totalActiveUnits} units available
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {categories.map((cat, idx) => {
                          const catLower = cat.toLowerCase();
                          const isCar = catLower.includes('car') || catLower.includes('suv') || catLower.includes('4x4');
                          const isScoot = catLower.includes('scoot') || catLower.includes('moped');
                          return (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gray-100/90 dark:bg-gray-700/60 text-gray-800 dark:text-gray-200 border border-gray-200/80 dark:border-gray-600/60"
                            >
                              {isScoot ? (
                                <IconScooter size={15} className="text-teal-500" />
                              ) : isCar ? (
                                <FaCar className="text-teal-500" size={13} />
                              ) : (
                                <FaMotorcycle className="text-teal-500" size={13} />
                              )}
                              <span className="capitalize">{cat}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Pricing Row (Min-Max Range) & Primary Booking Action */}
                  <div className="pt-4 border-t border-gray-100 dark:border-gray-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider font-bold text-gray-400 dark:text-gray-500">
                        Rates from
                      </div>
                      <div className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white font-mono leading-none mt-1">
                        ₹{minPrice} – ₹{maxPrice}
                        <span className="text-xs font-normal text-gray-500 dark:text-gray-400 font-sans ml-1">/day</span>
                      </div>
                    </div>

                    <button
                      id={`station-rent-${station.id}`}
                      type="button"
                      onClick={() => handleBookStation(station)}
                      disabled={!station.is_active}
                      className={`w-full sm:w-auto sm:max-w-[220px] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold shadow-md transition-all duration-200 ${!station.is_active
                        ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 opacity-60 cursor-not-allowed'
                        : 'bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white shadow-teal-500/25 cursor-pointer hover:shadow-lg'
                        }`}
                    >
                      {!station.is_active ? (
                        <>
                          <FaExclamationTriangle size={13} />
                          <span>Under Maintenance</span>
                        </>
                      ) : user ? (
                        <>
                          <span>Check Fleet &amp; Book</span>
                        </>
                      ) : (
                        <>
                          <FaLock className="text-xs" />
                          <span>Sign in to Book</span>
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
