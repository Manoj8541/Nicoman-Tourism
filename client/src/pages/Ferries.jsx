// client/src/pages/Ferries.jsx
// Merged "Ferries" page — one fetch, two views (Schedule / Map), shared filter.
// Data fetched ONCE at this level; no refetch on tab switch.

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  FaShip, FaAnchor, FaMapMarkerAlt, FaCheckCircle,
  FaExclamationCircle, FaBan, FaClock, FaRuler,
  FaListAlt, FaMapMarkedAlt, FaSearch, FaTimes,
  FaCalendarAlt, FaExchangeAlt, FaChevronLeft, FaChevronRight,
  FaCheck, FaWrench,
} from 'react-icons/fa';
import { MdFilterList } from 'react-icons/md';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

// Format ISO YYYY-MM-DD date or range to Indian standard DD-MM-YYYY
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

// Helper to check if a YYYY-MM-DD date falls in closed_dates (single dates or YYYY-MM-DD:YYYY-MM-DD ranges)
function isFerryDateBlackedOut(dateStr, rawClosed) {
  if (!dateStr || !rawClosed) return false;
  const closed = Array.isArray(rawClosed)
    ? rawClosed
    : (typeof rawClosed === 'string' ? rawClosed.split(',').map(s => s.trim()).filter(Boolean) : []);
  for (const cd of closed) {
    const entry = String(cd).trim();
    if (!entry) continue;
    if (entry.includes(':') || entry.includes(' to ') || entry.includes('→')) {
      const [start, end] = entry.split(/[:→]|\s+to\s+/).map(s => s.trim());
      if (start && end && dateStr >= start && dateStr <= end) return true;
    } else if (entry === dateStr) {
      return true;
    }
  }
  return false;
}

// ── Fix Leaflet default icon (Vite/ESM) ───────────────────────────────────────
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// ── Fallback data (mirrors live Supabase database records) ───────────────────
// departure_lat/lng & arrival_lat/lng are real port/jetty locations from Google Maps.
const FALLBACK = [
  {
    id: 1, ship_name: 'MV Makruzz Gold Express', from: 'Port Blair', to: 'Havelock Island',
    departure_time: '08:15 AM', arrival_time: '10:30 AM', status: 'on_time',
    price: 1550,
    days: ['Daily'],
    route_type: 'inter_island', distance_nm: 54, duration_estimate: '2h 15m',
    departure_lat: 11.6742, departure_lng: 92.7462,
    arrival_lat: 11.9775, arrival_lng: 92.9958, waypoints: null,
  },
  {
    id: 2, ship_name: 'MV Coastal Cruise', from: 'Havelock Island', to: 'Neil Island',
    departure_time: '11:00 AM', arrival_time: '12:00 PM', status: 'on_time',
    price: 950,
    days: ['Tue', 'Thu', 'Sat'],
    route_type: 'inter_island', distance_nm: 14, duration_estimate: '1h',
    departure_lat: 11.9775, departure_lng: 92.9958,
    arrival_lat: 11.8287, arrival_lng: 92.9020, waypoints: null,
  },
  {
    id: 3, ship_name: 'Green Ocean I', from: 'Port Blair', to: 'Neil Island',
    departure_time: '06:30 AM', arrival_time: '09:00 AM', status: 'on_time',
    price: 1100,
    days: ['Mon', 'Wed', 'Fri'],
    route_type: 'inter_island', distance_nm: 37, duration_estimate: '2h 30m',
    departure_lat: 11.6742, departure_lng: 92.7462,
    arrival_lat: 11.8287, arrival_lng: 92.9020, waypoints: null,
  },
  {
    id: 4, ship_name: 'ITT Majestic Catamaran', from: 'Havelock Island', to: 'Port Blair',
    departure_time: '04:00 PM', arrival_time: '06:30 PM', status: 'on_time',
    price: 1650,
    days: ['Daily'],
    route_type: 'inter_island', distance_nm: 54, duration_estimate: '2h 30m',
    departure_lat: 11.9775, departure_lng: 92.9958,
    arrival_lat: 11.6742, arrival_lng: 92.7462, waypoints: null,
  },
  {
    id: 5, ship_name: 'MV Nalanda', from: 'Kolkata', to: 'Port Blair',
    departure_time: '07:00 PM', arrival_time: '07:00 PM +2', status: 'on_time',
    price: 2800,
    days: ['Wed', 'Sun'],
    route_type: 'mainland_to_island', distance_nm: 756, duration_estimate: '60h',
    departure_lat: 22.5543, departure_lng: 88.3284,
    arrival_lat: 11.6742, arrival_lng: 92.7462, waypoints: null,
  },
  {
    id: 6, ship_name: 'MV Vizag Gold Express', from: 'Vishakapattanam', to: 'Port Blair',
    departure_time: '09:00 PM', arrival_time: '03:00 PM +2', status: 'on_time',
    price: 2650,
    days: ['Tue', 'Sat'],
    route_type: 'mainland_to_island', distance_nm: 684, duration_estimate: '64h',
    departure_lat: 17.7048, departure_lng: 83.2952,
    arrival_lat: 11.6742, arrival_lng: 92.7462, waypoints: null,
  },
];

// ── Status helpers ─────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  on_time: { bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-600 dark:text-emerald-400', Icon: FaCheckCircle, label: 'On Time', lineColor: '#14b8a6' },
  delayed: { bg: 'bg-amber-100  dark:bg-amber-900/30', text: 'text-amber-600  dark:text-amber-400', Icon: FaExclamationCircle, label: 'Delayed', lineColor: '#f59e0b' },
  cancelled: { bg: 'bg-red-100    dark:bg-red-900/30', text: 'text-red-500    dark:text-red-400', Icon: FaBan, label: 'Cancelled', lineColor: '#ef4444' },
};
const getStatus = (s) => STATUS_CONFIG[s] ?? STATUS_CONFIG.cancelled;

// ── Custom Leaflet marker icon ─────────────────────────────────────────────────
const portIcon = (isIsland = false) => L.divIcon({
  className: '',
  html: `<div style="
    width:14px;height:14px;border-radius:50%;
    background:${isIsland ? '#0d9488' : '#2563eb'};
    border:2.5px solid white;
    box-shadow:0 2px 6px rgba(0,0,0,0.35);
  "></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
  popupAnchor: [0, -10],
});

// ══════════════════════════════════════════════════════════════════════════════
// RouteConnector — animated boat on the schedule card
// Boat glides back‑and‑forth ONLY when status === 'on_time' AND isOperating AND card is in view.
// Correctness rule: motion implies "in progress" so delayed/cancelled/non-operating → static.
// ══════════════════════════════════════════════════════════════════════════════
const RouteConnector = ({ status, isOperating = true }) => {
  const ref = useRef(null);
  // once:false → inView toggles as user scrolls → animation pauses off-screen
  const inView = useInView(ref, { margin: '-60px 0px', once: false });
  const active = status === 'on_time' && isOperating;

  return (
    <div ref={ref} className="flex-1 mx-3 relative h-8 flex items-center min-w-0">
      {/* Track line */}
      <div className={`absolute left-0 right-0 top-1/2 -translate-y-1/2 h-0.5 rounded-full transition-colors duration-300 ${active
        ? 'bg-gradient-to-r from-teal-400 via-cyan-400 to-teal-400'
        : 'bg-gray-200 dark:bg-gray-700'
        }`} />

      {/* Boat icon — animated only when active + in view */}
      <motion.div
        className="absolute top-1/2 -translate-y-1/2"
        animate={active && inView ? { left: ['2%', '78%', '2%'] } : { left: '40%' }}
        transition={active && inView
          ? { duration: 3.5, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.2 }}
        style={{ position: 'absolute' }}
      >
        <div className={`w-7 h-7 rounded-full flex items-center justify-center shadow-md transition-colors duration-300
          ${active
            ? 'bg-gradient-to-br from-teal-500 to-cyan-500 text-white'
            : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500'}`}>
          <FaShip className="text-xs" />
        </div>
      </motion.div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// RouteCard
// ══════════════════════════════════════════════════════════════════════════════
const RouteCard = ({ route, index, selectedDate }) => {
  const { bg, text, Icon, label } = getStatus(route.status);
  const { user, profile } = useAuth();
  const fare = route.price || route.fare || 1250;

  // Indian Railway (IRCTC) model: checks if ship operates on selected day of the week
  const dayMatch = useMemo(() => {
    if (!selectedDate) return null;
    const parts = selectedDate.split('-');
    if (parts.length !== 3) return null;
    const dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (isNaN(dateObj.getTime())) return null;
    const daysArr = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayName = daysArr[dateObj.getDay()];
    const runsToday = (route.days || []).includes('Daily') || (route.days || []).includes(dayName);
    return { dayName, runsToday };
  }, [route.days, selectedDate]);

  const isOperating = dayMatch ? dayMatch.runsToday : true;
  const isUnderMaintenance = Boolean(route.is_under_maintenance);
  const isBlackoutOnDate = selectedDate ? isFerryDateBlackedOut(selectedDate, route.closed_dates) : false;
  const isPhysicallyInactive = route.status !== 'on_time' || isUnderMaintenance || isBlackoutOnDate;
  const isGreyedOut = isPhysicallyInactive || !isOperating;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 1 }}
      transition={{ delay: Math.min(index * 0.07, 0.5) }}
      className={`card p-5 group transition-all duration-300
        ${isGreyedOut ? 'opacity-65 grayscale-[20%] bg-gray-50/70 dark:bg-gray-800/40 border-gray-200/60 dark:border-gray-700/50' : 'hover:border-teal-500/50'}`}
    >
      {/* Ship name + status */}
      <div className="flex items-start justify-between gap-2 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-12 h-12 flex-shrink-0 rounded-xl flex items-center justify-center text-white shadow-md transition-transform
            ${isGreyedOut
              ? 'bg-gray-400 dark:bg-gray-600'
              : 'bg-gradient-to-br from-blue-500 to-cyan-500 group-hover:scale-110'}`}>
            <FaShip className="text-xl" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-gray-900 dark:text-white text-sm leading-tight truncate">
              {route.ship_name}
            </h3>
            {route.route_type && (
              <span className="text-[10px] font-semibold uppercase tracking-wide
                text-gray-400 dark:text-gray-500">
                {route.route_type === 'inter_island' ? 'Island Hop' : 'Mainland → Andaman'}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          {isUnderMaintenance ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
              <FaWrench className="text-[10px]" />
              Under Dry-Dock
            </span>
          ) : (
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${bg} ${text}`}>
              <Icon className="text-[10px]" />
              {label}
            </span>
          )}
          {isBlackoutOnDate && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-full border border-rose-200 dark:border-rose-800">
              <FaBan className="text-[9px]" /> Suspended on {formatIndianDate(selectedDate)}
            </span>
          )}
          {dayMatch && !dayMatch.runsToday && (
            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full border border-amber-200/60 dark:border-amber-800/60">
              No service on {dayMatch.dayName}
            </span>
          )}
        </div>
      </div>

      {isUnderMaintenance && route.maintenance_reason && (
        <div className="mb-3 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-[11px] text-amber-800 dark:text-amber-300 font-medium">
          {route.maintenance_reason}
        </div>
      )}

      {!isUnderMaintenance && Array.isArray(route.closed_dates) && route.closed_dates.length > 0 && (
        <div className="mb-3 px-3 py-1.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-800/60 text-[11px] text-rose-700 dark:text-rose-300 font-medium flex items-center gap-1.5">
          <FaBan className="text-[10px] shrink-0" />
          <span className="truncate">
            Blackout dates: {route.closed_dates.map(formatIndianBlackoutEntry).join(', ')}
          </span>
        </div>
      )}

      {/* Route row: departure — animated boat — arrival */}
      <div className="flex items-center gap-1 mb-5">
        {/* Departure */}
        <div className="text-center flex-shrink-0 w-16">
          <div className={`w-9 h-9 mx-auto mb-1.5 rounded-full flex items-center justify-center
            ${isGreyedOut
              ? 'bg-gray-100 dark:bg-gray-800'
              : 'bg-teal-100 dark:bg-teal-900/30'}`}>
            <FaAnchor className={isGreyedOut
              ? 'text-gray-400 dark:text-gray-600 text-xs'
              : 'text-teal-600 dark:text-teal-400 text-xs'} />
          </div>
          <p className="text-xs font-semibold text-gray-900 dark:text-white leading-tight">{route.from}</p>
          <p className="text-[10px] text-gray-500 mt-0.5">{route.departure_time}</p>
        </div>

        <RouteConnector status={route.status} isOperating={isOperating} />

        {/* Arrival */}
        <div className="text-center flex-shrink-0 w-16">
          <div className={`w-9 h-9 mx-auto mb-1.5 rounded-full flex items-center justify-center
            ${isGreyedOut
              ? 'bg-gray-100 dark:bg-gray-800'
              : 'bg-cyan-100 dark:bg-cyan-900/30'}`}>
            <FaMapMarkerAlt className={isGreyedOut
              ? 'text-gray-400 dark:text-gray-600 text-xs'
              : 'text-cyan-600 dark:text-cyan-400 text-xs'} />
          </div>
          <p className="text-xs font-semibold text-gray-900 dark:text-white leading-tight">{route.to}</p>
          <p className="text-[10px] text-gray-500 mt-0.5">{route.arrival_time}</p>
        </div>
      </div>

      {/* Meta row: distance / duration */}
      {(route.distance_nm || route.duration_estimate) && (
        <div className="flex items-center gap-4 mb-4 text-xs text-gray-500 dark:text-gray-400">
          {route.distance_nm && (
            <span className="flex items-center gap-1">
              <FaRuler className="text-[10px]" /> {route.distance_nm} nm
            </span>
          )}
          {route.duration_estimate && (
            <span className="flex items-center gap-1">
              <FaClock className="text-[10px]" /> {route.duration_estimate}
            </span>
          )}
        </div>
      )}

      {/* Fare price & sailing days row */}
      <div className="pt-3 pb-3 border-t border-gray-100 dark:border-gray-800/80 mb-4 flex items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 block">
            Ticket Fare
          </span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-extrabold text-teal-600 dark:text-teal-400">
              ₹{fare.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
              / passenger
            </span>
          </div>
        </div>

        {/* Operating days */}
        <div className="flex flex-wrap justify-end gap-1 max-w-[55%]">
          {(route.days || []).map((day) => {
            const isMatch = dayMatch?.dayName === day || (dayMatch?.runsToday && day === 'Daily');
            return (
              <span
                key={day}
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-all ${isMatch
                  ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-sm font-bold scale-105'
                  : 'bg-gray-100 dark:bg-gray-700/60 text-gray-600 dark:text-gray-300'
                  }`}
              >
                {day}
              </span>
            );
          })}
        </div>
      </div>

      {/* Check Availability button — auth-gated, opens demo booking site in a new tab */}
      <button
        id={`ferry-book-${route.id}`}
        disabled={isGreyedOut}
        onClick={() => {
          if (isGreyedOut) return;
          if (!user) {
            window.location.href = '/auth';
            return;
          }
          const rawBase = import.meta.env.VITE_BOOKING_DEMO_URL;
          const base = (rawBase || '').replace(/\/+$/, '');
          const params = new URLSearchParams({
            type: 'ferry',
            id: route.id,
            name: route.ship_name,
            from: route.from,
            to: route.to,
            departure_time: route.departure_time || '',
            price: fare,
            date: selectedDate || '',
            days: Array.isArray(route.days) ? route.days.join(',') : (route.days || 'Daily'),
          });
          // Auto-fetch name & email & phone & userId from signed-in user
          if (profile?.full_name) params.set('guestName', profile.full_name);
          if (user.email) params.set('guestEmail', user.email);
          if (profile?.phone) params.set('guestPhone', profile.phone);
          if (user.id) params.set('userId', user.id);
          const bookingUrl = base
            ? `${base}/book/?${params.toString()}`
            : `/book/?${params.toString()}`;
          window.open(bookingUrl, '_blank', 'noopener,noreferrer');
        }}
        className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl
          text-sm font-bold transition-all duration-200
          ${isGreyedOut
            ? 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-500/25 hover:shadow-teal-500/40 hover:scale-[1.02] active:scale-95'
          }`}
      >
        {isUnderMaintenance ? (
          <span className="inline-flex items-center gap-1.5">
            <FaWrench size={12} /> Under Dry-Dock / Maintenance
          </span>
        ) : isBlackoutOnDate ? (
          `Suspended on ${formatIndianDate(selectedDate)}`
        ) : isPhysicallyInactive ? (
          'Not Available'
        ) : !isOperating ? (
          `No Service on ${dayMatch?.dayName}`
        ) : !user ? (
          <>

            <svg className="w-4 h-4 flex-shrink-0" fill="none"
              stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Sign in to Book
          </>
        ) : (
          <>
            Check Availability &amp; Book
          </>
        )}
      </button>
    </motion.div>
  );
};


// ══════════════════════════════════════════════════════════════════════════════
// CustomCalendar — glassmorphism date picker matching Hotels dropdown CSS
// ══════════════════════════════════════════════════════════════════════════════
const CustomCalendar = ({ selectedDate, onSelectDate, onClose }) => {
  const today = useMemo(() => new Date(), []);
  const initialDate = useMemo(() => {
    if (selectedDate) {
      const parts = selectedDate.split('-').map(Number);
      if (parts.length === 3) return new Date(parts[0], parts[1] - 1, parts[2]);
    }
    return today;
  }, [selectedDate, today]);

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth()); // 0-indexed

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  const prevMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const nextMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  const handleDateClick = (dayNum) => {
    const formatted = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    onSelectDate(formatted);
    onClose();
  };

  const isToday = (dayNum) => {
    return (
      today.getFullYear() === viewYear &&
      today.getMonth() === viewMonth &&
      today.getDate() === dayNum
    );
  };

  const isSelected = (dayNum) => {
    if (!selectedDate) return false;
    const parts = selectedDate.split('-').map(Number);
    return parts[0] === viewYear && parts[1] === (viewMonth + 1) && parts[2] === dayNum;
  };

  const isPast = (dayNum) => {
    const d = new Date(viewYear, viewMonth, dayNum, 23, 59, 59);
    return d < new Date(today.getFullYear(), today.getMonth(), today.getDate());
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      transition={{ duration: 0.15 }}
      onClick={(e) => e.stopPropagation()}
      className="absolute top-full left-0 sm:left-auto sm:right-0 mt-2 bg-white/95 dark:bg-gray-800/95 rounded-2xl shadow-2xl border border-gray-200/80 dark:border-gray-700/80 p-3.5 z-50 backdrop-blur-2xl w-[285px] sm:w-[300px]"
    >
      {/* Month & Year header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <h4 className="text-sm font-bold text-gray-900 dark:text-white">
          {monthNames[viewMonth]} {viewYear}
        </h4>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevMonth}
            className="w-7 h-7 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center transition-colors cursor-pointer"
            title="Previous month"
          >
            <FaChevronLeft className="text-[10px]" />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            className="w-7 h-7 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center transition-colors cursor-pointer"
            title="Next month"
          >
            <FaChevronRight className="text-[10px]" />
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
        {weekDays.map(w => (
          <span key={w} className="text-[11px] font-bold text-gray-400 dark:text-gray-500">
            {w}
          </span>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {[...Array(firstDayOfWeek)].map((_, i) => (
          <div key={`empty-${i}`} className="w-8 h-8" />
        ))}
        {[...Array(daysInMonth)].map((_, i) => {
          const dayNum = i + 1;
          const past = isPast(dayNum);
          const active = isSelected(dayNum);
          const currentDay = isToday(dayNum);

          return (
            <button
              key={dayNum}
              type="button"
              disabled={past}
              onClick={() => handleDateClick(dayNum)}
              className={`w-8 h-8 rounded-xl text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${active
                ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-500/30 font-bold scale-105'
                : past
                  ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed opacity-40'
                  : currentDay
                    ? 'border border-teal-500 text-teal-600 dark:text-teal-400 font-bold hover:bg-teal-50 dark:hover:bg-teal-900/30'
                    : 'text-gray-700 dark:text-gray-200 hover:bg-teal-50 dark:hover:bg-gray-700 hover:text-teal-600 dark:hover:text-teal-400'
                }`}
            >
              {dayNum}
            </button>
          );
        })}
      </div>

      {/* Footer controls: Clear & Today */}
      <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-gray-100 dark:border-gray-700 text-xs font-semibold">
        <button
          type="button"
          onClick={() => {
            onSelectDate('');
            onClose();
          }}
          className="text-gray-500 hover:text-red-500 transition-colors cursor-pointer"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={() => {
            const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
            onSelectDate(todayStr);
            onClose();
          }}
          className="text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
        >
          Today
        </button>
      </div>
    </motion.div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// ScheduleView
// ══════════════════════════════════════════════════════════════════════════════
const ScheduleView = ({ routes }) => {
  const [searchMode, setSearchMode] = useState('ship'); // 'ship' | 'route'
  const [shipQuery, setShipQuery] = useState('');
  const [fromQuery, setFromQuery] = useState('');
  const [toQuery, setToQuery] = useState('');
  const [fromDropdownOpen, setFromDropdownOpen] = useState(false);
  const [toDropdownOpen, setToDropdownOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const [swapRotation, setSwapRotation] = useState(0);

  const searchCardRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchCardRef.current && !searchCardRef.current.contains(e.target)) {
        setFromDropdownOpen(false);
        setToDropdownOpen(false);
        setDateDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Distinct ports strictly fetched from live DB routes (100% dynamic, zero hardcoding)
  const allPorts = useMemo(() => {
    const set = new Set();
    (routes || []).forEach(r => {
      if (r.from && r.from.trim()) set.add(r.from.trim());
      if (r.to && r.to.trim()) set.add(r.to.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [routes]);

  // Filter ports as user types in From / To
  const filteredFromPorts = useMemo(() => {
    if (!fromQuery.trim()) return allPorts;
    const q = fromQuery.toLowerCase().trim();
    return allPorts.filter(p => p.toLowerCase().includes(q));
  }, [allPorts, fromQuery]);

  const filteredToPorts = useMemo(() => {
    if (!toQuery.trim()) return allPorts;
    const q = toQuery.toLowerCase().trim();
    return allPorts.filter(p => p.toLowerCase().includes(q));
  }, [allPorts, toQuery]);

  // Swap From and To ports in Route mode
  const handleSwapPorts = (e) => {
    e.stopPropagation();
    const prevFrom = fromQuery;
    setFromQuery(toQuery);
    setToQuery(prevFrom);
    setFromDropdownOpen(false);
    setToDropdownOpen(false);
    setSwapRotation(prev => prev + 180);
  };

  // Toggle between Ship Search mode and Route (From -> To) mode without stacking search bars
  const handleToggleMode = () => {
    setSearchMode(prev => (prev === 'ship' ? 'route' : 'ship'));
    setFromDropdownOpen(false);
    setToDropdownOpen(false);
    setDateDropdownOpen(false);
  };

  // Human readable date string for display
  const formattedDate = useMemo(() => {
    if (!selectedDate) return '';
    const parts = selectedDate.split('-').map(Number);
    if (parts.length !== 3) return selectedDate;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }, [selectedDate]);

  // Filter routes based on active search mode and query
  const visible = useMemo(() => {
    let list = routes || [];

    if (searchMode === 'ship') {
      if (shipQuery.trim()) {
        const q = shipQuery.toLowerCase().trim();
        list = list.filter(r =>
          (r.ship_name || '').toLowerCase().includes(q) ||
          (r.from || '').toLowerCase().includes(q) ||
          (r.to || '').toLowerCase().includes(q)
        );
      }
    } else {
      // Route mode
      if (fromQuery.trim()) {
        const q = fromQuery.toLowerCase().trim();
        list = list.filter(r => (r.from || '').toLowerCase().includes(q));
      }
      if (toQuery.trim()) {
        const q = toQuery.toLowerCase().trim();
        list = list.filter(r => (r.to || '').toLowerCase().includes(q));
      }
    }

    // Sort: operating ships on selectedDate come first, non-operating ships follow (IRCTC style)
    if (selectedDate) {
      const parts = selectedDate.split('-');
      if (parts.length === 3) {
        const dObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        if (!isNaN(dObj.getTime())) {
          const daysArr = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          const dayName = daysArr[dObj.getDay()];
          list = [...list].sort((a, b) => {
            const aRuns = (a.days || []).includes('Daily') || (a.days || []).includes(dayName);
            const bRuns = (b.days || []).includes('Daily') || (b.days || []).includes(dayName);
            return (bRuns ? 1 : 0) - (aRuns ? 1 : 0);
          });
        }
      }
    }

    return list;
  }, [routes, searchMode, shipQuery, fromQuery, toQuery, selectedDate]);

  return (
    <div>
      {/* ── Glassmorphism Search Bar with Left Teal Gradient Accent Bar (Hotels CSS) ── */}
      <div className="relative z-30 max-w-4xl mx-auto mb-8" ref={searchCardRef}>
        <div className="relative bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/60 dark:border-gray-700/60 p-2 sm:p-2.5 flex flex-col md:flex-row items-stretch md:items-center gap-2">


          {/* 1. Dynamic Search Input Area (Ship search or From/To comboboxes) */}
          {searchMode === 'ship' ? (
            <div className="relative flex-1 sm:pl-3 min-w-[220px]">
              <div className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-500 pointer-events-none">
                <FaShip />
              </div>
              <input
                type="text"
                value={shipQuery}
                onChange={(e) => setShipQuery(e.target.value)}
                placeholder="Search ship name (e.g. Makruzz, Nautika)..."
                className="w-full pl-9 sm:pl-10 pr-8 py-3 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm font-medium focus:outline-none"
              />
              {shipQuery && (
                <button
                  type="button"
                  onClick={() => setShipQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-300 hover:bg-teal-100 dark:hover:bg-teal-800 hover:text-teal-600 flex items-center justify-center transition-all cursor-pointer"
                  aria-label="Clear ship search"
                >
                  <FaTimes className="text-xs" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex-1 flex items-center gap-1.5 sm:pl-3 min-w-[280px]">
              {/* Typeable From Port with Custom Dropdown */}
              <div className="relative flex-1">
                <FaAnchor className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-500 text-xs pointer-events-none" />
                <input
                  type="text"
                  value={fromQuery}
                  onFocus={() => {
                    setFromDropdownOpen(true);
                    setToDropdownOpen(false);
                    setDateDropdownOpen(false);
                  }}
                  onChange={(e) => {
                    setFromQuery(e.target.value);
                    setFromDropdownOpen(true);
                  }}
                  placeholder="From: Port / Island..."
                  className="w-full pl-8 pr-7 py-2.5 bg-transparent text-gray-900 dark:text-white text-xs sm:text-sm font-medium focus:outline-none"
                />
                {fromQuery && (
                  <button
                    type="button"
                    onClick={() => { setFromQuery(''); setFromDropdownOpen(false); }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-0.5 cursor-pointer"
                    title="Clear from port"
                  >
                    <FaTimes className="text-[10px]" />
                  </button>
                )}

                {/* From Custom Glassmorphism Dropdown */}
                <AnimatePresence>
                  {fromDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 right-0 mt-2 bg-white/95 dark:bg-gray-800/95 rounded-2xl shadow-2xl border border-gray-200/80 dark:border-gray-700/80 p-1.5 z-50 backdrop-blur-2xl max-h-56 overflow-y-auto"
                    >
                      <button
                        type="button"
                        onClick={() => { setFromQuery(''); setFromDropdownOpen(false); }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-gray-500 dark:text-gray-400 hover:bg-teal-50 dark:hover:bg-gray-700/60 hover:text-teal-600 dark:hover:text-teal-400 transition-colors cursor-pointer"
                      >
                        <span>All Departure Ports</span>
                        {!fromQuery && <FaCheck className="text-teal-500 text-xs" />}
                      </button>

                      {filteredFromPorts.length === 0 ? (
                        <div className="px-3 py-3 text-center text-xs text-gray-400 dark:text-gray-500 font-medium">
                          No matching ports found
                        </div>
                      ) : (
                        filteredFromPorts.map((port) => {
                          const isSelected = fromQuery.toLowerCase() === port.toLowerCase();
                          return (
                            <button
                              key={port}
                              type="button"
                              onClick={() => {
                                setFromQuery(port);
                                setFromDropdownOpen(false);
                              }}
                              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${isSelected
                                ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20'
                                : 'text-gray-700 dark:text-gray-200 hover:bg-teal-50 dark:hover:bg-gray-700/60 hover:text-teal-600 dark:hover:text-teal-400'
                                }`}
                            >
                              <div className="flex items-center gap-2 truncate">
                                <FaAnchor className={`text-xs flex-shrink-0 ${isSelected ? 'text-white' : 'text-teal-500'}`} />
                                <span className="truncate">{port}</span>
                              </div>
                              {isSelected && <FaCheck className="text-white text-xs flex-shrink-0" />}
                            </button>
                          );
                        })
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Port Swap Button */}
              <button
                type="button"
                onClick={handleSwapPorts}
                title="Swap From and To ports"
                className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700/80 hover:bg-teal-100 dark:hover:bg-teal-900/50 text-gray-500 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 flex items-center justify-center flex-shrink-0 cursor-pointer"
              >
                <motion.div
                  animate={{ rotate: swapRotation }}
                  transition={{ duration: 0.35, ease: 'easeInOut' }}
                  className="flex items-center justify-center"
                >
                  <FaExchangeAlt className="text-xs" />
                </motion.div>
              </button>

              {/* Typeable To Port with Custom Dropdown */}
              <div className="relative flex-1">
                <FaMapMarkerAlt className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-500 text-xs pointer-events-none" />
                <input
                  type="text"
                  value={toQuery}
                  onFocus={() => {
                    setToDropdownOpen(true);
                    setFromDropdownOpen(false);
                    setDateDropdownOpen(false);
                  }}
                  onChange={(e) => {
                    setToQuery(e.target.value);
                    setToDropdownOpen(true);
                  }}
                  placeholder="To: Port / Destination..."
                  className="w-full pl-8 pr-7 py-2.5 bg-transparent text-gray-900 dark:text-white text-xs sm:text-sm font-medium focus:outline-none"
                />
                {toQuery && (
                  <button
                    type="button"
                    onClick={() => { setToQuery(''); setToDropdownOpen(false); }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-0.5 cursor-pointer"
                    title="Clear to port"
                  >
                    <FaTimes className="text-[10px]" />
                  </button>
                )}

                {/* To Custom Glassmorphism Dropdown */}
                <AnimatePresence>
                  {toDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 right-0 mt-2 bg-white/95 dark:bg-gray-800/95 rounded-2xl shadow-2xl border border-gray-200/80 dark:border-gray-700/80 p-1.5 z-50 backdrop-blur-2xl max-h-56 overflow-y-auto"
                    >
                      <button
                        type="button"
                        onClick={() => { setToQuery(''); setToDropdownOpen(false); }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-gray-500 dark:text-gray-400 hover:bg-teal-50 dark:hover:bg-gray-700/60 hover:text-teal-600 dark:hover:text-teal-400 transition-colors cursor-pointer"
                      >
                        <span>All Destination Ports</span>
                        {!toQuery && <FaCheck className="text-teal-500 text-xs" />}
                      </button>

                      {filteredToPorts.length === 0 ? (
                        <div className="px-3 py-3 text-center text-xs text-gray-400 dark:text-gray-500 font-medium">
                          No matching ports found
                        </div>
                      ) : (
                        filteredToPorts.map((port) => {
                          const isSelected = toQuery.toLowerCase() === port.toLowerCase();
                          return (
                            <button
                              key={port}
                              type="button"
                              onClick={() => {
                                setToQuery(port);
                                setToDropdownOpen(false);
                              }}
                              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${isSelected
                                ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20'
                                : 'text-gray-700 dark:text-gray-200 hover:bg-teal-50 dark:hover:bg-gray-700/60 hover:text-teal-600 dark:hover:text-teal-400'
                                }`}
                            >
                              <div className="flex items-center gap-2 truncate">
                                <FaMapMarkerAlt className={`text-xs flex-shrink-0 ${isSelected ? 'text-white' : 'text-cyan-500'}`} />
                                <span className="truncate">{port}</span>
                              </div>
                              {isSelected && <FaCheck className="text-white text-xs flex-shrink-0" />}
                            </button>
                          );
                        })
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}

          {/* Divider */}
          <div className="hidden md:block w-px bg-gray-200 dark:bg-gray-700 my-1 self-stretch" />

          {/* 2. Custom Date Picker with Glassmorphism Calendar Popup */}
          <div className="relative min-w-[170px]">
            <button
              type="button"
              onClick={() => {
                setDateDropdownOpen(!dateDropdownOpen);
                setFromDropdownOpen(false);
                setToDropdownOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-gray-50/80 dark:bg-gray-800/60 border border-gray-200/50 dark:border-gray-700/50 text-gray-900 dark:text-white text-xs sm:text-sm font-semibold hover:border-teal-500/50 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2 truncate">
                <FaCalendarAlt className="text-teal-500 text-xs flex-shrink-0" />
                <span className="truncate">{formattedDate || 'Choose Date'}</span>
              </div>
              {selectedDate && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedDate('');
                  }}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer"
                  title="Clear date"
                >
                  <FaTimes className="text-[10px]" />
                </span>
              )}
            </button>

            {/* Custom Glassmorphism Calendar Dropdown */}
            <AnimatePresence>
              {dateDropdownOpen && (
                <CustomCalendar
                  selectedDate={selectedDate}
                  onSelectDate={(d) => setSelectedDate(d)}
                  onClose={() => setDateDropdownOpen(false)}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Divider */}
          <div className="hidden md:block w-px bg-gray-200 dark:bg-gray-700 my-1 self-stretch" />

          {/* 3. Swap Switch (switches search mode between Ship Search and Route Search) */}
          <button
            type="button"
            onClick={handleToggleMode}
            title={searchMode === 'ship' ? 'Switch to Route Search (From → To)' : 'Switch to Ship Name Search'}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700/80 hover:bg-teal-50 dark:hover:bg-teal-900/30 text-gray-700 dark:text-gray-200 hover:text-teal-600 dark:hover:text-teal-400 text-xs font-bold transition-all flex-shrink-0 cursor-pointer"
          >
            <FaExchangeAlt className="text-teal-500 text-xs" />
            <span>{searchMode === 'ship' ? 'By Route' : 'By Ship'}</span>
          </button>

          {/* 4. Search Button */}
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('ferry-schedules-grid');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white font-bold text-sm shadow-md shadow-teal-500/25 hover:shadow-teal-500/40 hover:scale-[1.02] active:scale-95 transition-all flex-shrink-0 cursor-pointer"
          >
            <FaSearch className="text-xs" />
            <span>Search</span>
          </button>
        </div>

        {/* Live Filter Summary / Reset */}
        <div className="flex flex-wrap items-center justify-between mt-2.5 px-2 text-xs text-gray-500 dark:text-gray-400 gap-2">
          <div className="flex items-center gap-2">
            <span>
              Showing <strong className="text-teal-600 dark:text-teal-400">{visible.length}</strong> scheduled sailings
            </span>
            {selectedDate && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 font-semibold border border-teal-200/50 dark:border-teal-700/50">
                <FaCalendarAlt className="text-[10px]" />
                {formattedDate}
              </span>
            )}
          </div>
          {(shipQuery || fromQuery || toQuery || selectedDate) && (
            <button
              onClick={() => {
                setShipQuery('');
                setFromQuery('');
                setToQuery('');
                setSelectedDate('');
              }}
              className="text-teal-600 dark:text-teal-400 hover:underline font-semibold cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Cards grid */}
      <div id="ferry-schedules-grid">
        {visible.length === 0 ? (
          <div className="text-center py-16 card p-8 max-w-md mx-auto">
            <FaShip className="mx-auto text-5xl mb-4 text-gray-300 dark:text-gray-600" />
            <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-1">No ferries found</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
              {searchMode === 'ship' && shipQuery
                ? `No ships matching "${shipQuery}".`
                : fromQuery || toQuery
                  ? `No ferries on route ${fromQuery || 'Any'} → ${toQuery || 'Any'}.`
                  : 'No ferries matching your search criteria.'}
            </p>
            <button
              onClick={() => {
                setShipQuery('');
                setFromQuery('');
                setToQuery('');
                setSelectedDate('');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-sm font-semibold shadow-md shadow-teal-500/25 hover:shadow-teal-500/40 hover:scale-105 transition-all cursor-pointer"
            >
              Clear Search &amp; Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visible.map((route, i) => (
              <RouteCard key={route.id} route={route} index={i} selectedDate={selectedDate} />
            ))}
          </div>
        )}
      </div>

      {/* Info notice */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-14 card p-6 bg-gradient-to-r from-teal-50 to-cyan-50
          dark:from-teal-900/20 dark:to-cyan-900/20"
      >
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          Important Information
        </h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            'Arrive at the port 30 minutes before departure',
            'Carry valid ID proof and booking confirmation',
            'Schedule may change due to weather conditions',
            'Online booking recommended during peak season',
          ].map((info) => (
            <div key={info} className="flex items-start gap-2.5">
              <FaCheckCircle className="text-teal-500 mt-0.5 flex-shrink-0 text-sm" />
              <span className="text-sm text-gray-700 dark:text-gray-300">{info}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// MapBoundsFitter — adjusts map viewport to show all plotted routes
// ══════════════════════════════════════════════════════════════════════════════
const isValidCoord = (lat, lng) => Number.isFinite(parseFloat(lat)) && Number.isFinite(parseFloat(lng));

const MapBoundsFitter = ({ routes }) => {
  const map = useMap();

  useEffect(() => {
    if (!routes || !routes.length) return;
    const pts = routes.flatMap(r => [
      isValidCoord(r.departure_lat, r.departure_lng) && [parseFloat(r.departure_lat), parseFloat(r.departure_lng)],
      isValidCoord(r.arrival_lat, r.arrival_lng) && [parseFloat(r.arrival_lat), parseFloat(r.arrival_lng)],
      ...(Array.isArray(r.waypoints) ? r.waypoints.filter(wp => Array.isArray(wp) && isValidCoord(wp[0], wp[1])) : []),
    ].filter(Boolean));

    if (pts.length < 2) return;
    try { map.fitBounds(pts, { padding: [48, 48], maxZoom: 11 }); }
    catch (_) { /* silently ignore if map not ready */ }
  }, [routes, map]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
};

// ══════════════════════════════════════════════════════════════════════════════
// RouteMapView
// ══════════════════════════════════════════════════════════════════════════════
const RouteMapView = ({ routes }) => {
  const [activeRoute, setActiveRoute] = useState(null);

  // Unique ports for markers
  const ports = useMemo(() => {
    const seen = {};
    (routes || []).forEach(r => {
      if (isValidCoord(r.departure_lat, r.departure_lng)) {
        seen[r.from] = { name: r.from, lat: parseFloat(r.departure_lat), lng: parseFloat(r.departure_lng), type: r.route_type };
      }
      if (isValidCoord(r.arrival_lat, r.arrival_lng)) {
        seen[r.to] = { name: r.to, lat: parseFloat(r.arrival_lat), lng: parseFloat(r.arrival_lng), type: r.route_type };
      }
    });
    return Object.values(seen);
  }, [routes]);

  // Esri World Imagery — single consistent satellite tile, no dark/light switching
  const TILE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
  const TILE_ATTR = 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community';

  return (
    <div className="space-y-4">
      {/* Map */}
      <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-gray-200/50
        dark:border-gray-700/50" style={{ height: 'clamp(340px, 60vh, 600px)' }}>
        <MapContainer
          center={[13.5, 86.5]}
          zoom={5}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom
          zoomControl
        >
          <TileLayer url={TILE_URL} attribution={TILE_ATTR} maxZoom={19} />

          {/* Port markers */}
          {ports.map(p => (
            <Marker
              key={p.name}
              position={[p.lat, p.lng]}
              icon={portIcon(p.type === 'inter_island')}
            >
              <Popup className="ferry-popup">
                <strong className="block text-gray-900 text-sm">{p.name}</strong>
                <span className="text-xs text-gray-500 capitalize">
                  {p.type === 'inter_island' ? 'Island port' : 'Mainland port'}
                </span>
              </Popup>
            </Marker>
          ))}

          {/* Route polylines */}
          {routes.map(route => {
            if (!isValidCoord(route.departure_lat, route.departure_lng) || !isValidCoord(route.arrival_lat, route.arrival_lng)) return null;
            const positions = [
              [parseFloat(route.departure_lat), parseFloat(route.departure_lng)],
              ...(Array.isArray(route.waypoints) ? route.waypoints : []),
              [parseFloat(route.arrival_lat), parseFloat(route.arrival_lng)],
            ];
            const { lineColor } = getStatus(route.status);
            return (
              <Polyline
                key={route.id}
                positions={positions}
                color={lineColor}
                weight={route.id === activeRoute?.id ? 5 : 3}
                opacity={route.id === activeRoute?.id ? 1 : 0.7}
                dashArray="9, 7"
                eventHandlers={{
                  click: () => setActiveRoute(r => r?.id === route.id ? null : route),
                }}
              >
                <Popup>
                  <strong className="text-gray-900 block mb-1">{route.ship_name}</strong>
                  <span className="text-xs text-gray-600 block">{route.from} → {route.to}</span>
                  {route.distance_nm && (
                    <span className="text-xs text-gray-500 block">
                      {route.distance_nm} nm · {route.duration_estimate}
                    </span>
                  )}
                </Popup>
              </Polyline>
            );
          })}

          <MapBoundsFitter routes={routes} />
        </MapContainer>

        {/* Legend overlay */}
        <div className="absolute bottom-3 left-3 z-[500] bg-white/90 dark:bg-gray-900/90
          backdrop-blur-sm rounded-xl px-3 py-2 shadow-lg border border-gray-200/50
          dark:border-gray-700/50 space-y-1">
          {[
            { color: '#14b8a6', label: 'On Time' },
            { color: '#f59e0b', label: 'Delayed' },
            { color: '#ef4444', label: 'Cancelled' },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div className="w-5 h-0.5 rounded" style={{
                background: color,
                backgroundImage: `repeating-linear-gradient(to right,${color} 0,${color} 5px,transparent 5px,transparent 9px)`
              }} />
              <span className="text-[10px] font-semibold text-gray-600 dark:text-gray-300">{label}</span>
            </div>
          ))}
          <hr className="border-gray-200 dark:border-gray-700 my-1" />
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-teal-600 border border-white/80" />
            <span className="text-[10px] font-semibold text-gray-600 dark:text-gray-300">Island port</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-blue-600 border border-white/80" />
            <span className="text-[10px] font-semibold text-gray-600 dark:text-gray-300">Mainland port</span>
          </div>
        </div>
      </div>

      {/* Mobile bottom-sheet style detail card — shown when a route line is clicked */}
      {activeRoute && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="card p-5 border-l-4"
          style={{ borderLeftColor: getStatus(activeRoute.status).lineColor }}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="font-bold text-gray-900 dark:text-white">{activeRoute.ship_name}</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {activeRoute.from} → {activeRoute.to}
              </p>
            </div>
            <button
              onClick={() => setActiveRoute(null)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1"
            >
              ✕
            </button>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            {activeRoute.distance_nm && (
              <span className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                <FaRuler className="text-teal-500" /> {activeRoute.distance_nm} nm
              </span>
            )}
            {activeRoute.duration_estimate && (
              <span className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                <FaClock className="text-teal-500" /> {activeRoute.duration_estimate}
              </span>
            )}
            <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold
              ${getStatus(activeRoute.status).bg} ${getStatus(activeRoute.status).text}`}>
              {getStatus(activeRoute.status).label}
            </span>
          </div>
        </motion.div>
      )}

      {/* Route list below map on desktop */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {routes.map(route => {
          const { bg, text, label, lineColor } = getStatus(route.status);
          const isActive = activeRoute?.id === route.id;
          return (
            <button
              key={route.id}
              onClick={() => setActiveRoute(r => r?.id === route.id ? null : route)}
              className={`text-left p-4 rounded-2xl border-2 transition-all duration-200
                ${isActive
                  ? 'shadow-lg scale-[1.02]'
                  : 'border-transparent bg-white dark:bg-gray-800 hover:shadow-md hover:scale-[1.01]'}`}
              style={isActive ? { borderColor: lineColor } : {}}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                  {route.ship_name}
                </span>
                <span className={`flex-shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${bg} ${text}`}>
                  {label}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {route.from} → {route.to}
              </p>
              {route.distance_nm && (
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  {route.distance_nm} nm · {route.duration_estimate}
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// Ferries — top-level page component
// ══════════════════════════════════════════════════════════════════════════════
const FILTERS = [
  { key: 'all', label: 'All Routes' },
  { key: 'mainland_to_island', label: 'Getting to Andaman' },
  { key: 'inter_island', label: 'Island Hopping' },
];

const Ferries = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toggle, setToggle] = useState('schedule');   // 'schedule' | 'map'
  const [filter, setFilter] = useState('all');

  // ── Initial fetch + realtime listener on ship_schedule ──────────────────────
  useEffect(() => {
    let cancelled = false;
    const fetchRoutes = async () => {
      try {
        const { data: rows } = await axios.get('/api/ship-schedule');
        if (!cancelled) setData(rows);
      } catch {
        if (!cancelled) setData(FALLBACK);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchRoutes();

    const channel = supabase
      .channel('public:ship_schedule_client')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ship_schedule' }, () => {
        fetchRoutes();
      })
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, []);

  // ── Shared filter applied to both views ─────────────────────────────────────
  const filteredData = useMemo(() => {
    if (filter === 'all') return data;
    return data.filter(r => (r.route_type ?? 'inter_island') === filter);
  }, [data, filter]);

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-14 px-4">
      <div className="max-w-7xl mx-auto">

        {/* ── Page header ──────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-3.5 sm:gap-5 mb-4 flex-wrap">
            <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 md:w-[5.25rem] md:h-[5.25rem] rounded-2xl md:rounded-3xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white shadow-lg shadow-teal-500/30 shrink-0">
              <FaShip className="text-3xl sm:text-4xl md:text-5xl" />
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white">
              Sail the <span className="gradient-text"> Emerald Isles</span>
            </h1>
          </div>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            From catamarans to jetty crossings, plan every sea leg of your Andaman &amp; Nicobar journey in one place.
          </p>
        </motion.div>

        {/* ── Segmented toggle (Schedule / Map) with smooth sliding motion ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex justify-center mb-6"
        >
          <div className="relative flex bg-gray-100 dark:bg-gray-800 rounded-2xl p-1 gap-1 shadow-inner">
            {[
              { key: 'schedule', Icon: FaListAlt, label: 'Schedule' },
              { key: 'map', Icon: FaMapMarkedAlt, label: 'Map' },
            ].map(({ key, Icon, label }) => {
              const isActive = toggle === key;
              return (
                <button
                  key={key}
                  id={`ferries-tab-${key}`}
                  onClick={() => setToggle(key)}
                  className={`relative z-10 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-colors duration-200
                    min-h-[44px] min-w-[120px]
                    ${isActive
                      ? 'text-white'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'}`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeFerryViewPill"
                      className="absolute inset-0 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-xl shadow-md shadow-teal-500/30 -z-10"
                      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                    />
                  )}
                  <Icon className="text-base" />
                  {label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* ── Route-type filter (ONLY shown for Map section as instructed) ── */}
        {toggle === 'map' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="flex flex-wrap justify-center gap-2 mb-8"
          >
            <MdFilterList className="self-center text-gray-400 text-lg mr-1" />
            <div className="flex flex-wrap gap-2">
              {FILTERS.map(({ key, label }) => {
                const isActive = filter === key;
                return (
                  <button
                    key={key}
                    onClick={() => setFilter(key)}
                    className={`relative z-10 px-4 py-2 rounded-xl text-sm font-semibold transition-colors duration-200
                      min-h-[40px]
                      ${isActive
                        ? 'text-white'
                        : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:shadow-md'}`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeFerryFilterPill"
                        className="absolute inset-0 bg-teal-500 rounded-xl shadow-md shadow-teal-500/20 -z-10"
                        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                      />
                    )}
                    {label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ── Conditional view ─────────────────────────────────────────────── */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="flex gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-gray-700" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-xl mb-4" />
                <div className="flex gap-2">
                  {[...Array(3)].map((_, j) => (
                    <div key={j} className="h-7 w-12 bg-gray-200 dark:bg-gray-700 rounded-lg" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : toggle === 'schedule' ? (
          <ScheduleView routes={data} />
        ) : (
          <RouteMapView routes={filteredData} />
        )}

      </div>
    </div>
  );
};

export default Ferries;
