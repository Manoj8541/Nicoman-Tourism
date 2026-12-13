import React, { useRef, useMemo } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  FaShip,
  FaAnchor,
  FaMapMarkerAlt,
  FaBan,
  FaClock,
  FaRuler,
  FaWrench,
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import {
  getStatus,
  formatIndianDate,
  formatIndianBlackoutEntry,
  isFerryDateBlackedOut,
} from './ferryConstants';

const RouteConnector = ({ status, isOperating = true }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '-60px 0px', once: false });
  const active = status === 'on_time' && isOperating;

  return (
    <div ref={ref} className="flex-1 mx-3 relative h-8 flex items-center min-w-0">
      <div
        className={`absolute left-0 right-0 top-1/2 -translate-y-1/2 h-0.5 rounded-full transition-colors duration-300 ${
          active
            ? 'bg-gradient-to-r from-teal-400 via-cyan-400 to-teal-400'
            : 'bg-gray-200 dark:bg-gray-700'
        }`}
      />

      <motion.div
        className="absolute top-1/2 -translate-y-1/2"
        animate={active && inView ? { left: ['2%', '78%', '2%'] } : { left: '40%' }}
        transition={
          active && inView
            ? { duration: 3.5, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.2 }
        }
        style={{ position: 'absolute' }}
      >
        <div
          className={`w-7 h-7 rounded-full flex items-center justify-center shadow-md transition-colors duration-300 ${
            active
              ? 'bg-gradient-to-br from-teal-500 to-cyan-500 text-white'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500'
          }`}
        >
          <FaShip className="text-xs" />
        </div>
      </motion.div>
    </div>
  );
};

export default function RouteCard({ route, index, selectedDate }) {
  const { bg, text, Icon, label } = getStatus(route.status);
  const { user, profile } = useAuth();
  const fare = route.price || route.fare || 1250;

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
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.35) }}
      className={`card p-5 group transition-all duration-300 h-full flex flex-col ${
        isGreyedOut
          ? 'opacity-65 grayscale-[20%] bg-gray-50/70 dark:bg-gray-800/40 border-gray-200/60 dark:border-gray-700/50'
          : 'hover:border-teal-500/50'
      }`}
    >
      {/* Ship name + status */}
      <div className="flex items-start justify-between gap-2 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-12 h-12 flex-shrink-0 rounded-xl flex items-center justify-center text-white shadow-md transition-transform ${
              isGreyedOut
                ? 'bg-gray-400 dark:bg-gray-600'
                : 'bg-gradient-to-br from-blue-500 to-cyan-500 group-hover:scale-110'
            }`}
          >
            <FaShip className="text-xl" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-gray-900 dark:text-white text-sm leading-snug line-clamp-2">
              {route.ship_name}
            </h3>
            {route.route_type && (
              <span className="text-[10px] font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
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

      {/* Route row */}
      <div className="flex items-center gap-1 mb-5">
        <div className="text-center flex-shrink-0 w-16">
          <div className={`w-9 h-9 mx-auto mb-1.5 rounded-full flex items-center justify-center ${isGreyedOut ? 'bg-gray-100 dark:bg-gray-800' : 'bg-teal-100 dark:bg-teal-900/30'}`}>
            <FaAnchor className={isGreyedOut ? 'text-gray-400 dark:text-gray-600 text-xs' : 'text-teal-600 dark:text-teal-400 text-xs'} />
          </div>
          <p className="text-xs font-semibold text-gray-900 dark:text-white leading-tight">{route.from}</p>
          <p className="text-[10px] text-gray-500 mt-0.5">{route.departure_time}</p>
        </div>

        <RouteConnector status={route.status} isOperating={isOperating} />

        <div className="text-center flex-shrink-0 w-16">
          <div className={`w-9 h-9 mx-auto mb-1.5 rounded-full flex items-center justify-center ${isGreyedOut ? 'bg-gray-100 dark:bg-gray-800' : 'bg-cyan-100 dark:bg-cyan-900/30'}`}>
            <FaMapMarkerAlt className={isGreyedOut ? 'text-gray-400 dark:text-gray-600 text-xs' : 'text-cyan-600 dark:text-cyan-400 text-xs'} />
          </div>
          <p className="text-xs font-semibold text-gray-900 dark:text-white leading-tight">{route.to}</p>
          <p className="text-[10px] text-gray-500 mt-0.5">{route.arrival_time}</p>
        </div>
      </div>

      {/* Meta row */}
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
            <span className="text-[11px] font-medium text-gray-400 dark:text-gray-500">/ passenger</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-1 max-w-[55%]">
          {(route.days || []).map((day) => {
            const isMatch = dayMatch?.dayName === day || (dayMatch?.runsToday && day === 'Daily');
            return (
              <span
                key={day}
                className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-all ${
                  isMatch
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

      {/* Book button */}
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
            days: Array.isArray(route.days) ? route.days.join(',') : route.days || 'Daily',
          });
          if (profile?.full_name) params.set('guestName', profile.full_name);
          if (user.email) params.set('guestEmail', user.email);
          if (profile?.phone) params.set('guestPhone', profile.phone);
          if (user.id) params.set('userId', user.id);
          const bookingUrl = base ? `${base}/book/?${params.toString()}` : `/book/?${params.toString()}`;
          window.open(bookingUrl, '_blank', 'noopener,noreferrer');
        }}
        className={`mt-auto w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
          isGreyedOut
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
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Sign in to Book
          </>
        ) : (
          <>Check Availability &amp; Book</>
        )}
      </button>
    </motion.div>
  );
}
