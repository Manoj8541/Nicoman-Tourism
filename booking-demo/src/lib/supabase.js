import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const BASE_URL = import.meta.env.BASE_URL || '/';

export const PORTAL_URL =
  import.meta.env.VITE_MAIN_PORTAL_URL ||
  import.meta.env.VITE_PORTAL_URL ||
  (typeof window !== 'undefined' && window.location.port === '5174'
    ? 'http://localhost:5173/'
    : '/');

export const resolveApiUrl = () =>
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined'
    ? window.location.port === '5174'
      ? 'http://localhost:5000'
      : window.location.origin
    : '');

export const isUUID = (str) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    String(str || '')
  );

export const formatIndianDate = (iso) => {
  if (!iso || typeof iso !== 'string') return iso;
  const match = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : iso;
};

export const formatDisplayDate = (isoStr) => {
  if (!isoStr) return '';
  const d = new Date(`${isoStr}T00:00:00`);
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const parseClosedDates = (raw) =>
  Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

/**
 * Check whether any entry in a closed_dates list overlaps targetDates.
 * Supports single ISO dates or range entries separated by ':', '->', or ' to '.
 */
export const findClosedDateConflict = (closedDates, targetDates) => {
  const closed = parseClosedDates(closedDates);
  if (closed.length === 0 || !targetDates || targetDates.length === 0) return null;

  for (const cd of closed) {
    const entry = String(cd).trim();
    if (!entry) continue;
    if (entry.includes(':') || entry.includes(' to ') || entry.includes('→')) {
      const [rangeStart, rangeEnd] = entry.split(/[:→]|\s+to\s+/).map((s) => s.trim());
      if (rangeStart && rangeEnd && targetDates.some((d) => d >= rangeStart && d <= rangeEnd)) {
        return { type: 'range', start: rangeStart, end: rangeEnd };
      }
    } else if (targetDates.includes(entry)) {
      return { type: 'single', date: entry };
    }
  }
  return null;
};

/**
 * Sum booked vehicle counts by model_id from rental booking rows.
 */
export const sumRentalBookedItems = (records, { includeLegacyFallback = false } = {}) => {
  const counts = {};
  if (!Array.isArray(records)) return counts;

  const legacyMatchers = [
    ['jupiter', 'jupiter-125'],
    ['activa', 'activa-6g'],
    ['classic', 'classic-350'],
    ['hunter', 'hunter-350'],
    ['thar', 'thar-4x4'],
  ];

  records.forEach((b) => {
    let rawItems = b.items;
    if (typeof rawItems === 'string') {
      try {
        rawItems = JSON.parse(rawItems);
      } catch {
        rawItems = [];
      }
    }

    if (Array.isArray(rawItems) && rawItems.length > 0) {
      rawItems.forEach((it) => {
        const modelKey = it.model_id || it.id;
        if (modelKey) {
          counts[modelKey] = (counts[modelKey] || 0) + (Number(it.qty) || 1);
        }
      });
    } else if (includeLegacyFallback && b.vehicle_name) {
      const vName = b.vehicle_name.toLowerCase();
      const matched = legacyMatchers.find(([keyword]) => vName.includes(keyword));
      if (matched) {
        const [, modelKey] = matched;
        counts[modelKey] = (counts[modelKey] || 0) + (Number(b.vehicles) || 1);
      }
    }
  });

  return counts;
};

/**
 * Extract booked room/seat/vehicle unit codes from existing Supabase booking records.
 */
export const extractBookedUnitsFromRecords = (records) => {
  const bookedSet = new Set();
  if (!Array.isArray(records)) return bookedSet;

  records.forEach((rec) => {
    if (rec.status === 'cancelled' || rec.status === 'cancelled_maintenance') return;

    if (rec.booking_ref) {
      const match = rec.booking_ref.match(/(?:HTL|FRY|RNT)-([A-Za-z0-9\-_,]+)-ANI/i);
      if (match && match[1]) {
        match[1]
          .split(/[-_,]+/)
          .filter(Boolean)
          .forEach((u) => bookedSet.add(u.toUpperCase()));
      }
    }
  });

  return bookedSet;
};

/**
 * Insert a booking record via Supabase with automatic backend API fallback.
 */
export const persistBookingWithFallback = async ({ table, apiEndpoint, payload, idPrefix }) => {
  const apiUrl = resolveApiUrl();
  let savedRecord = null;

  const { error: insertErr } = await supabase.from(table).insert([payload]);

  if (insertErr) {
    console.warn('[Payment] Direct database insert failed, trying backend API fallback:', insertErr.message);
    const res = await fetch(`${apiUrl}${apiEndpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const apiRes = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(apiRes.error || 'Booking rejected by server');
    }
    if (apiRes.data) savedRecord = apiRes.data;
  }

  if (!savedRecord) {
    savedRecord = { ...payload, id: `${idPrefix}-${Date.now()}`, booking_ref: payload.booking_ref };
  }
  return savedRecord;
};
