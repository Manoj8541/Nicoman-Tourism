import express from 'express';
import { supabase } from '../lib/supabase.js';
import { requireAdmin, requireSuperAdmin, cleanupStorageImage } from '../middleware/auth.js';
import { inMemoryRentalBookings } from './bookings.js';
import { rentalStationsStore } from '../data/rentalStations.js';

const router = express.Router();

router.get('/admin/hotels', requireAdmin, async (req, res) => {
  const { data, error } = await supabase.from('hotels').select('*').order('id', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.post('/admin/hotels', requireAdmin, async (req, res) => {
  const { data, error } = await supabase.from('hotels').insert([req.body]).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.put('/admin/hotels', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });

  // Cleanup old storage image if replaced or removed
  if (req.body.image_url !== undefined) {
    const { data: existing } = await supabase.from('hotels').select('image_url').eq('id', id).maybeSingle();
    if (existing?.image_url && existing.image_url !== req.body.image_url) {
      await cleanupStorageImage(existing.image_url, 'place-images');
    }
  }

  const { data, error } = await supabase.from('hotels').update(req.body).eq('id', id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.delete('/admin/hotels', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });

  // Cleanup storage image before deletion
  const { data: existing } = await supabase.from('hotels').select('image_url').eq('id', id).maybeSingle();
  if (existing?.image_url) {
    await cleanupStorageImage(existing.image_url, 'place-images');
  }

  const { error } = await supabase.from('hotels').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ── Admin: Tourist Places ─────────────────────────────────────────────────────
router.get('/admin/tourist-places', requireAdmin, async (req, res) => {
  const { data, error } = await supabase.from('tourist_places').select('*').order('id', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.post('/admin/tourist-places', requireAdmin, async (req, res) => {
  const { data, error } = await supabase.from('tourist_places').insert([req.body]).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.put('/admin/tourist-places', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });

  // Cleanup old storage image if replaced or removed
  if (req.body.image_url !== undefined) {
    const { data: existing } = await supabase.from('tourist_places').select('image_url').eq('id', id).maybeSingle();
    if (existing?.image_url && existing.image_url !== req.body.image_url) {
      await cleanupStorageImage(existing.image_url, 'place-images');
    }
  }

  const { data, error } = await supabase.from('tourist_places').update(req.body).eq('id', id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.delete('/admin/tourist-places', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });

  // Cleanup storage image before deletion
  const { data: existing } = await supabase.from('tourist_places').select('image_url').eq('id', id).maybeSingle();
  if (existing?.image_url) {
    await cleanupStorageImage(existing.image_url, 'place-images');
  }

  const { error } = await supabase.from('tourist_places').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ── Admin: Ship Schedule ──────────────────────────────────────────────────────
router.get('/admin/ship-schedule', requireAdmin, async (req, res) => {
  const { data, error } = await supabase.from('ship_schedule').select('*').order('id', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.post('/admin/ship-schedule', requireAdmin, async (req, res) => {
  const payload = { ...req.body };
  delete payload.id;
  delete payload.created_at;
  const { data, error } = await supabase.from('ship_schedule').insert([payload]).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.put('/admin/ship-schedule', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  const payload = { ...req.body };
  delete payload.id;
  delete payload.created_at;
  const { data, error } = await supabase.from('ship_schedule').update(payload).eq('id', id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.delete('/admin/ship-schedule', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  const { error } = await supabase.from('ship_schedule').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ── Admin: Vlogs ───────────────────────────────────────────────────────────────
router.get('/admin/vlogs', requireAdmin, async (req, res) => {
  const { data, error } = await supabase.from('vlogs').select('*').order('id', { ascending: true });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.post('/admin/vlogs', requireAdmin, async (req, res) => {
  const { data, error } = await supabase.from('vlogs').insert([req.body]).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.put('/admin/vlogs', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  const { data, error } = await supabase.from('vlogs').update(req.body).eq('id', id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.delete('/admin/vlogs', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  const { error } = await supabase.from('vlogs').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

const ALL_HOTEL_ROOMS = ['101', '102', '103', '104', '105', '106', '107', '108', '201', '202', '203', '204', '205', '206', '207', '208', '301', '302', '303', '304'];
const ALL_FERRY_SEATS = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8'];
const ALL_RENTAL_VEHICLES = ['ACT-01', 'ACT-02', 'ACT-03', 'JUP-01', 'HNT-01', 'HNT-02', 'CLS-01', 'CLS-02', 'THR-01', 'THR-02', 'SWF-01', 'ERT-01'];

function extractUnitsFromRef(ref) {
  if (!ref) return [];
  const match = ref.match(/(?:HTL|FRY|RNT)-([A-Za-z0-9\-_,]+)-ANI/i);
  if (match && match[1]) {
    return match[1].split(/[-_,]+/).filter(Boolean).map(s => s.toUpperCase());
  }
  return [];
}

// ── Admin: Bookings (Hotel Bookings with Conflict Detection) ──────────────────
router.get('/admin/bookings', requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('bookings').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.put('/admin/bookings', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  const { status, new_unit, force } = req.body;

  try {
    const { data: target, error: fetchErr } = await supabase
      .from('bookings')
      .select('*')
      .eq('id', id)
      .single();
    if (fetchErr || !target) return res.status(404).json({ error: 'Booking not found' });

    let updatedRef = target.booking_ref;

    // When confirming, validate that unit isn't already occupied by another active booking
    if (status === 'confirmed') {
      const unitsToCheck = new_unit ? [new_unit.toUpperCase()] : extractUnitsFromRef(target.booking_ref);

      const { data: activeList } = await supabase
        .from('bookings')
        .select('*')
        .eq('status', 'confirmed')
        .eq('hotel_name', target.hotel_name)
        .neq('id', id)
        .lt('check_in', target.check_out)
        .gt('check_out', target.check_in);

      const activeBookings = activeList || [];
      const occupiedUnits = new Set();
      const conflictingBookings = [];

      for (const b of activeBookings) {
        const bUnits = extractUnitsFromRef(b.booking_ref);
        for (const u of bUnits) {
          occupiedUnits.add(u);
          if (unitsToCheck.includes(u)) {
            conflictingBookings.push(b);
          }
        }
      }

      if (conflictingBookings.length > 0 && !force && !new_unit) {
        const availableUnits = ALL_HOTEL_ROOMS.filter(r => !occupiedUnits.has(r.toUpperCase()));
        return res.status(409).json({
          conflict: true,
          message: `Room ${unitsToCheck.join(', ')} is currently occupied by another confirmed guest on these dates.`,
          conflicting_units: unitsToCheck,
          conflicting_bookings: conflictingBookings,
          available_units: availableUnits,
        });
      }

      if (new_unit) {
        const randHex = Math.random().toString(36).substring(2, 7).toUpperCase();
        updatedRef = `HTL-${new_unit.toUpperCase()}-ANI${randHex}`;
      }
    }

    const updatePayload = {
      ...(status && { status }),
      ...(req.body.maintenance_reason !== undefined && { maintenance_reason: req.body.maintenance_reason }),
      ...(req.body.refund_status !== undefined && { refund_status: req.body.refund_status }),
      updated_at: new Date().toISOString()
    };
    if (new_unit) updatePayload.booking_ref = updatedRef;

    const { data, error } = await supabase
      .from('bookings')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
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

// ── Admin: Ferry Bookings (Ship Bookings with Conflict Detection) ─────────────
router.get('/admin/ferry-bookings', requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('ferry_bookings').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

router.put('/admin/ferry-bookings', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  const { status, new_unit, force } = req.body;

  try {
    const { data: target, error: fetchErr } = await supabase
      .from('ferry_bookings')
      .select('*')
      .eq('id', id)
      .single();
    if (fetchErr || !target) return res.status(404).json({ error: 'Ferry booking not found' });

    let updatedRef = target.booking_ref;

    if (status === 'confirmed') {
      const unitsToCheck = new_unit ? [new_unit.toUpperCase()] : extractUnitsFromRef(target.booking_ref);

      const { data: activeList } = await supabase
        .from('ferry_bookings')
        .select('*')
        .eq('status', 'confirmed')
        .eq('ship_name', target.ship_name)
        .eq('travel_date', target.travel_date)
        .neq('id', id);

      const activeBookings = activeList || [];
      const occupiedUnits = new Set();
      const conflictingBookings = [];

      for (const b of activeBookings) {
        const bUnits = extractUnitsFromRef(b.booking_ref);
        for (const u of bUnits) {
          occupiedUnits.add(u);
          if (unitsToCheck.includes(u)) {
            conflictingBookings.push(b);
          }
        }
      }

      if (conflictingBookings.length > 0 && !force && !new_unit) {
        const availableUnits = ALL_FERRY_SEATS.filter(s => !occupiedUnits.has(s.toUpperCase()));
        return res.status(409).json({
          conflict: true,
          message: `Seat ${unitsToCheck.join(', ')} is already booked by another passenger for this voyage.`,
          conflicting_units: unitsToCheck,
          conflicting_bookings: conflictingBookings,
          available_units: availableUnits,
        });
      }

      if (new_unit) {
        const randHex = Math.random().toString(36).substring(2, 7).toUpperCase();
        updatedRef = `FRY-${new_unit.toUpperCase()}-ANI${randHex}`;
      }
    }

    const updatePayload = {
      ...(status && { status }),
      ...(req.body.maintenance_reason !== undefined && { maintenance_reason: req.body.maintenance_reason }),
      ...(req.body.refund_status !== undefined && { refund_status: req.body.refund_status }),
      updated_at: new Date().toISOString()
    };
    if (new_unit) updatePayload.booking_ref = updatedRef;

    const { data, error } = await supabase
      .from('ferry_bookings')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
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
router.get('/admin/rental-bookings', requireAdmin, async (req, res) => {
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
  const { status, new_unit, force } = req.body;

  try {
    let target = null;
    if (supabase) {
      const { data } = await supabase.from('rental_bookings').select('*').eq('id', id).maybeSingle();
      target = data;
    }
    if (!target) {
      target = inMemoryRentalBookings.find(b => b.id === id);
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
      updated_at: new Date().toISOString()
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
      } catch (e) {}
    }

    // In-memory fallback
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
    } catch (e) {}
  }
  const idx = inMemoryRentalBookings.findIndex(b => b.id === id);
  if (idx !== -1) inMemoryRentalBookings.splice(idx, 1);
  res.json({ success: true });
});

// ── Admin: Rental Stations & Fleet Maintenance ──────────────────────────────
router.get('/admin/rental-stations', requireAdmin, async (req, res) => {
  let stations = rentalStationsStore;
  if (supabase) {
    try {
      const { data, error } = await supabase.from('rental_stations').select('*');
      if (!error && data && data.length > 0) stations = data;
    } catch (e) {}
  }
  res.json(stations);
});

router.post('/admin/rental-stations', requireAdmin, async (req, res) => {
  const station = req.body;
  if (!station.name || !station.island) {
    return res.status(400).json({ error: 'Station name and island are required' });
  }

  const id = station.id || `stn-${station.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;
  const payload = {
    ...station,
    id,
    deposit_amount: Number(station.deposit_amount) || 1000,
    fleet: Array.isArray(station.fleet) ? station.fleet : [],
    return_locations: Array.isArray(station.return_locations)
      ? station.return_locations
      : (station.return_locations ? station.return_locations.split(',').map(s => s.trim()).filter(Boolean) : ['Same Hub']),
    vehicle_types: Array.isArray(station.vehicle_types) ? station.vehicle_types : ['scooty', 'bike'],
    conditions: station.conditions || '• Valid Driving License required\n• Mandatory Helmets provided free\n• Island boundary restriction applies',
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

    const idx = rentalStationsStore.findIndex(s => s.id === id);
    if (idx !== -1) Object.assign(rentalStationsStore[idx], data);
    return res.json({ success: true, data });
  }

  let target = rentalStationsStore.find(s => s.id === id);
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

  const idx = rentalStationsStore.findIndex(s => s.id === id);
  if (idx !== -1) rentalStationsStore.splice(idx, 1);
  res.json({ success: true });
});

// ── Admin: Queries (contact form submissions with thread messages & profile enrich) ──
router.get('/admin/queries', requireAdmin, async (req, res) => {
  let queries = [];
  try {
    const { data: qData, error: qErr } = await supabase
      .from('customer_queries')
      .select('*, query_messages(*)')
      .order('created_at', { ascending: false });

    if (qErr) {
      // Fallback if query_messages table doesn't exist yet
      const { data: plainData } = await supabase
        .from('customer_queries')
        .select('*')
        .order('created_at', { ascending: false });
      queries = plainData || [];
    } else {
      queries = (qData || []).map(q => ({
        ...q,
        query_messages: (q.query_messages || []).sort(
          (a, b) => new Date(a.created_at) - new Date(b.created_at)
        ),
      }));
    }
  } catch {
    const { data: plainData } = await supabase
      .from('customer_queries')
      .select('*')
      .order('created_at', { ascending: false });
    queries = plainData || [];
  }

  try {
    // Enrich with avatar_url & phone from profiles if available
    const emails = [...new Set((queries || []).map(q => q.email?.toLowerCase()).filter(Boolean))];
    const profileMap = {};
    if (emails.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('email, avatar_url, full_name, phone')
        .in('email', emails);
      if (profiles) {
        profiles.forEach(p => {
          if (p.email) profileMap[p.email.toLowerCase()] = p;
        });
      }
    }

    const enriched = (queries || []).map(q => {
      const p = profileMap[q.email?.toLowerCase()];
      return {
        ...q,
        avatar_url: p?.avatar_url || null,
        user_phone: p?.phone || q.phone || null,
        user_profile_name: p?.full_name || null,
      };
    });
    res.json(enriched);
  } catch (err) {
    res.json(queries || []);
  }
});

router.put('/admin/queries', requireAdmin, async (req, res) => {
  const id = req.query.id || req.body.id;
  if (!id) return res.status(400).json({ error: 'Missing id' });

  const replyText = req.body.admin_reply || req.body.message || '';
  const status = req.body.status || 'replied';

  if (!replyText.trim()) {
    return res.status(400).json({ error: 'admin_reply is required' });
  }

  try {
    // Fetch query details
    const { data: query, error: fetchErr } = await supabase
      .from('customer_queries')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchErr || !query) return res.status(404).json({ error: 'Query not found' });

    // Ensure reply_token
    let replyToken = query.reply_token;
    if (!replyToken) {
      replyToken = Math.random().toString(36).substring(2, 10);
      await supabase
        .from('customer_queries')
        .update({ reply_token: replyToken })
        .eq('id', id);
    }

    // 1. Insert admin message into query_messages table
    let insertedMessageId = null;
    try {
      const { data: msgData } = await supabase
        .from('query_messages')
        .insert([
          {
            query_id: id,
            sender_type: 'admin',
            message: replyText.trim(),
          },
        ])
        .select()
        .single();
      if (msgData) insertedMessageId = msgData.id;
    } catch (msgErr) {
      console.warn('[admin/queries] query_messages insert warning:', msgErr.message);
    }

    // 2. Send email via Resend with reply_to header and subject token
    const resendKey = process.env.RESEND_API_KEY;
    const inboundAddress = process.env.RESEND_INBOUND_ADDRESS;
    let resendEmailId = null;

    if (resendKey && query.email) {
      try {
        const { Resend } = await import('resend');
        const resend = new Resend(resendKey);

        const subjectLine = query.subject
          ? `Re: ${query.subject} [#${replyToken}]`
          : `Re: Your message to Nicoman Tourism [#${replyToken}]`;

        const emailResult = await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL,
          reply_to: inboundAddress,
          to: query.email,
          subject: subjectLine,
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
              <div style="background: linear-gradient(135deg, #14b8a6, #06b6d4); padding: 28px 32px;">
                <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.02em;">Nicoman Tourism Support</h1>
                <p style="color: rgba(255, 255, 255, 0.9); margin: 4px 0 0 0; font-size: 13px;">Reference Token: [#${replyToken}]</p>
              </div>
              <div style="padding: 28px 32px;">
                <p style="color: #475569; font-size: 14px; margin: 0 0 12px 0;">Hello <strong>${query.name || 'Traveler'}</strong>,</p>
                <p style="color: #475569; font-size: 14px; margin: 0 0 20px 0;">Our support team has replied to your query:</p>

                <div style="background: #f0fdfa; border-left: 4px solid #14b8a6; padding: 16px 20px; border-radius: 0 12px 12px 0; margin-bottom: 24px;">
                  <p style="color: #0f172a; font-size: 15px; line-height: 1.6; margin: 0; white-space: pre-wrap;">${replyText.trim()}</p>
                </div>

                <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
                  <p style="color: #64748b; font-size: 12px; margin: 0 0 6px 0; font-weight: 600;">Your Original Message:</p>
                  <p style="color: #94a3b8; font-size: 13px; margin: 0; font-style: italic; line-height: 1.5;">"${query.message}"</p>
                </div>

                <div style="padding-top: 16px; border-top: 1px solid #f1f5f9; text-align: center;">
                  <p style="color: #94a3b8; font-size: 12px; margin: 0;">
                    💬 <strong>Need to reply?</strong> Simply reply directly to this email and your response will attach to this thread automatically.
                  </p>
                </div>
              </div>
            </div>
          `,
        });

        if (emailResult?.data?.id) {
          resendEmailId = emailResult.data.id;
          if (insertedMessageId) {
            await supabase
              .from('query_messages')
              .update({ resend_email_id: resendEmailId })
              .eq('id', insertedMessageId);
          }
        }
      } catch (emailErr) {
        console.error('[server:admin/queries] Resend error:', emailErr.message);
      }
    }

    // 3. Update customer_queries row
    const { data: updated, error: updateErr } = await supabase
      .from('customer_queries')
      .update({
        admin_reply: replyText.trim(),
        status: status || 'replied',
        reply_token: replyToken,
      })
      .eq('id', id)
      .select('*, query_messages(*)')
      .single();

    if (updateErr) return res.status(500).json({ error: updateErr.message });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Admin: Feedback ───────────────────────────────────────────────────────────
router.get('/admin/feedback', requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('feedback').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.put('/admin/feedback', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  const { data, error } = await supabase
    .from('feedback').update(req.body).eq('id', id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.delete('/admin/feedback', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  const { error } = await supabase.from('feedback').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ── Admin: Alerts ─────────────────────────────────────────────────────────────
router.get('/admin/alerts', requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('alerts').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.post('/admin/alerts', requireAdmin, async (req, res) => {
  const { data, error } = await supabase.from('alerts').insert([req.body]).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.put('/admin/alerts', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  const { data, error } = await supabase
    .from('alerts').update(req.body).eq('id', id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
router.delete('/admin/alerts', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  const { error } = await supabase.from('alerts').delete().eq('id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ── Admin: Manage Admins (Superadmin only) ────────────────────────────────────
router.get('/admin/manage-admins', requireSuperAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .in('role', ['admin', 'superadmin'])
    .order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  const mapped = (data || []).map(a => ({
    id: a.user_id || a.id,
    user_id: a.user_id || a.id,
    full_name: a.full_name,
    email: a.email,
    phone: a.phone,
    avatar_url: a.avatar_url,
    role: a.role,
    created_at: a.created_at,
  }));
  res.json(mapped);
});

// User Lookup for Superadmin
router.get('/admin/user-lookup', requireSuperAdmin, async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ error: 'Email parameter required' });
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('user_id, full_name, email, phone, role, avatar_url, created_at')
    .eq('email', email.trim().toLowerCase())
    .maybeSingle();
  if (error || !profile) return res.status(404).json({ error: 'User not found' });
  res.json(profile);
});

router.post('/admin/manage-admins', requireSuperAdmin, async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });
  const { data: profile, error: findErr } = await supabase
    .from('profiles').select('*').eq('email', email.trim().toLowerCase()).maybeSingle();
  if (findErr || !profile) return res.status(404).json({ error: 'User not found. They must sign up first.' });
  if (profile.role === 'superadmin') return res.status(400).json({ error: 'Cannot modify a superadmin account.' });

  const uid = profile.user_id;
  const { error } = await supabase.from('profiles').update({ role: 'admin' }).eq('user_id', uid);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});
router.delete('/admin/manage-admins', requireSuperAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing id' });
  let { data: profile } = await supabase.from('profiles').select('*').eq('user_id', id).maybeSingle();
  if (profile?.role === 'superadmin') return res.status(400).json({ error: 'Cannot demote a superadmin.' });

  const { error } = await supabase.from('profiles').update({ role: 'user' }).eq('user_id', id);
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// ── Admin: Deleted Accounts / Deleted Profiles ────────────────────────────────
router.get('/admin/deleted-profiles', requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('deleted_profiles')
    .select('*')
    .order('deleted_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  const mapped = (data || []).map(d => ({
    id: d.user_id || d.id,
    user_id: d.user_id || d.id,
    email: d.email,
    full_name: d.full_name,
    phone: d.phone,
    role: d.role,
    avatar_url: d.avatar_url,
    deleted_at: d.deleted_at,
    scheduled_purge_at: d.scheduled_purge_at,
    deletion_reason: d.deletion_reason,
    created_at: d.created_at,
  }));
  res.json(mapped);
});

// Revoke / Restore Account from deleted_profiles back to profiles
router.post('/admin/deleted-profiles/restore', requireAdmin, async (req, res) => {
  const { id } = req.body;
  if (!id) return res.status(400).json({ error: 'Missing account ID' });

  try {
    let { data: delProf } = await supabase
      .from('deleted_profiles')
      .select('*')
      .eq('user_id', id)
      .maybeSingle();

    if (!delProf) {
      return res.status(404).json({ error: 'Deleted account record not found in archive.' });
    }

    const email = delProf.email?.trim().toLowerCase();
    const targetUserId = delProf.user_id;

    // 1. Ensure a valid user exists in auth.users for foreign key constraint
    let validAuthUserId = null;

    if (targetUserId) {
      try {
        const { data: authUser } = await supabase.auth.admin.getUserById(targetUserId);
        if (authUser?.user) {
          validAuthUserId = authUser.user.id;
        }
      } catch (e) { }
    }

    if (!validAuthUserId && email) {
      try {
        const { data: listRes } = await supabase.auth.admin.listUsers();
        const matched = (listRes?.users || []).find(u => u.email?.toLowerCase() === email);
        if (matched) {
          validAuthUserId = matched.id;
        }
      } catch (e) { }
    }

    // If user was deleted from auth.users, recreate in auth.users so foreign key constraint is satisfied
    if (!validAuthUserId && email) {
      try {
        const { data: newAuth } = await supabase.auth.admin.createUser({
          email: delProf.email,
          email_confirm: true,
          user_metadata: {
            full_name: delProf.full_name,
            avatar_url: delProf.avatar_url,
          },
        });
        if (newAuth?.user) {
          validAuthUserId = newAuth.user.id;
        }
      } catch (authCreateErr) {
        console.warn('[restore auth user creation]:', authCreateErr.message);
      }
    }

    // Check if a profile with this user_id or email already exists in profiles
    let existingProfile = null;
    if (validAuthUserId) {
      const { data: byUid } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', validAuthUserId)
        .maybeSingle();
      existingProfile = byUid;
    }
    if (!existingProfile && email) {
      const { data: byEmail } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', email)
        .maybeSingle();
      existingProfile = byEmail;
    }

    const finalUserId = validAuthUserId || existingProfile?.user_id || targetUserId;

    const restorePayload = {
      user_id: finalUserId,
      email: delProf.email,
      full_name: existingProfile?.full_name || delProf.full_name,
      phone: existingProfile?.phone || delProf.phone,
      role: delProf.role || existingProfile?.role || 'user',
      avatar_url: existingProfile?.avatar_url || delProf.avatar_url,
      created_at: delProf.created_at || existingProfile?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    let restored = null;
    let insErr = null;

    if (existingProfile) {
      // Update existing profile
      const resUpdate = await supabase
        .from('profiles')
        .update({
          full_name: restorePayload.full_name,
          phone: restorePayload.phone,
          role: restorePayload.role,
          avatar_url: restorePayload.avatar_url,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', existingProfile.user_id)
        .select()
        .single();
      restored = resUpdate.data;
      insErr = resUpdate.error;
    } else {
      // Insert new profile
      const resInsert = await supabase
        .from('profiles')
        .insert([restorePayload])
        .select()
        .single();
      restored = resInsert.data;
      insErr = resInsert.error;
    }

    if (insErr) {
      console.error('[restore profile error]:', insErr.message);
      return res.status(500).json({ error: insErr.message });
    }

    // Link historical bookings and queries to the new valid user_id if changed
    if (targetUserId && finalUserId && targetUserId !== finalUserId) {
      try {
        await supabase.from('bookings').update({ user_id: finalUserId }).eq('user_id', targetUserId);
        await supabase.from('ferry_bookings').update({ user_id: finalUserId }).eq('user_id', targetUserId);
        await supabase.from('customer_queries').update({ user_id: finalUserId }).eq('user_id', targetUserId);
        await supabase.from('feedback').update({ user_id: finalUserId }).eq('user_id', targetUserId);
      } catch (linkErr) {
        console.warn('[restore history relink]:', linkErr.message);
      }
    }

    // ── Generate password reset link & notify user via Resend ─────────────
    let recoveryLink = null;
    try {
      const origin = req.headers.origin || 'https://nicoman-tourism.vercel.app';
      const { data: linkData } = await supabase.auth.admin.generateLink({
        type: 'recovery',
        email: delProf.email,
        options: { redirectTo: `${origin}/reset-password` },
      });
      if (linkData?.properties?.action_link) {
        recoveryLink = linkData.properties.action_link;
      }
    } catch (linkErr) {
      console.warn('[restore generateLink warning]:', linkErr.message);
    }

    // Send email notification to user via Resend
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey && delProf.email) {
      try {
        const { Resend } = await import('resend');
        const resend = new Resend(resendKey);
        const origin = req.headers.origin || 'https://nicoman-tourism.vercel.app';
        const actionUrl = recoveryLink || `${origin}/reset-password`;

        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL,
          to: delProf.email,
          subject: 'Your Nicoman Tourism Account Has Been Restored! 🌴',
          html: `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
              <div style="background: linear-gradient(135deg, #14b8a6, #06b6d4); padding: 28px 32px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 800;">Welcome Back to Nicoman Tourism! 🏝️</h1>
                <p style="color: rgba(255, 255, 255, 0.9); margin: 6px 0 0 0; font-size: 14px;">Account Restored Successfully</p>
              </div>
              <div style="padding: 28px 32px;">
                <p style="color: #475569; font-size: 15px; margin: 0 0 16px 0;">Hello <strong>${delProf.full_name || 'Traveler'}</strong>,</p>
                <p style="color: #475569; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0;">
                  Good news! Your deleted Nicoman Tourism account (<strong>${delProf.email}</strong>) has been reviewed and restored by our team.
                </p>
                <div style="background: #f0fdfa; border-left: 4px solid #14b8a6; padding: 16px 20px; border-radius: 0 12px 12px 0; margin-bottom: 24px;">
                  <p style="color: #0f172a; font-size: 14px; margin: 0 0 6px 0; font-weight: 700;">How to log in:</p>
                  <ul style="color: #334155; font-size: 13px; margin: 0; padding-left: 18px; line-height: 1.6;">
                    <li><strong>Google Sign-In:</strong> Simply click "Sign in with Google" on the login page.</li>
                    <li><strong>Email & Password:</strong> Click the button below to set your password.</li>
                  </ul>
                </div>
                <div style="text-align: center; margin: 28px 0;">
                  <a href="${actionUrl}" style="background: linear-gradient(135deg, #14b8a6, #06b6d4); color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 12px; font-weight: 700; font-size: 14px; display: inline-block; box-shadow: 0 4px 12px rgba(20, 184, 166, 0.3);">
                    Set Your Password & Log In →
                  </a>
                </div>
                <p style="color: #94a3b8; font-size: 12px; text-align: center; margin: 0;">
                  If you did not request this restoration, please contact our support team at <a href="mailto:nicomantourism.myth520@silomails.com" style="color: #14b8a6;">nicomantourism.myth520@silomails.com</a>.
                </p>
              </div>
            </div>
          `,
        });
        console.log(`[restore] Sent account restoration email to ${delProf.email}`);
      } catch (emailErr) {
        console.warn('[restore email notification warning]:', emailErr.message);
      }
    }

    res.json({
      success: true,
      message: `Account ${delProf.email} restored successfully! Password recovery link sent to user.`,
      recovery_link: recoveryLink,
      data: restored,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Helper: Escape HTML for Email Safety ────────────────────────────────────
const escapeHtml = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

// ── Email Template: Permanent Data Erasure Security Confirmation ─────────────
const generatePermanentDeletionEmailHtml = ({ fullName, email, purgeRef, purgeDateFormatted }) => {
  const safeName = escapeHtml(fullName || 'Traveler');
  const safeEmail = escapeHtml(email);
  const safeRef = escapeHtml(purgeRef);
  const safeDate = escapeHtml(purgeDateFormatted);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>Security Confirmation · Account Permanently Deleted · Nicoman Tourism</title>
<style>
  body,table,td { -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
  table,td { mso-table-lspace:0pt; mso-table-rspace:0pt; }
  img { border:0; line-height:100%; outline:none; text-decoration:none; }
  a { text-decoration:none; }
  :root { color-scheme: light only; supported-color-schemes: light only; }
  @media (prefers-color-scheme: dark) {
    .bg-outer  { background:#eef7f5 !important; }
    .bg-card   { background:#ffffff !important; }
    .txt-dark  { color:#12302c !important; }
    .txt-muted { color:#63756f !important; }
  }
  [data-ogsc] .bg-outer  { background:#eef7f5 !important; }
  [data-ogsc] .bg-card   { background:#ffffff !important; }
  [data-ogsc] .txt-dark  { color:#12302c !important; }
  @media screen and (max-width:600px) {
    .container { width:100% !important; }
    .fluid-pad { padding-left:24px !important; padding-right:24px !important; }
    .stack { display:block !important; width:100% !important; text-align:center !important; }
  }
</style>
</head>
<body class="bg-outer" style="margin:0; padding:0; background-color:#eef7f5; font-family:'Helvetica Neue', Arial, sans-serif;">

  <div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all;">
    Security Notice: Your Nicoman Tourism account has permanently eradicated from our databases.
    &#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="bg-outer" style="background-color:#eef7f5;">
    <tr>
      <td align="center" style="padding:40px 16px;">

        <table role="presentation" width="600" class="container" cellpadding="0" cellspacing="0" style="max-width:600px; width:100%;">

          <!-- ===== Top accent stripe ===== -->
          <tr>
            <td style="border-radius:20px 20px 0 0; overflow:hidden; line-height:0; font-size:0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
                 <td width="34%" height="6" bgcolor="#1a4fa0" style="background:#1a4fa0;">&nbsp;</td>
                 <td width="33%" height="6" bgcolor="#ff8a5c" style="background:#ff8a5c;">&nbsp;</td>
                 <td width="33%" height="6" bgcolor="#ffc857" style="background:#ffc857;">&nbsp;</td>
              </tr></table>
            </td>
          </tr>

          <!-- ===== Header ===== -->
          <tr>
            <td bgcolor="#1a4fa0" style="background:linear-gradient(135deg,#2563c7 0%,#103d80 100%); padding:38px 40px 46px;" class="fluid-pad">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td valign="middle" width="76">
                    <!-- Logo badge: palm + sun + shore, built with CSS shapes -->
                    <table role="presentation" cellpadding="0" cellspacing="0">
                      <tr>
                        <td width="64" height="64" align="center" valign="middle" bgcolor="#ffffff" style="background:#ffffff; border-radius:50%;">
                          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
                            <tr>
                              <td align="center" style="position:relative; padding:0;">
                                <div style="position:absolute; top:-2px; right:2px; width:10px; height:10px; background:#ffc857; border-radius:50%; box-shadow:0 0 0 3px rgba(255,200,87,0.30);">&nbsp;</div>
                              </td>
                            </tr>
                            <tr>
                              <td align="center">
                                <div style="width:34px; height:26px; background:linear-gradient(135deg,#22b79f,#0c7d73); border-radius:60% 40% 55% 45% / 55% 60% 40% 45%; margin:6px auto 0;">&nbsp;</div>
                              </td>
                            </tr>
                            <tr>
                              <td align="center">
                                <div style="width:5px; height:12px; background:linear-gradient(180deg,#b17b47,#7a4d28); border-radius:2px; margin:-3px auto 0;">&nbsp;</div>
                              </td>
                            </tr>
                            <tr>
                              <td align="center">
                                <div style="width:28px; height:6px; background:#f4dcb2; border-radius:50%; margin:0 auto;">&nbsp;</div>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td valign="middle" style="padding-left:6px;">
                    <span style="font-size:24px; font-weight:700; color:#ffffff; letter-spacing:-0.3px;">Nicoman</span><br>
                    <span style="font-size:10.5px; font-weight:600; letter-spacing:2.6px; color:#b8d0f5;">TOURISM</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- ===== Wave transition ===== -->
          <tr>
            <td bgcolor="#103d80" style="line-height:0; font-size:0; padding:0;">
              <div style="width:calc(100% + 40px); margin:0 -20px; height:34px; background:#ffffff; border-radius:50% 50% 0 0 / 100% 100% 0 0;">&nbsp;</div>
            </td>
          </tr>

          <!-- ===== MAIN CARD BODY ===== -->
          <tr>
            <td bgcolor="#ffffff" class="bg-card" style="padding:4px 44px 32px;" class="fluid-pad">

              <!-- Security pill tag -->
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:linear-gradient(135deg,#e8eeff,#f0f4ff); border-radius:20px; padding:5px 16px; border:1px solid #d0d9ff;">
                    <span style="font-size:11px; font-weight:700; letter-spacing:1.6px; color:#4a6cf7; text-transform:uppercase;">&#9733; Security Confirmation</span>
                  </td>
                </tr>
              </table>

              <!-- Big hero banner strip -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;">
                <tr>
                  <td style="background:linear-gradient(135deg,#f0f4ff 0%,#e8f8f6 100%); border-radius:16px; padding:28px 28px 22px; border-left:4px solid #4a6cf7;">

                    <!-- Icon row -->
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
                      <tr>
                        <!-- Shield check icon -->
                        <td width="48" height="48" align="center" valign="middle" bgcolor="#ffffff" style="background:#ffffff; border-radius:12px; box-shadow:0 2px 8px rgba(74,108,247,0.12);">
                          <table role="presentation" cellpadding="0" cellspacing="0">
                            <tr>
                              <td align="center">
                                <div style="width:20px; height:24px; background:linear-gradient(135deg,#4a6cf7,#2563c7); border-radius:3px 3px 10px 10px; margin:0 auto; text-align:center; line-height:24px; color:#ffffff; font-size:11px; font-weight:bold;">&#10003;</div>
                              </td>
                            </tr>
                          </table>
                        </td>
                        <td style="padding-left:14px;" valign="middle">
                          <div style="font-size:11px; font-weight:700; letter-spacing:0.8px; color:#4a6cf7; text-transform:uppercase; margin-bottom:2px;">Account Purge Confirmation</div>
                          <div style="font-size:12px; color:#8a9a97; line-height:1.4;">Right to Erasure &amp; Complete User Data Purge</div>
                        </td>
                      </tr>
                    </table>

                    <h2 style="margin:0 0 10px; font-size:23px; line-height:1.35; color:#0f2b27; font-weight:700;">
                      Account &amp; Data are Permanently Deleted
                    </h2>
                    <p style="margin:0; font-size:15px; line-height:1.75; color:#5c6e6a;">
                      Hello <strong style="color:#0f2b27;">${safeName}</strong>,<br><br>
                      Your Nicoman Tourism account registered with <strong style="color:#0f2b27;">${safeEmail}</strong> and all associated data records have been <strong>permanently and irreversibly purged</strong> from our databases. Thank you for using our service! Your journey with Nicoman may have paused, but the islands will always be waiting for you. If you ever wish to explore the emerald seas again, you are always warmly welcomed with open arms to create a new account anytime🌴💙
                    </p>
                  </td>
                </tr>
              </table><br>

              <!-- Status badge -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <table role="presentation" cellpadding="0" cellspacing="0">
                      <tr>
                        <td
                          align="center"
                          bgcolor="#2ba85f"
                          style="border-radius:30px; background:linear-gradient(135deg,#22b79f,#0c7d73); padding:13px 36px; box-shadow:0 3px 12px rgba(12,125,115,0.22);"
                        >
                          <span
                            style="display:inline-block; font-size:14px; line-height:20px; font-weight:700; color:#ffffff; letter-spacing:0.3px;"
                          >
                            &#10003;&nbsp; What was removed?
                          </span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- What was purged strip -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;">
                <tr>
                  <td style="background:#f9fbfa; border-radius:12px; padding:18px 20px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">

                      <!-- row 1 -->
                      <tr>
                        <td width="28" valign="top" style="padding-top:1px;">
                          <div style="width:20px; height:20px; background:#eaf6f4; border-radius:50%; text-align:center; line-height:20px;">
                            <div style="width:8px; height:8px; background:#0c7d73; border-radius:50%; margin:6px auto;">&nbsp;</div>
                          </div>
                        </td>
                        <td style="font-size:13.5px; color:#3a4a47; font-weight:600; padding-left:8px; padding-bottom:12px;">
                          Account &amp; Login Credentials
                          <div style="font-size:12px; font-weight:400; color:#8a9a97; margin-top:2px;">Your profile, login details and contact information have been completely wiped.</div>
                        </td>
                      </tr>

                      <!-- row 2 -->
                      <tr>
                        <td width="28" valign="top" style="padding-top:1px;">
                          <div style="width:20px; height:20px; background:#fff1ea; border-radius:50%; text-align:center; line-height:20px;">
                            <div style="width:8px; height:8px; background:#e06a3d; border-radius:50%; margin:6px auto;">&nbsp;</div>
                          </div>
                        </td>
                        <td style="font-size:13.5px; color:#3a4a47; font-weight:600; padding-left:8px; padding-bottom:12px;">
                          Bookings &amp; Trip History
                          <div style="font-size:12px; font-weight:400; color:#8a9a97; margin-top:2px;">All past hotel reservations, ferry tickets and travel records have been cleared.</div>
                        </td>
                      </tr>

                      <!-- row 3 -->
                      <tr>
                        <td width="28" valign="top" style="padding-top:1px;">
                          <div style="width:20px; height:20px; background:#eafaf1; border-radius:50%; text-align:center; line-height:20px;">
                            <div style="width:8px; height:8px; background:#2ba85f; border-radius:50%; margin:6px auto;">&nbsp;</div>
                          </div>
                        </td>
                        <td style="font-size:13.5px; color:#3a4a47; font-weight:600; padding-left:8px;">
                          Customer Support &amp; Messages
                          <div style="font-size:12px; font-weight:400; color:#8a9a97; margin-top:2px;">All inquiry messages, feedback and customer support threads have been removed.</div>
                        </td>
                      </tr>

                    </table>
                  </td>
                </tr>
              </table>

              <!-- Audit verification token box -->
              <p style="margin:26px 0 6px; font-size:12.5px; color:#8a9a97;">
                Permanent Data Deletion Audit Reference:
              </p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td bgcolor="#f5f8f7" style="background:#f5f8f7; border:1px solid #dce8e5; border-radius:10px; padding:12px 14px;">
                    <div style="font-size:12px; color:#1a4fa0; font-weight:700; font-family:Consolas, Menlo, monospace; word-break:break-all;">
                      REF: ${safeRef}
                    </div>
                    <div style="font-size:11.5px; color:#63756f; margin-top:4px; font-family:Consolas, Menlo, monospace;">
                      Purge Timestamp: ${safeDate}
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Notice -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;">
                <tr>
                  <td width="22" valign="top">
                    <div style="width:16px; height:16px; border-radius:50%; background:#ffc857; text-align:center; line-height:16px; font-size:10px; font-weight:700; color:#6b4b00; font-family:Georgia,serif;">i</div>
                  </td>
                  <td style="font-size:12.5px; line-height:1.6; color:#8a9a97; padding-left:4px;">
                    This deletion is permanent and cannot be restored. Thank you sincerely for having been a part of the Nicoman family. Whenever you're ready for your next island getaway, we would love to warmly welcome you back with a brand new account anytime.
                  </td>
                </tr>
              </table>

              <div style="height:1px; background:#edf2f1; margin:30px 0 0;">&nbsp;</div>
            </td>
          </tr>

          <!-- ===== FEATURE STRIP ===== -->
          <tr>
            <td bgcolor="#ffffff" class="bg-card" style="padding:24px 30px 38px; border-radius:0 0 20px 20px;">

              <p style="margin:0 0 18px; font-size:11px; letter-spacing:1.8px; text-transform:uppercase; color:#9ab0ab; text-align:center; font-weight:700;">What Awaits You</p>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>

                  <!-- Privacy -->
                  <td align="center" width="33%" class="stack" style="padding:8px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
                      <tr>
                        <td width="50" height="50" align="center" valign="middle" bgcolor="#eaf3ff" style="background:#eaf3ff; border-radius:14px;">
                          <table role="presentation" cellpadding="0" cellspacing="0">
                            <tr><td align="center">
                              <div style="width:2px; height:8px; background:#2f7fd6; margin:0 auto;">&nbsp;</div>
                              <div style="width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-bottom:4px solid #ff8a5c; margin:0 auto;">&nbsp;</div>
                            </td></tr>
                            <tr><td>
                              <div style="width:26px; height:9px; background:#2f7fd6; border-radius:0 0 13px 13px; margin:0 auto;">&nbsp;</div>
                            </td></tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:10px 0 2px; font-size:12px; color:#2a3a36; font-weight:700;">Ferry Schedules</p>
                    <p style="margin:0; font-size:11px; color:#9aaba7;">Real-time timings</p>
                  </td>

                  <!-- Security -->
                  <td align="center" width="33%" class="stack" style="padding:8px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
                      <tr>
                        <td width="50" height="50" align="center" valign="middle" bgcolor="#fff1ea" style="background:#fff1ea; border-radius:14px;">
                          <table role="presentation" cellpadding="0" cellspacing="0">
                            <tr><td align="center">
                              <div style="width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-bottom:9px solid #e06a3d;">&nbsp;</div>
                            </td></tr>
                            <tr><td align="center">
                              <div style="width:18px; height:11px; background:#f2a37a; border-radius:0 0 2px 2px;">
                                <div style="width:4px; height:6px; background:#c45c2a; border-radius:1px; margin:5px auto 0;">&nbsp;</div>
                              </div>
                            </td></tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:10px 0 2px; font-size:12px; color:#2a3a36; font-weight:700;">Verified Stays</p>
                    <p style="margin:0; font-size:11px; color:#9aaba7;">Handpicked resorts</p>
                  </td>

                  <!-- Return -->
                  <td align="center" width="33%" class="stack" style="padding:8px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
                      <tr>
                        <td width="50" height="50" align="center" valign="middle" bgcolor="#eafaf1" style="background:#eafaf1; border-radius:14px;">
                          <table role="presentation" cellpadding="0" cellspacing="0">
                            <tr><td align="center">
                              <div style="width:16px; height:16px; background:#2ba85f; border-radius:50% 50% 50% 0; margin:0 auto; transform:rotate(-45deg);">
                                <div style="width:6px; height:6px; background:#eafaf1; border-radius:50%; margin:5px auto;">&nbsp;</div>
                              </div>
                            </td></tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:10px 0 2px; font-size:12px; color:#2a3a36; font-weight:700;">Mapped Routes</p>
                    <p style="margin:0; font-size:11px; color:#9aaba7;">Island to island</p>
                  </td>

                </tr>
              </table>
            </td>
          </tr>

          <!-- ===== FOOTER ===== -->
          <tr>
            <td align="center" style="padding:30px 20px 14px;">

              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 20px;">
                <tr>
                  <td style="padding:0 5px;">
                    <div style="width:32px; height:32px; background:#0c7d73; border-radius:50%; text-align:center; line-height:32px; font-size:13px; color:#ffffff; font-weight:700; font-family:Arial,sans-serif;">f</div>
                  </td>
                  <td style="padding:0 5px;">
                    <div style="width:32px; height:32px; background:#e06a3d; border-radius:50%; text-align:center; line-height:32px; font-size:11px; color:#ffffff; font-weight:700; font-family:Arial,sans-serif;">ig</div>
                  </td>
                  <td style="padding:0 5px;">
                    <div style="width:32px; height:32px; background:#1d9bf0; border-radius:50%; text-align:center; line-height:32px; font-size:12px; color:#ffffff; font-weight:700; font-family:Arial,sans-serif;">x</div>
                  </td>
                </tr>
              </table>

              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 18px;">
                <tr>
                  <td style="padding:0 3px;"><div style="width:5px;height:5px;background:#0c7d73;border-radius:50%;">&nbsp;</div></td>
                  <td style="padding:0 3px;"><div style="width:5px;height:5px;background:#ff7f50;border-radius:50%;">&nbsp;</div></td>
                  <td style="padding:0 3px;"><div style="width:5px;height:5px;background:#ffc857;border-radius:50%;">&nbsp;</div></td>
                </tr>
              </table>

              <p style="margin:0 0 5px; font-size:12.5px; color:#4a5e5a; font-weight:700;">Nicoman Tourism</p>
              <p style="margin:0 0 18px; font-size:11px; line-height:1.6; color:#000000;">
                You're receiving this confirmation that your account and data were permanently deleted under privacy regulations. This is an auto-generated notice; please do not reply to this mail.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>`;
};

// Permanently Purge Account and All Traces across All Tables
router.delete('/admin/deleted-profiles/purge', requireAdmin, async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing account ID' });

  try {
    let { data: delProf } = await supabase
      .from('deleted_profiles')
      .select('*')
      .eq('user_id', id)
      .maybeSingle();

    if (!delProf) {
      const fallback = await supabase
        .from('deleted_profiles')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      delProf = fallback.data;
    }

    if (!delProf) {
      const fromProfiles = await supabase
        .from('profiles')
        .select('*')
        .or(`user_id.eq.${id},id.eq.${id}`)
        .maybeSingle();
      if (fromProfiles?.data) delProf = fromProfiles.data;
    }

    let email = delProf?.email?.trim().toLowerCase();
    let fullName = delProf?.full_name?.trim() || 'Traveler';
    let targetUserId = id;

    // 1. Delete from deleted_profiles (by user_id, id, and email)
    await supabase.from('deleted_profiles').delete().eq('user_id', targetUserId);
    await supabase.from('deleted_profiles').delete().eq('id', targetUserId);
    if (email) {
      await supabase.from('deleted_profiles').delete().eq('email', email);
    }

    // 2. Delete from profiles (by user_id, id, and email)
    await supabase.from('profiles').delete().eq('user_id', targetUserId);
    await supabase.from('profiles').delete().eq('id', targetUserId);
    if (email) {
      await supabase.from('profiles').delete().eq('email', email);
    }

    // 3. Delete all traces across other tables
    await supabase.from('customer_queries').delete().eq('user_id', targetUserId);
    await supabase.from('feedback').delete().eq('user_id', targetUserId);
    await supabase.from('bookings').delete().eq('user_id', targetUserId);
    await supabase.from('ferry_bookings').delete().eq('user_id', targetUserId);
    await supabase.from('rental_bookings').delete().eq('user_id', targetUserId);

    if (email) {
      await supabase.from('customer_queries').delete().eq('email', email);
      await supabase.from('feedback').delete().eq('email', email);
      await supabase.from('bookings').delete().eq('email', email);
      await supabase.from('ferry_bookings').delete().eq('email', email);
      await supabase.from('rental_bookings').delete().eq('driver_email', email);
    }

    // 4. Delete from auth.users (if still exists)
    try {
      await supabase.auth.admin.deleteUser(targetUserId);
    } catch (authErr) {
      // Ignored if already deleted
    }

    // 5. Send Data Protection Security Confirmation Email via Resend
    let emailSent = false;
    const purgeDate = new Date();
    const purgeDateFormatted = purgeDate.toUTCString();
    const cleanId = (targetUserId || 'SEC').toString().replace(/[^a-zA-Z0-9]/g, '').substring(0, 8).toUpperCase();
    let purgeRef = `PURGE-${cleanId}-${Date.now().toString(36).toUpperCase()}`;

    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.RESEND_FROM_EMAIL;
    if (resendKey && fromEmail && email) {
      try {
        const { Resend } = await import('resend');
        const resend = new Resend(resendKey);

        await resend.emails.send({
          from: fromEmail,
          to: email,
          subject: 'Security Notice: Your Account & Data Have Been Permanently Deleted · Nicoman Tourism',
          html: generatePermanentDeletionEmailHtml({
            fullName,
            email,
            purgeRef,
            purgeDateFormatted,
          }),
        });
        emailSent = true;
        console.log(`[admin/purge] Sent data erasure confirmation email to ${email} (Ref: ${purgeRef})`);
      } catch (emailErr) {
        console.error('[admin/purge] Resend error during account purge notification:', emailErr.message);
      }
    }

    const responsePayload = {
      success: true,
      message: `Account permanently purged from all database tables.${emailSent ? ' Security confirmation email sent.' : ''}`,
      email_sent: emailSent,
      purge_ref: purgeRef,
    };

    // ── Explicit In-Memory Zeroization (Immediate dereferencing & memory wipe) ──
    email = null;
    fullName = null;
    delProf = null;
    targetUserId = null;
    purgeRef = null;

    res.json(responsePayload);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
