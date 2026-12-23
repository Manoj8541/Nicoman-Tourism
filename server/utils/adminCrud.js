import { supabase } from '../lib/supabase.js';
import { requireAdmin, cleanupStorageImage } from '../middleware/auth.js';

export const ALL_HOTEL_ROOMS = [
  '101', '102', '103', '104', '105', '106', '107', '108',
  '201', '202', '203', '204', '205', '206', '207', '208',
  '301', '302', '303', '304',
];

export const ALL_FERRY_SEATS = [
  'A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8',
  'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8',
];

export const ALL_RENTAL_VEHICLES = [
  'ACT-01', 'ACT-02', 'ACT-03', 'JUP-01', 'HNT-01', 'HNT-02',
  'CLS-01', 'CLS-02', 'THR-01', 'THR-02', 'SWF-01', 'ERT-01',
];

/**
 * Extract room, seat, or vehicle unit codes from booking_ref strings (e.g. HTL-101-ANI...).
 */
export function extractUnitsFromRef(ref) {
  if (!ref) return [];
  const match = ref.match(/(?:HTL|FRY|RNT)-([A-Za-z0-9\-_,]+)-ANI/i);
  if (match && match[1]) {
    return match[1].split(/[-_,]+/).filter(Boolean).map((s) => s.toUpperCase());
  }
  return [];
}

/**
 * Register standardized admin CRUD endpoints for a Supabase table, preserving optional image cleanup and timestamp stripping.
 */
export function registerTableCrud(
  router,
  {
    routePath,
    table,
    orderBy = 'id',
    ascending = true,
    cleanupImage = false,
    stripCreateTimestamps = false,
    nullableFields = [],
    enablePost = true,
  }
) {
  const buildWritePayload = (body) => {
    const payload = { ...body };
    if (stripCreateTimestamps) {
      delete payload.id;
      delete payload.created_at;
    }
    for (const field of nullableFields) {
      if (field in payload && (payload[field] === '' || payload[field] === undefined)) {
        payload[field] = null;
      }
    }
    return payload;
  };

  router.get(routePath, requireAdmin, async (_req, res) => {
    const { data, error } = await supabase.from(table).select('*').order(orderBy, { ascending });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  });

  if (enablePost) {
    router.post(routePath, requireAdmin, async (req, res) => {
      const payload = buildWritePayload(req.body);
      const { data, error } = await supabase.from(table).insert([payload]).select().single();
      if (error) return res.status(500).json({ error: error.message });
      res.json(data);
    });
  }

  router.put(routePath, requireAdmin, async (req, res) => {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'Missing id' });

    if (cleanupImage && req.body.image_url !== undefined) {
      const { data: existing } = await supabase.from(table).select('image_url').eq('id', id).maybeSingle();
      if (existing?.image_url && existing.image_url !== req.body.image_url) {
        await cleanupStorageImage(existing.image_url, 'place-images');
      }
    }

    const payload = buildWritePayload(req.body);

    const { data, error } = await supabase.from(table).update(payload).eq('id', id).select().single();
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  });

  router.delete(routePath, requireAdmin, async (req, res) => {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'Missing id' });

    if (cleanupImage) {
      const { data: existing } = await supabase.from(table).select('image_url').eq('id', id).maybeSingle();
      if (existing?.image_url) {
        await cleanupStorageImage(existing.image_url, 'place-images');
      }
    }

    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  });
}

/**
 * Resolve confirmed booking unit conflicts and apply unit reassignment + status updates.
 */
export async function updateConflictableBooking({
  table,
  id,
  notFoundMessage,
  reqBody,
  fetchActiveBookings,
  unitPool,
  refPrefix,
  formatConflictMessage,
}) {
  const { status, new_unit, force, maintenance_reason, refund_status } = reqBody;

  const { data: target, error: fetchErr } = await supabase
    .from(table)
    .select('*')
    .eq('id', id)
    .single();
  if (fetchErr || !target) return { statusCode: 404, body: { error: notFoundMessage } };

  let updatedRef = target.booking_ref;

  if (status === 'confirmed') {
    const unitsToCheck = new_unit ? [new_unit.toUpperCase()] : extractUnitsFromRef(target.booking_ref);
    const activeBookings = (await fetchActiveBookings(target)) || [];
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
      const availableUnits = unitPool.filter((u) => !occupiedUnits.has(u.toUpperCase()));
      return {
        statusCode: 409,
        body: {
          conflict: true,
          message: formatConflictMessage(unitsToCheck),
          conflicting_units: unitsToCheck,
          conflicting_bookings: conflictingBookings,
          available_units: availableUnits,
        },
      };
    }

    if (new_unit) {
      const randHex = Math.random().toString(36).substring(2, 7).toUpperCase();
      updatedRef = `${refPrefix}-${new_unit.toUpperCase()}-ANI${randHex}`;
    }
  }

  const updatePayload = {
    ...(status && { status }),
    ...(maintenance_reason !== undefined && { maintenance_reason }),
    ...(refund_status !== undefined && { refund_status }),
  };
  if (new_unit) updatePayload.booking_ref = updatedRef;

  const { data, error } = await supabase
    .from(table)
    .update(updatePayload)
    .eq('id', id)
    .select()
    .single();

  if (error) return { statusCode: 500, body: { error: error.message } };
  return { statusCode: 200, body: data };
}
