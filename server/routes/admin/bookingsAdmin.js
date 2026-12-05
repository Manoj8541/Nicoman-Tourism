import express from 'express';
import { supabase } from '../../lib/supabase.js';
import { requireAdmin } from '../../middleware/auth.js';
import { inMemoryRentalBookings } from '../bookings.js';
import { rentalStationsStore } from '../../data/rentalStations.js';
import {
  ALL_HOTEL_ROOMS,
  ALL_FERRY_SEATS,
  updateConflictableBooking,
} from '../../utils/adminCrud.js';

const router = express.Router();

// ── Admin: Hotel Bookings (with Conflict Detection) ───────────────────────────
router.get('/admin/bookings', requireAdmin, async (_req, res) => {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.put('/admin/bookings', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });

  try {
    const result = await updateConflictableBooking({
      table: 'bookings',
      id,
      notFoundMessage: 'Booking not found',
      reqBody: req.body,
      unitPool: ALL_HOTEL_ROOMS,
      refPrefix: 'HTL',
      formatConflictMessage: (units) =>
        `Room ${units.join(', ')} is currently occupied by another confirmed guest on these dates.`,
      fetchActiveBookings: async (target) => {
        const { data } = await supabase
          .from('bookings')
          .select('*')
          .eq('status', 'confirmed')
          .eq('hotel_name', target.hotel_name)
          .neq('id', id)
          .lt('check_in', target.check_out)
          .gt('check_out', target.check_in);
        return data;
      },
    });
    res.status(result.statusCode).json(result.body);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/admin/bookings', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ── Admin: Ferry Bookings (with Conflict Detection) ───────────────────────────
router.get('/admin/ferry-bookings', requireAdmin, async (_req, res) => {
  const { data, error } = await supabase
    .from('ferry_bookings')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.put('/admin/ferry-bookings', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });

  try {
    const result = await updateConflictableBooking({
      table: 'ferry_bookings',
      id,
      notFoundMessage: 'Ferry booking not found',
      reqBody: req.body,
      unitPool: ALL_FERRY_SEATS,
      refPrefix: 'FRY',
      formatConflictMessage: (units) =>
        `Seat ${units.join(', ')} is already booked by another passenger for this voyage.`,
      fetchActiveBookings: async (target) => {
        const { data } = await supabase
          .from('ferry_bookings')
          .select('*')
          .eq('status', 'confirmed')
          .eq('ship_name', target.ship_name)
          .eq('travel_date', target.travel_date)
          .neq('id', id);
        return data;
      },
    });
    res.status(result.statusCode).json(result.body);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/admin/ferry-bookings', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  const { error } = await supabase.from('ferry_bookings').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ── Admin: Vehicle & Scooter Rentals Bookings ────────────────────────────────
router.get('/admin/rental-bookings', requireAdmin, async (_req, res) => {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('rental_bookings')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return res.json(data);
    } catch (e) {
      console.warn('[admin/rental-bookings] Supabase query note:', e.message);
    }
  }
  res.json(inMemoryRentalBookings || []);
});

router.put('/admin/rental-bookings', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  const { status, new_unit } = req.body;

  try {
    let target = null;
    if (supabase) {
      const { data } = await supabase.from('rental_bookings').select('*').eq('id', id).maybeSingle();
      target = data;
    }
    if (!target) {
      target = inMemoryRentalBookings.find((b) => b.id === id);
    }
    if (!target) return res.status(404).json({ error: 'Rental booking not found' });

    let updatedRef = target.booking_ref;
    if (status === 'confirmed' && new_unit) {
      const randHex = Math.random().toString(36).substring(2, 7).toUpperCase();
      updatedRef = `RNT-${new_unit.toUpperCase()}-ANI${randHex}`;
    }

    const updatePayload = {
      ...(status && { status }),
      ...(req.body.maintenance_reason !== undefined && { maintenance_reason: req.body.maintenance_reason }),
      ...(req.body.refund_status !== undefined && { refund_status: req.body.refund_status }),
      updated_at: new Date().toISOString(),
    };
    if (new_unit) updatePayload.booking_ref = updatedRef;

    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('rental_bookings')
          .update(updatePayload)
          .eq('id', id)
          .select()
          .single();
        if (!error && data) return res.json(data);
      } catch (e) {
        console.warn('[admin/rental-bookings] update fallback:', e.message);
      }
    }

    Object.assign(target, updatePayload);
    res.json(target);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/admin/rental-bookings', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  if (supabase) {
    try {
      const { error } = await supabase.from('rental_bookings').delete().eq('id', id);
      if (!error) return res.json({ success: true });
    } catch (e) {
      console.warn('[admin/rental-bookings] delete fallback:', e.message);
    }
  }
  const idx = inMemoryRentalBookings.findIndex((b) => b.id === id);
  if (idx !== -1) inMemoryRentalBookings.splice(idx, 1);
  res.json({ success: true });
});

// ── Admin: Rental Stations & Fleet Maintenance ──────────────────────────────
router.get('/admin/rental-stations', requireAdmin, async (_req, res) => {
  let stations = rentalStationsStore;
  if (supabase) {
    try {
      const { data, error } = await supabase.from('rental_stations').select('*');
      if (!error && data && data.length > 0) stations = data;
    } catch (e) {
      console.warn('[admin/rental-stations] fetch fallback:', e.message);
    }
  }
  res.json(stations);
});

router.post('/admin/rental-stations', requireAdmin, async (req, res) => {
  const station = req.body;
  if (!station.name || !station.island) {
    return res.status(400).json({ error: 'Station name and island are required' });
  }

  const id =
    station.id ||
    `stn-${station.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;
  const payload = {
    ...station,
    id,
    deposit_amount: Number(station.deposit_amount) || 1000,
    fleet: Array.isArray(station.fleet) ? station.fleet : [],
    return_locations: Array.isArray(station.return_locations)
      ? station.return_locations
      : station.return_locations
        ? station.return_locations.split(',').map((s) => s.trim()).filter(Boolean)
        : ['Same Hub'],
    vehicle_types: Array.isArray(station.vehicle_types) ? station.vehicle_types : ['scooty', 'bike'],
    conditions:
      station.conditions ||
      '• Valid Driving License required\n• Mandatory Helmets provided free\n• Island boundary restriction applies',
    is_active: station.is_active !== false,
  };

  if (supabase) {
    const { data, error } = await supabase.from('rental_stations').insert([payload]).select().single();
    if (error) return res.status(500).json({ error: error.message });
    rentalStationsStore.unshift(data);
    return res.json({ success: true, data });
  }

  rentalStationsStore.unshift(payload);
  res.json({ success: true, data: payload });
});

router.put('/admin/rental-stations', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing station id' });
  const updates = { ...req.body };
  delete updates.id;
  delete updates.created_at;

  if (supabase) {
    const { data, error } = await supabase
      .from('rental_stations')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) return res.status(500).json({ error: error.message });
    if (!data) return res.status(404).json({ error: 'Rental station not found in database.' });

    const idx = rentalStationsStore.findIndex((s) => s.id === id);
    if (idx !== -1) Object.assign(rentalStationsStore[idx], data);
    return res.json({ success: true, data });
  }

  let target = rentalStationsStore.find((s) => s.id === id);
  if (!target) {
    target = { id, ...updates };
    rentalStationsStore.unshift(target);
  } else {
    Object.assign(target, updates);
  }
  res.json({ success: true, data: target });
});

router.delete('/admin/rental-stations', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing station id' });

  if (supabase) {
    const { error } = await supabase.from('rental_stations').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
  }

  const idx = rentalStationsStore.findIndex((s) => s.id === id);
  if (idx !== -1) rentalStationsStore.splice(idx, 1);
  res.json({ success: true });
});

export default router;
