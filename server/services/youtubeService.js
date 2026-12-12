import { islandVlogs } from '../data/catalogSeeds.js';

const OFF_TOPIC_BLACKLIST = [
  'kashmir', 'srinagar', 'gulmarg', 'pahalgam', 'ladakh', 'leh', 'himachal', 'manali',
  'shimla', 'dharamshala', 'spiti', 'kasol', 'goa', 'kerala', 'munnar', 'alleppey',
  'wayanad', 'kochi', 'mumbai', 'delhi', 'uttarakhand', 'rishikesh', 'haridwar',
  'mussoorie', 'nainital', 'kedarnath', 'badrinath', 'jaipur', 'udaipur', 'jodhpur',
  'jaisalmer', 'rajasthan', 'ooty', 'kodaikanal', 'coorg', 'bangalore', 'bengaluru',
  'chennai', 'kolkata', 'hyderabad', 'pune', 'varanasi', 'agra', 'taj mahal', 'amritsar',
  'sikkim', 'gangtok', 'darjeeling', 'meghalaya', 'shillong', 'assam', 'arunachal',
  'nepal', 'kathmandu', 'pokhara', 'bhutan', 'hampi', 'karnataka', 'andhra',
  'tamil nadu', 'bihar', 'punjab', 'ayodhya', 'kashi', 'tirupati', 'shirdi',
  'somnath', 'dwarka', 'puri', 'jagannath', 'rameshwaram', 'madurai', 'meenakshi',
  'mahabalipuram', 'konark', 'khajuraho', 'ajanta', 'ellora', 'vrindavan', 'mathura',
  'temple', 'mandir', 'gurudwara', 'church', 'mosque', 'shrine', 'northeast',
  'bali', 'maldives', 'thailand', 'phuket', 'pattaya', 'bangkok', 'dubai', 'uae',
  'vietnam', 'singapore', 'malaysia', 'sri lanka', 'colombo', 'europe', 'switzerland',
  'paris', 'france', 'italy', 'rome', 'london', 'uk', 'usa', 'america', 'new york',
  'japan', 'tokyo', 'turkey', 'egypt', 'mauritius', 'seychelles',
  'crypto', 'bitcoin', 'ethereum', 'python', 'javascript', 'react', 'coding', 'programming',
  'gaming', 'gameplay', 'pubg', 'free fire', 'gta', 'roblox', 'minecraft', 'song',
  'movie', 'cinema', 'trailer', 'cricket', 'ipl', 'football', 'comedy', 'prank',
  'meme', 'tutorial', 'unboxing', 'review phone', 'iphone', 'laptop',
];

const ANDAMAN_CORE_IDENTIFIERS = [
  'andaman', 'nicobar', 'port blair', 'havelock', 'swaraj dweep',
  'neil island', 'shaheed dweep', 'radhanagar', 'cellular jail',
  'ross island', 'baratang', 'chidiya tapu', 'elephant beach',
  'kalapathar', 'jolly buoy', 'north bay', 'viper island',
  'diglipur', 'barren island', 'wandoor', 'cinque island', 'kala pani',
  'makruzz', 'green ocean', 'nautika', 'bharatpur', 'laxmanpur',
  'mount harriet', 'mount manipur', 'corbyn', 'carbyn',
];

const CATEGORY_SEARCH_QUERIES = {
  'Places & Beaches': 'andaman islands best beaches radhanagar elephant beach places to visit',
  'Food & Cafes': 'andaman islands havelock food tour seafood cafe street food restaurants',
  'Culture & Heritage': 'andaman cellular jail ross island kala pani history heritage',
  'Travel Guides': 'andaman islands complete budget travel guide tips ferry scooter',
  'Seasons & Weather': 'andaman islands best time to visit season weather monsoon',
  'Tours & Packages': 'andaman islands 7 days 5 days tour plan package itinerary',
};

const YOUTUBE_CACHE_TTL_MS = 2 * 60 * 60 * 1000;
const youtubeSearchCache = new Map();
const CHANNEL_AVATAR_CACHE = new Map();

const parseIsoDuration = (iso = '') => {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '10:00';
  const hours = match[1] ? `${match[1]}:` : '';
  const minutes = match[2] ? (hours && match[2].length === 1 ? `0${match[2]}` : match[2]) : '0';
  const seconds = match[3] ? (match[3].length === 1 ? `0${match[3]}` : match[3]) : '00';
  return `${hours}${minutes}:${seconds}`;
};

const decodeHtml = (html = '') =>
  html
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");

const detectIsland = (title = '', desc = '', query = '') => {
  const t = `${title} ${desc} ${query}`.toLowerCase();
  if (t.includes('neil') || t.includes('shaheed dweep')) return 'Neil Island';
  if (t.includes('havelock') || t.includes('swaraj dweep') || t.includes('radhanagar') || t.includes('elephant beach')) {
    return 'Havelock Island';
  }
  if (t.includes('port blair') || t.includes('cellular jail') || t.includes('ross island') || t.includes('chidiya tapu')) {
    return 'Port Blair';
  }
  return 'All Islands';
};

const detectCategory = (title = '', desc = '') => {
  const t = `${title} ${desc}`.toLowerCase();
  if (t.includes('food') || t.includes('cafe') || t.includes('seafood') || t.includes('restaurant') || t.includes('fish') || t.includes('dish')) return 'Food & Cafes';
  if (t.includes('season') || t.includes('weather') || t.includes('best time') || t.includes('monsoon') || t.includes('month')) return 'Seasons & Weather';
  if (t.includes('history') || t.includes('jail') || t.includes('cellular') || t.includes('heritage') || t.includes('culture') || t.includes('memorial')) return 'Culture & Heritage';
  if (t.includes('guide') || t.includes('plan') || t.includes('budget') || t.includes('tips') || t.includes('itinerary') || t.includes('how to') || t.includes('cost')) return 'Travel Guides';
  if (t.includes('beach') || t.includes('scuba') || t.includes('dive') || t.includes('diving') || t.includes('snorkel') || t.includes('water sports')) return 'Places & Beaches';
  return 'Tours & Packages';
};

export const isOffTopicQuery = (q = '') => {
  const query = q.toLowerCase();
  return OFF_TOPIC_BLACKLIST.some((kw) => query.includes(kw));
};

const isVideoAboutAndaman = (title = '', desc = '') => {
  const t = title.toLowerCase();
  const d = desc.toLowerCase();
  if (OFF_TOPIC_BLACKLIST.some((kw) => t.includes(kw))) return false;
  return ANDAMAN_CORE_IDENTIFIERS.some((kw) => t.includes(kw) || d.includes(kw));
};

const YOUTUBE_FETCH_TIMEOUT_MS = 6500;

async function fetchJsonWithTimeout(url, timeoutMs = YOUTUBE_FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Fetch and filter live Andaman tourism vlogs from YouTube Data API v3 with 2-hour cache.
 * Returns null if API key is missing or live fetch produced an error, allowing DB/seed fallback.
 */
export async function searchYouTubeVlogs({ query, category }) {
  const cacheKey = `${query}_${category}`.toLowerCase() || '__default_andaman_vlogs__';
  const apiKey = process.env.YOUTUBE_API_KEY;

  const cached = youtubeSearchCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < YOUTUBE_CACHE_TTL_MS) {
    return cached.data;
  }

  if (!apiKey) return null;

  try {
    let searchQueryString = 'andaman islands complete travel guide and travel vlog';
    if (query) searchQueryString = `${query} andaman islands`;
    else if (category && CATEGORY_SEARCH_QUERIES[category]) searchQueryString = CATEGORY_SEARCH_QUERIES[category];

    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(searchQueryString)}&type=video&maxResults=16&key=${apiKey}`;
    const searchData = await fetchJsonWithTimeout(searchUrl);

    if (!searchData.items || searchData.items.length === 0) return null;

    const videoIds = searchData.items.map((i) => i.id?.videoId).filter(Boolean).join(',');
    const channelIds = [...new Set(searchData.items.map((i) => i.snippet?.channelId).filter(Boolean))].join(',');

    const detailUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${videoIds}&key=${apiKey}`;
    const channelsPromise = channelIds
      ? fetchJsonWithTimeout(`https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${channelIds}&key=${apiKey}`).catch((e) => {
          console.warn('[server] Channel avatars fetch notice:', e.message);
          return null;
        })
      : Promise.resolve(null);

    const [chData, detailData] = await Promise.all([
      channelsPromise,
      fetchJsonWithTimeout(detailUrl),
    ]);

    const channelAvatars = {};
    const channelSubscribers = {};
    if (chData?.items) {
      chData.items.forEach((ch) => {
        const avatar = ch.snippet?.thumbnails?.medium?.url || ch.snippet?.thumbnails?.default?.url || '';
        channelAvatars[ch.id] = avatar;
        if (avatar) CHANNEL_AVATAR_CACHE.set(ch.id, avatar);
        const rawSubs = parseInt(ch.statistics?.subscriberCount || '0', 10);
        channelSubscribers[ch.id] =
          rawSubs >= 1000000
            ? `${(rawSubs / 1000000).toFixed(1).replace(/\.0$/, '')}M subscribers`
            : rawSubs >= 1000
              ? `${(rawSubs / 1000).toFixed(0)}K subscribers`
              : rawSubs > 0
                ? `${rawSubs.toLocaleString()} subscribers`
                : 'Verified Creator';
      });
    }

    const liveVideos = (detailData.items || []).map((item, idx) => {
      const rawViews = parseInt(item.statistics?.viewCount || '0', 10);
      const views =
        rawViews >= 1000000
          ? `${(rawViews / 1000000).toFixed(1)}M`
          : rawViews >= 1000
            ? `${(rawViews / 1000).toFixed(0)}K`
            : rawViews.toString();

      const channelId = item.snippet?.channelId;
      const rawTitle = item.snippet?.title || '';
      const rawDesc = item.snippet?.description || '';

      return {
        id: item.id || `yt-${idx}`,
        youtube_id: item.id,
        title: decodeHtml(rawTitle),
        channel: decodeHtml(item.snippet?.channelTitle || 'Travel Creator'),
        channel_avatar: channelAvatars[channelId] || CHANNEL_AVATAR_CACHE.get(channelId) || '',
        subscribers: channelSubscribers[channelId] || 'Verified Creator',
        category: detectCategory(rawTitle, rawDesc),
        island: detectIsland(rawTitle, rawDesc, query),
        duration: parseIsoDuration(item.contentDetails?.duration),
        views: `${views} views`,
        uploaded: item.snippet?.publishedAt
          ? new Date(item.snippet.publishedAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
          : 'Recently',
        likes: parseInt(item.statistics?.likeCount || '0', 10),
        description: decodeHtml(rawDesc || 'Authentic Andaman travel video from YouTube.'),
      };
    });

    const tourismFiltered = liveVideos.filter((v) => isVideoAboutAndaman(v.title, v.description));
    youtubeSearchCache.set(cacheKey, { data: tourismFiltered, timestamp: Date.now() });
    return tourismFiltered;
  } catch (err) {
    console.error('[server] YouTube Data API search error:', err.message);
    return null;
  }
}

/**
 * Filter static curated Andaman vlog directory for fallback search queries.
 */
export function filterStaticVlogs(query = '') {
  const q = query.toLowerCase();
  return islandVlogs.filter((vlog) => {
    const inTitle = (vlog.title || '').toLowerCase().includes(q);
    const inChannel = (vlog.channel || '').toLowerCase().includes(q);
    const inIsland = (vlog.island || '').toLowerCase().includes(q);
    const inCategory = (vlog.category || '').toLowerCase().includes(q);
    const inDesc = (vlog.description || '').toLowerCase().includes(q);
    const inTags = (vlog.tags || []).some((t) => t.toLowerCase().includes(q));
    return inTitle || inChannel || inIsland || inCategory || inDesc || inTags;
  });
}
