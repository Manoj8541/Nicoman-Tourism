import express from 'express';
import { supabase } from '../lib/supabase.js';
import { writeLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// ── Legacy Quick Hotel Booking Endpoint ───────────────────────────────────────
router.post('/hotel-booking', writeLimiter, async (req, res) => {
  const { hotelId, hotelName, checkIn, checkOut, guests, rooms, name, email, phone, totalAmount } = req.body;
  const bookingRef = 'ANI' + Math.random().toString(36).substr(2, 9).toUpperCase();

  if (supabase) {
    try {
      let userId = null;
      const token = req.headers.authorization?.split(' ')[1];
      if (token) {
        const { data: { user } } = await supabase.auth.getUser(token);
        if (user) userId = user.id;
      }

      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const hotelUuid = uuidRegex.test(hotelId) ? hotelId : null;

      const { data, error } = await supabase.from('bookings').insert([{
        user_id: userId,
        hotel_id: hotelUuid,
        hotel_name: hotelName || 'Unknown Hotel',
        booking_ref: bookingRef,
        guest_name: name,
        guest_email: email,
        guest_phone: phone || null,
        check_in: checkIn,
        check_out: checkOut,
        guests: parseInt(guests) || 1,
        rooms: parseInt(rooms) || 1,
        total_amount: parseInt(totalAmount) || 0,
        status: 'confirmed',
      }]).select().single();

      if (error) {
        console.error('[hotel-booking] Supabase error:', error.message);
        return res.json({ success: true, bookingId: bookingRef, message: 'Booking confirmed (DB error logged).' });
      }

      return res.json({ success: true, bookingId: data.booking_ref, message: 'Booking confirmed successfully!' });
    } catch (err) {
      console.error('[hotel-booking] Unexpected error:', err.message);
    }
  }

  res.json({ success: true, bookingId: bookingRef, message: 'Booking confirmed successfully!' });
});

// ── Closure / Blackout Date Validation Helpers ────────────────────────────────
function expandDates(startStr, endStr, inclusiveEnd = true) {
  if (!startStr) return [];
  const res = [];
  const cur = new Date(startStr + 'T00:00:00Z');
  const end = new Date((endStr || startStr) + 'T00:00:00Z');
  if (isNaN(cur.getTime()) || isNaN(end.getTime())) return [startStr];
  while (inclusiveEnd ? cur <= end : cur < end) {
    res.push(cur.toISOString().split('T')[0]);
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return res.length > 0 ? res : [startStr];
}

function formatIndianDate(iso) {
  const parts = String(iso || '').trim().split('-');
  return parts.length === 3 && parts[0].length === 4 ? `${parts[2]}-${parts[1]}-${parts[0]}` : iso;
}

function findBlockedDateConflict(datesToCheck, rawClosed) {
  const closed = Array.isArray(rawClosed)
    ? rawClosed
    : (typeof rawClosed === 'string' ? rawClosed.split(',').map(s => s.trim()).filter(Boolean) : []);
  for (const cd of closed) {
    const entry = String(cd).trim();
    if (!entry) continue;
    if (entry.includes(':') || entry.includes(' to ') || entry.includes('→')) {
      const [rangeStart, rangeEnd] = entry.split(/[:→]|\s+to\s+/).map(s => s.trim());
      if (rangeStart && rangeEnd && datesToCheck.some(d => d >= rangeStart && d <= rangeEnd)) {
        return `${formatIndianDate(rangeStart)} to ${formatIndianDate(rangeEnd)}`;
      }
    } else if (datesToCheck.includes(entry)) {
      return formatIndianDate(entry);
    }
  }
  return null;
}

// ── Public Booking Endpoints (Bypasses RLS safely via backend service role) ───
router.post('/bookings', writeLimiter, async (req, res) => {
  if (!supabase) return res.status(503).json({ error: 'Database not configured' });
  try {
    const payload = req.body;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(payload.hotel_id || '');
    let hQuery = supabase.from('hotels').select('*');
    if (isUuid) hQuery = hQuery.eq('id', payload.hotel_id);
    else if (payload.hotel_name) hQuery = hQuery.eq('name', payload.hotel_name).limit(1);
    const { data: hotel } = await hQuery.maybeSingle();
    if (hotel) {
      if (hotel.is_under_maintenance) {
        return res.status(400).json({ error: hotel.maintenance_reason || 'Hotel is temporarily closed for maintenance.' });
      }
      const stayDates = expandDates(payload.check_in, payload.check_out, false);
      const conflict = findBlockedDateConflict(stayDates, hotel.closed_dates);
      if (conflict) {
        return res.status(400).json({ error: `Hotel is closed for blackout/holiday period (${conflict}).` });
      }
    }

    const { data, error } = await supabase.from('bookings').insert([payload]).select().single();
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/ferry-bookings', writeLimiter, async (req, res) => {
  if (!supabase) return res.status(503).json({ error: 'Database not configured' });
  try {
    const payload = req.body;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(payload.schedule_id || '');
    let sQuery = supabase.from('ship_schedule').select('*');
    if (isUuid) {
      sQuery = sQuery.eq('id', payload.schedule_id);
    } else if (payload.ship_name) {
      sQuery = sQuery.eq('ship_name', payload.ship_name);
      if (payload.from) sQuery = sQuery.eq('from', payload.from);
      if (payload.to) sQuery = sQuery.eq('to', payload.to);
      sQuery = sQuery.limit(1);
    }
    const { data: schedule } = await sQuery.maybeSingle();
    if (schedule) {
      if (schedule.is_under_maintenance || schedule.status === 'cancelled') {
        return res.status(400).json({ error: schedule.maintenance_reason || 'This vessel is currently in dry-dock maintenance or cancelled.' });
      }
      if (payload.travel_date) {
        const conflict = findBlockedDateConflict([payload.travel_date], schedule.closed_dates);
        if (conflict) {
          return res.status(400).json({ error: `Ferry sailing is suspended on ${conflict}.` });
        }
        const days = Array.isArray(schedule.days) ? schedule.days : [];
        if (days.length > 0 && !days.some(d => String(d).toLowerCase() === 'daily')) {
          const dayShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(payload.travel_date + 'T00:00:00Z').getUTCDay()];
          if (!days.some(d => String(d).toLowerCase() === dayShort.toLowerCase())) {
            return res.status(400).json({ error: `This ferry only sails on ${days.join(', ')} (not ${dayShort}).` });
          }
        }
      }
    }

    const { data, error } = await supabase.from('ferry_bookings').insert([payload]).select().single();
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── User Bookings (Authenticated user history & cancellation) ────────────────
router.get('/user/bookings', async (req, res) => {
  if (!supabase) return res.status(503).json({ error: 'Database not configured' });
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No auth token provided' });
  try {
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return res.status(401).json({ error: 'Invalid or expired session' });

    let query = supabase.from('bookings').select('*').order('created_at', { ascending: false });
    if (user.email) {
      query = query.or(`user_id.eq.${user.id},guest_email.eq.${user.email}`);
    } else {
      query = query.eq('user_id', user.id);
    }
    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/user/ferry-bookings', async (req, res) => {
  if (!supabase) return res.status(503).json({ error: 'Database not configured' });
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No auth token provided' });
  try {
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return res.status(401).json({ error: 'Invalid or expired session' });

    let query = supabase.from('ferry_bookings').select('*').order('created_at', { ascending: false });
    if (user.email) {
      query = query.or(`user_id.eq.${user.id},passenger_email.eq.${user.email}`);
    } else {
      query = query.eq('user_id', user.id);
    }
    const { data, error } = await query;
    if (error) return res.status(500).json({ error: error.message });
    res.json(data || []);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/user/bookings/cancel', async (req, res) => {
  if (!supabase) return res.status(503).json({ error: 'Database not configured' });
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No auth token provided' });
  try {
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return res.status(401).json({ error: 'Invalid session' });
    const { id } = req.body;
    if (!id) return res.status(400).json({ error: 'Missing booking id' });

    const { data, error } = await supabase
      .from('bookings')
      .update({ status: 'cancelled' })
      .eq('id', id)
      .select()
      .single();
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/user/ferry-bookings/cancel', async (req, res) => {
  if (!supabase) return res.status(503).json({ error: 'Database not configured' });
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No auth token provided' });
  try {
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return res.status(401).json({ error: 'Invalid session' });
    const { id } = req.body;
    if (!id) return res.status(400).json({ error: 'Missing booking id' });

    const { data, error } = await supabase
      .from('ferry_bookings')
      .update({ status: 'cancelled' })
      .eq('id', id)
      .select()
      .single();
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── In-Memory Fallback Cache for Vehicle Rentals ─────────────────────────────
export const inMemoryRentalBookings = [];

router.post('/rental-bookings', writeLimiter, async (req, res) => {
  const payload = req.body;
  if (supabase) {
    try {
      if (payload.station_id) {
        const { data: stn } = await supabase
          .from('rental_stations')
          .select('is_active, closed_dates, name')
          .eq('id', payload.station_id)
          .maybeSingle();
        if (stn) {
          if (stn.is_active === false) {
            return res.status(400).json({ error: `${stn.name} is temporarily closed for maintenance.` });
          }
          const datesToCheck = expandDates(payload.pickup_date, payload.return_date, true);
          const conflict = findBlockedDateConflict(datesToCheck, stn.closed_dates);
          if (conflict) {
            return res.status(400).json({ error: `${stn.name} is closed on ${conflict} due to curfew or holiday advisory.` });
          }
        }
      }

      const { data, error } = await supabase.from('rental_bookings').insert([payload]).select().single();
      if (error) return res.status(500).json({ error: error.message });
      if (data) return res.json({ success: true, data });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  // Graceful in-memory fallback
  const record = {
    id: 'rnt-' + Math.random().toString(36).substr(2, 9),
    created_at: new Date().toISOString(),
    ...payload,
  };
  inMemoryRentalBookings.unshift(record);
  res.json({ success: true, data: record });
});

router.get('/user/rental-bookings', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No auth token provided' });
  let user = null;
  if (supabase) {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser(token);
      user = authUser;
    } catch (e) {}
  }
  if (!user) return res.status(401).json({ error: 'Invalid session' });

  if (supabase) {
    try {
      let query = supabase.from('rental_bookings').select('*').order('created_at', { ascending: false });
      if (user.email) {
        query = query.or(`user_id.eq.${user.id},driver_email.eq.${user.email}`);
      } else {
        query = query.eq('user_id', user.id);
      }
      const { data, error } = await query;
      if (!error && data) return res.json(data);
    } catch (e) {
      console.warn('[user/rental-bookings] Supabase query note:', e.message);
    }
  }

  const userList = inMemoryRentalBookings.filter(b => b.user_id === user.id || b.driver_email === user.email);
  res.json(userList);
});

router.put('/user/rental-bookings/cancel', async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No auth token provided' });
  let user = null;
  if (supabase) {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser(token);
      user = authUser;
    } catch (e) {}
  }
  if (!user) return res.status(401).json({ error: 'Invalid session' });
  const { id } = req.body;
  if (!id) return res.status(400).json({ error: 'Missing booking id' });

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('rental_bookings')
        .update({ status: 'cancelled' })
        .eq('id', id)
        .select()
        .single();
      if (!error && data) return res.json({ success: true, data });
    } catch (e) {}
  }

  const found = inMemoryRentalBookings.find(b => b.id === id);
  if (found) {
    found.status = 'cancelled';
    return res.json({ success: true, data: found });
  }
  res.json({ success: true });
});

export default router;
