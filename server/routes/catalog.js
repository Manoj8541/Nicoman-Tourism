import express from 'express';
import { supabase } from '../lib/supabase.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import { rentalStationsStore } from '../data/rentalStations.js';
import {
  touristPlaces,
  hotels,
  shipRoutes,
  shipSchedule,
  islandRentals,
  islandVlogs,
} from '../data/catalogSeeds.js';
import {
  isOffTopicQuery,
  searchYouTubeVlogs,
  filterStaticVlogs,
} from '../services/youtubeService.js';

export { touristPlaces, hotels, shipRoutes, shipSchedule, islandRentals, islandVlogs };

const router = express.Router();

// ── Shared Catalog Fetch With Fallback ────────────────────────────────────────
async function fetchCatalogWithFallback({ table, fallback, orderBy, ascending = true }) {
  if (supabase) {
    try {
      let q = supabase.from(table).select('*');
      if (orderBy) q = q.order(orderBy, { ascending });
      const { data, error } = await q;
      if (!error && data && data.length > 0) return data;
    } catch (e) {
      console.error(`[server] Supabase fetch ${table} error:`, e.message);
    }
  }
  return fallback;
}

// ── Public Edge Cache Helper (Never used on admin/user/auth routes) ──────────
function setPublicEdgeCache(res, sMaxAge = 60, swr = 300) {
  res.setHeader('Cache-Control', `public, s-maxage=${sMaxAge}, stale-while-revalidate=${swr}`);
}

// ── Public Catalog Routes ─────────────────────────────────────────────────────
router.get('/tourist-places', async (_req, res) => {
  setPublicEdgeCache(res, 60, 300);
  res.json(await fetchCatalogWithFallback({ table: 'tourist_places', fallback: touristPlaces }));
});

router.get('/hotels', async (_req, res) => {
  setPublicEdgeCache(res, 60, 300);
  res.json(await fetchCatalogWithFallback({ table: 'hotels', fallback: hotels }));
});

router.get('/ship-routes', async (_req, res) => {
  setPublicEdgeCache(res, 60, 300);
  res.json(await fetchCatalogWithFallback({ table: 'ship_routes', fallback: shipRoutes, orderBy: 'distance', ascending: true }));
});

router.get('/ship-schedule', async (_req, res) => {
  setPublicEdgeCache(res, 60, 300);
  res.json(await fetchCatalogWithFallback({ table: 'ship_schedule', fallback: shipSchedule }));
});

router.get('/rentals', async (_req, res) => {
  setPublicEdgeCache(res, 60, 300);
  res.json(await fetchCatalogWithFallback({ table: 'rentals', fallback: islandRentals, orderBy: 'id', ascending: true }));
});

router.get('/rental-stations', async (req, res) => {
  setPublicEdgeCache(res, 60, 300);
  const { island } = req.query;
  let stations = await fetchCatalogWithFallback({ table: 'rental_stations', fallback: rentalStationsStore });
  if (island && island !== 'all') {
    stations = stations.filter((s) => s.island.toLowerCase() === island.toLowerCase());
  }
  res.json(stations);
});

// ── Vlogs & Channel Avatar Proxy ──────────────────────────────────────────────
router.get('/vlogs', async (req, res) => {
  const query = (req.query.q || '').trim();
  const category = (req.query.category || '').trim();

  if (query && isOffTopicQuery(query)) {
    return res.json([]);
  }

  const liveVlogs = await searchYouTubeVlogs({ query, category });
  if (liveVlogs !== null) {
    if (!query && !category) {
      setPublicEdgeCache(res, 3600, 7200);
    } else {
      res.setHeader('Cache-Control', 'no-store');
    }
    return res.json(liveVlogs);
  }

  if (query) {
    setPublicEdgeCache(res, 300, 600);
    return res.json(filterStaticVlogs(query));
  }

  const dbOrSeed = await fetchCatalogWithFallback({
    table: 'vlogs',
    fallback: islandVlogs,
    orderBy: 'id',
    ascending: true,
  });
  setPublicEdgeCache(res, 300, 600);
  res.json(dbOrSeed);
});

router.get('/avatar-proxy', async (req, res) => {
  const { url } = req.query;
  if (!url || typeof url !== 'string' || !url.startsWith('https://')) {
    return res.status(400).send('Invalid avatar URL');
  }
  try {
    const upstream = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
      },
    });
    if (!upstream.ok) return res.status(upstream.status).send('Failed to fetch avatar');
    const contentType = upstream.headers.get('content-type') || 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
    const arrayBuf = await upstream.arrayBuffer();
    return res.send(Buffer.from(arrayBuf));
  } catch {
    return res.status(502).send('Avatar proxy error');
  }
});

// ── Public Feedback Routes ────────────────────────────────────────────────────
router.get('/feedback', async (_req, res) => {
  setPublicEdgeCache(res, 15, 60);
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('feedback')
        .select('id, user_id, name, email, rating, message, avatar_url, created_at, hidden')
        .or('hidden.is.null,hidden.eq.false')
        .order('created_at', { ascending: false });
      if (!error && Array.isArray(data)) {
        return res.json(data);
      }
    } catch (e) {
      console.error('[get feedback]', e.message);
    }
  }

  res.json([
    { id: 'fb-1', name: 'Priya Sharma', rating: 5, message: 'Absolutely stunning! Best vacation ever!', avatar_url: 'https://randomuser.me/api/portraits/women/44.jpg', created_at: new Date().toISOString() },
    { id: 'fb-2', name: 'Rahul Verma', rating: 5, message: 'Booking was smooth, hotels were amazing!', avatar_url: 'https://randomuser.me/api/portraits/men/32.jpg', created_at: new Date().toISOString() },
    { id: 'fb-3', name: 'Anjali Patel', rating: 4, message: 'Beautiful islands with rich history!', avatar_url: 'https://randomuser.me/api/portraits/women/68.jpg', created_at: new Date().toISOString() },
  ]);
});

router.post('/feedback', writeLimiter, async (req, res) => {
  const { name, email, rating, message, sentiment, avatar_url, user_id } = req.body;
  let authUserId = user_id || null;

  const authHeader = req.headers.authorization;
  if (authHeader && supabase) {
    try {
      const token = authHeader.replace('Bearer ', '');
      const { data: { user } } = await supabase.auth.getUser(token);
      if (user) authUserId = user.id;
    } catch { }
  }

  if (supabase) {
    try {
      const allowedSentiments = ['positive', 'negative', 'neutral'];
      const numericRating = parseInt(rating, 10) || 0;
      const fallbackSentiment = numericRating >= 4 ? 'positive' : (numericRating > 0 && numericRating <= 2 ? 'negative' : 'neutral');
      const safeSentiment = allowedSentiments.includes(sentiment) ? sentiment : fallbackSentiment;
      const { data, error } = await supabase.from('feedback').insert([{
        user_id: authUserId,
        name,
        email,
        rating: numericRating,
        message,
        sentiment: safeSentiment,
        avatar_url: avatar_url || null,
      }]).select().single();

      if (error) {
        console.error('[feedback] DB insert error:', error.message);
        return res.status(500).json({ error: error.message });
      }
      if (data) {
        return res.json({ success: true, message: 'Thank you for your feedback!', data });
      }
    } catch (e) {
      console.error('[feedback]', e.message);
      return res.status(500).json({ error: 'Failed to save feedback' });
    }
  }
  res.json({ success: true, message: 'Thank you for your feedback!' });
});

router.delete('/feedback', async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing feedback ID' });

  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Sign in required to delete feedback' });
  if (!supabase) return res.status(503).json({ error: 'Database not configured' });

  try {
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) return res.status(401).json({ error: 'Invalid or expired session' });

    let { data: profile } = await supabase.from('profiles').select('role').eq('user_id', user.id).maybeSingle();
    if (!profile) {
      const fallback = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
      profile = fallback.data;
    }
    const isAdmin = profile?.role === 'admin' || profile?.role === 'superadmin';

    if (isAdmin) {
      const { error: delErr } = await supabase.from('feedback').delete().eq('id', id);
      if (delErr) return res.status(500).json({ error: delErr.message });
      return res.json({ success: true, message: 'Feedback deleted' });
    }

    const { data: item, error: fetchErr } = await supabase
      .from('feedback')
      .select('id, user_id, email')
      .eq('id', id)
      .single();

    if (fetchErr || !item) return res.status(404).json({ error: 'Feedback not found' });

    const isAuthor =
      (item.user_id && item.user_id === user.id) ||
      (item.email && item.email.toLowerCase() === user.email?.toLowerCase());
    if (!isAuthor) return res.status(403).json({ error: 'You can only delete your own feedback' });

    const { error: delErr } = await supabase.from('feedback').delete().eq('id', id);
    if (delErr) return res.status(500).json({ error: delErr.message });

    return res.json({ success: true, message: 'Your feedback was deleted' });
  } catch (err) {
    console.error('[delete feedback]', err.message);
    res.status(500).json({ error: 'Failed to delete feedback' });
  }
});

// ── Public Contact Submission ─────────────────────────────────────────────────
router.post('/contact', writeLimiter, async (req, res) => {
  const { name, email, subject, message, user_id } = req.body;
  let resolvedUserId = user_id || null;

  if (supabase) {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      if (token && !resolvedUserId) {
        const { data: { user } } = await supabase.auth.getUser(token);
        if (user) resolvedUserId = user.id;
      }
      if (!resolvedUserId && email) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('user_id')
          .eq('email', email.trim().toLowerCase())
          .maybeSingle();
        if (profile) resolvedUserId = profile.user_id;
      }

      const insertData = { name, email, subject, message, status: 'open', user_id: resolvedUserId };
      const { error } = await supabase.from('customer_queries').insert([insertData]);
      if (error && error.message?.includes('user_id')) {
        delete insertData.user_id;
        await supabase.from('customer_queries').insert([insertData]);
      }
    } catch (e) {
      console.error('[contact]', e.message);
    }
  }
  res.json({ success: true, message: 'We will get back to you soon!' });
});

export default router;
