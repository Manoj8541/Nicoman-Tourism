import { FaCheckCircle, FaExclamationCircle, FaBan } from 'react-icons/fa';

// Format ISO YYYY-MM-DD date or range to Indian standard DD-MM-YYYY
export const formatIndianDate = (iso) => {
  const parts = String(iso || '').trim().split('-');
  return parts.length === 3 && parts[0].length === 4 ? `${parts[2]}-${parts[1]}-${parts[0]}` : iso;
};

export const formatIndianBlackoutEntry = (cd) => {
  const str = String(cd || '').trim();
  if (str.includes(':') || str.includes(' to ') || str.includes('→')) {
    const [s, e] = str.split(/[:→]|\s+to\s+/).map((p) => p.trim());
    return `${formatIndianDate(s)} to ${formatIndianDate(e)}`;
  }
  return formatIndianDate(str);
};

// Helper to check if a YYYY-MM-DD date falls in closed_dates (single dates or YYYY-MM-DD:YYYY-MM-DD ranges)
export function isFerryDateBlackedOut(dateStr, rawClosed) {
  if (!dateStr || !rawClosed) return false;
  const closed = Array.isArray(rawClosed)
    ? rawClosed
    : typeof rawClosed === 'string'
      ? rawClosed.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
  for (const cd of closed) {
    const entry = String(cd).trim();
    if (!entry) continue;
    if (entry.includes(':') || entry.includes(' to ') || entry.includes('→')) {
      const [start, end] = entry.split(/[:→]|\s+to\s+/).map((s) => s.trim());
      if (start && end && dateStr >= start && dateStr <= end) return true;
    } else if (entry === dateStr) {
      return true;
    }
  }
  return false;
}

export const FALLBACK_FERRY_ROUTES = [
  {
    id: 1,
    ship_name: 'MV Makruzz Gold Express',
    from: 'Port Blair',
    to: 'Havelock Island',
    departure_time: '08:15 AM',
    arrival_time: '10:30 AM',
    status: 'on_time',
    price: 1550,
    days: ['Daily'],
    route_type: 'inter_island',
    distance_nm: 54,
    duration_estimate: '2h 15m',
    departure_lat: 11.6742,
    departure_lng: 92.7462,
    arrival_lat: 11.9775,
    arrival_lng: 92.9958,
    waypoints: null,
  },
  {
    id: 2,
    ship_name: 'MV Coastal Cruise',
    from: 'Havelock Island',
    to: 'Neil Island',
    departure_time: '11:00 AM',
    arrival_time: '12:00 PM',
    status: 'on_time',
    price: 950,
    days: ['Tue', 'Thu', 'Sat'],
    route_type: 'inter_island',
    distance_nm: 14,
    duration_estimate: '1h',
    departure_lat: 11.9775,
    departure_lng: 92.9958,
    arrival_lat: 11.8287,
    arrival_lng: 92.9020,
    waypoints: null,
  },
  {
    id: 3,
    ship_name: 'Green Ocean I',
    from: 'Port Blair',
    to: 'Neil Island',
    departure_time: '06:30 AM',
    arrival_time: '09:00 AM',
    status: 'on_time',
    price: 1100,
    days: ['Mon', 'Wed', 'Fri'],
    route_type: 'inter_island',
    distance_nm: 37,
    duration_estimate: '2h 30m',
    departure_lat: 11.6742,
    departure_lng: 92.7462,
    arrival_lat: 11.8287,
    arrival_lng: 92.9020,
    waypoints: null,
  },
  {
    id: 4,
    ship_name: 'ITT Majestic Catamaran',
    from: 'Havelock Island',
    to: 'Port Blair',
    departure_time: '04:00 PM',
    arrival_time: '06:30 PM',
    status: 'on_time',
    price: 1650,
    days: ['Daily'],
    route_type: 'inter_island',
    distance_nm: 54,
    duration_estimate: '2h 30m',
    departure_lat: 11.9775,
    departure_lng: 92.9958,
    arrival_lat: 11.6742,
    arrival_lng: 92.7462,
    waypoints: null,
  },
  {
    id: 5,
    ship_name: 'MV Nalanda',
    from: 'Kolkata',
    to: 'Port Blair',
    departure_time: '07:00 PM',
    arrival_time: '07:00 PM +2',
    status: 'on_time',
    price: 2800,
    days: ['Wed', 'Sun'],
    route_type: 'mainland_to_island',
    distance_nm: 756,
    duration_estimate: '60h',
    departure_lat: 22.5543,
    departure_lng: 88.3284,
    arrival_lat: 11.6742,
    arrival_lng: 92.7462,
    waypoints: null,
  },
  {
    id: 6,
    ship_name: 'MV Vizag Gold Express',
    from: 'Vishakapattanam',
    to: 'Port Blair',
    departure_time: '09:00 PM',
    arrival_time: '03:00 PM +2',
    status: 'on_time',
    price: 2650,
    days: ['Tue', 'Sat'],
    route_type: 'mainland_to_island',
    distance_nm: 684,
    duration_estimate: '64h',
    departure_lat: 17.7048,
    departure_lng: 83.2952,
    arrival_lat: 11.6742,
    arrival_lng: 92.7462,
    waypoints: null,
  },
];

export const STATUS_CONFIG = {
  on_time: {
    bg: 'bg-emerald-100 dark:bg-emerald-900/30',
    text: 'text-emerald-600 dark:text-emerald-400',
    Icon: FaCheckCircle,
    label: 'On Time',
    lineColor: '#14b8a6',
  },
  delayed: {
    bg: 'bg-amber-100  dark:bg-amber-900/30',
    text: 'text-amber-600  dark:text-amber-400',
    Icon: FaExclamationCircle,
    label: 'Delayed',
    lineColor: '#f59e0b',
  },
  cancelled: {
    bg: 'bg-red-100    dark:bg-red-900/30',
    text: 'text-red-500    dark:text-red-400',
    Icon: FaBan,
    label: 'Cancelled',
    lineColor: '#ef4444',
  },
};

export const getStatus = (s) => STATUS_CONFIG[s] ?? STATUS_CONFIG.cancelled;

export const FERRY_FILTERS = [
  { key: 'all', label: 'All Routes' },
  { key: 'mainland_to_island', label: 'Getting to Andaman' },
  { key: 'inter_island', label: 'Island Hopping' },
];

export const isValidCoord = (lat, lng) =>
  Number.isFinite(parseFloat(lat)) && Number.isFinite(parseFloat(lng));
