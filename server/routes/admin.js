import express from 'express';
import { registerTableCrud } from '../utils/adminCrud.js';
import bookingsAdminRouter from './admin/bookingsAdmin.js';
import usersAdminRouter from './admin/usersAdmin.js';

const router = express.Router();

// ── Standardized Catalog & Moderation Tables ──────────────────────────────────
registerTableCrud(router, {
  routePath: '/admin/hotels',
  table: 'hotels',
  orderBy: 'id',
  ascending: true,
  cleanupImage: true,
});

registerTableCrud(router, {
  routePath: '/admin/tourist-places',
  table: 'tourist_places',
  orderBy: 'id',
  ascending: true,
  cleanupImage: true,
});

registerTableCrud(router, {
  routePath: '/admin/ship-schedule',
  table: 'ship_schedule',
  orderBy: 'id',
  ascending: true,
  stripCreateTimestamps: true,
});

registerTableCrud(router, {
  routePath: '/admin/vlogs',
  table: 'vlogs',
  orderBy: 'id',
  ascending: true,
});

registerTableCrud(router, {
  routePath: '/admin/feedback',
  table: 'feedback',
  orderBy: 'created_at',
  ascending: false,
  enablePost: false,
});

registerTableCrud(router, {
  routePath: '/admin/alerts',
  table: 'alerts',
  orderBy: 'created_at',
  ascending: false,
  stripCreateTimestamps: true,
  nullableFields: ['expires_at'],
});

// ── Feature Domain Routers ────────────────────────────────────────────────────
router.use(bookingsAdminRouter);
router.use(usersAdminRouter);

export default router;
