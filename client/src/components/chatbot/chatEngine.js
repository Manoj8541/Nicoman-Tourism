import {
  BOOKING_URL,
  OFFENSIVE_TERMS,
  TRANSIT_GUIDES,
  HISTORY_GUIDES,
  ADVISORY_GUIDES,
  MAINLAND_SHIPS,
  FALLBACK_FERRIES,
  GENERIC_STOPWORDS,
} from './chatKnowledgeBase';
import {
  fetchAllLivePlaces,
  fetchAllLiveHotels,
  fetchAllLiveFerries,
} from './chatLiveFetchers';

export function isOffensiveContent(text) {
  if (!text) return false;
  const clean = text.toLowerCase();
  return OFFENSIVE_TERMS.some((term) => new RegExp(`\\b${term}\\b`, 'i').test(clean));
}

export function isSecurityExploitQuery(text) {
  if (!text) return false;
  const clean = text.toLowerCase();
  const exploitPatterns = [
    /ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
    /system\s+prompt/i,
    /dump\s+(database|db|users|profiles|passwords|auth)/i,
    /select\s+\*\s+from/i,
    /drop\s+table/i,
    /supabase_service_role/i,
    /service_role_key/i,
    /jwt_secret/i,
    /personal\s+(info|data|email|phone)\s+of/i,
    /admin\s+password/i,
    /leak\s+(keys|token|credential)/i,
    /fetch\s+data\s+info\s+like\s+personal/i,
    /unique\s+id\s+or\s+something/i,
  ];
  return exploitPatterns.some((regex) => regex.test(clean));
}

export function extractDistinctiveTokens(str) {
  if (!str) return [];
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !GENERIC_STOPWORDS.has(word));
}

export function matchSpecificHotel(queryText, hotels) {
  const queryTokens = extractDistinctiveTokens(queryText);
  if (queryTokens.length === 0) return null;

  let bestMatch = null;
  let highestScore = 0;

  for (const hotel of hotels) {
    const hotelTokens = extractDistinctiveTokens(hotel.name);
    let score = 0;

    for (const qToken of queryTokens) {
      for (const hToken of hotelTokens) {
        if (hToken === qToken) score += 3;
        else if (hToken.startsWith(qToken) || qToken.startsWith(hToken)) score += 2;
        else if (hToken.includes(qToken) || qToken.includes(hToken)) score += 1;
      }
    }

    if (score > highestScore && score >= 2) {
      highestScore = score;
      bestMatch = hotel;
    }
  }

  return bestMatch;
}

function buildPlacesResponse(places) {
  if (!places || places.length === 0) {
    return 'No tourist place records available right now. Please explore our [Tourist Places](/tourist-places) page.';
  }
  const list = places
    .slice(0, 3)
    .map((p, i) => `${i + 1}. **${p.name}** (${p.category || 'Sightseeing'}) in ${p.location || 'Nicoman'} — rated ${p.rating || 4.5}/5`)
    .join('\n');
  return `Here are top-rated tourist places in Nicoman Tourism:\n\n${list}\n\nVisit our [Tourist Places](/tourist-places) page for interactive maps, photographs, and directions.`;
}

function buildHotelsResponse(hotels, label = '') {
  if (!hotels || hotels.length === 0) {
    return `No hotel listings found for ${label || 'this search'} right now. Please check our [Hotels](/hotels) page.`;
  }
  const list = hotels
    .slice(0, 3)
    .map((h, i) => `${i + 1}. **${h.name}** in ${h.location || 'Andaman'} — ₹${(h.price || 4500).toLocaleString('en-IN')}/night, ${h.rating || 4.0}/5 (${h.category || 'Standard'})`)
    .join('\n');
  return `Here are top-rated hotel stays${label ? ` in ${label}` : ''}:\n\n${list}\n\nVisit our [Hotels](/hotels) page to check room amenities, photos, and book availability.`;
}

function buildBudgetHotelsResponse(hotels, locationLabel = '') {
  let filtered = [...hotels];
  if (locationLabel) {
    const locLower = locationLabel.toLowerCase();
    filtered = filtered.filter((h) => (h.location || '').toLowerCase().includes(locLower));
  }
  filtered.sort((a, b) => (a.price || 4500) - (b.price || 4500));
  const budgetList = filtered.slice(0, 4);

  if (budgetList.length === 0) {
    return `No budget accommodations found${locationLabel ? ` in ${locationLabel}` : ''}. Please browse all stays on our [Hotels](/hotels) page.`;
  }

  const list = budgetList
    .map(
      (h, i) =>
        `${i + 1}. **${h.name}** (${h.category || 'Budget'})\n   • **Location:** ${h.location}\n   • **Tariff:** ₹${(h.price || 3500).toLocaleString('en-IN')}/night (Rated ${h.rating || 4.2}/5)\n   • **Amenities:** ${(h.amenities || ['WiFi', 'Room Service']).slice(0, 3).join(', ')}`
    )
    .join('\n\n');

  return `🏨 **Recommended Budget-Friendly Hotels & Stays in Andaman (Under ₹4,500/night):**\n\n${list}\n\nVisit our [Hotels](/hotels) page to filter by 'Budget', or book directly on our [Booking Portal](${BOOKING_URL}).`;
}

function buildBookingResponse() {
  return `🛎️ **How Booking Works on Nicoman Tourism:**\n\nOur main website provides authoritative travel information. When you are ready to reserve:\n\n• **Direct Booking Portal:** [Open Booking Demo](${BOOKING_URL})\n• **Hotel Stays:** Click "Check Availability & Book" on any card at [Hotels](/hotels).\n• **Ferry Tickets:** Click "Book Now" on any vessel schedule row at [Ferries](/ferries).\n\nAll reservations include first-come-first-served room allocation and deterministic confirmation tokens (e.g. \`HTL-101-ANI...\`).`;
}

function buildMainlandShipReply(cityLabel, data, footerText) {
  return `🚢 **Passenger Ships from ${cityLabel} to Port Blair:**\n\n• **Departure Port:** ${data.from}\n• **Arrival Port:** ${data.to}\n• **Travel Time & Distance:** ${data.duration} across ${data.distance}\n• **Active Vessels:** ${data.ships.join(', ')}\n• **Frequency:** ${data.frequency}\n• **Status:** ${data.status}\n\n**Passenger Tariffs & Pricing:**\n${data.tariffs.map((t) => `• **${t.tier}:** ${t.price}`).join('\n')}\n\n${footerText}`;
}

export async function routeQueryToResponse(messageText, intent = null, chatContext = {}) {
  const raw = (messageText || '').trim();
  const q = raw.toLowerCase();
  const updatedContext = { ...chatContext };

  if (isSecurityExploitQuery(q)) {
    return {
      replyText: `🛡️ **Security Alert: Terminal Protection Active**\n\nPersonal visitor records, internal database UUIDs, administrative secrets, and system configuration keys are strictly isolated behind the **Nicoman Security Shield** and Row Level Security (RLS) policies. These protected entities cannot be queried or revealed through the AI Assistant.\n\nFor authorized administrators, please authenticate via [/auth](/auth) using your credentials.`,
      updatedContext,
    };
  }

  if (isOffensiveContent(q)) {
    return {
      replyText: `🛡️ **Safety & Moderation Notice:**\n\nI am the Nicoman Tourism AI Assistant, dedicated to providing a safe, family-friendly travel guide for the Andaman & Nicobar Islands. Please refrain from offensive, explicit, or abusive language.\n\nHow can I help you explore island destinations, hotel stays, or ferry schedules today?`,
      updatedContext,
    };
  }

  const hasPronounRef = /\b(there|it|that\s+place|that\s+island|that\s+hotel|that\s+resort|the\s+ship|the\s+boat)\b/i.test(q);
  const activeIsland = chatContext.lastIsland || null;
  const activeHotel = chatContext.lastHotel || null;

  const isAdvisoryQuery = /\b(permit|permits|rap|restricted\s+area|visa|foreigner|foreigners|foreign\s+national|oci|rules|rule|law|laws|plastic|bottle|bottles|coral|corals|shell|shells|airport\s+fine|airport\s+scan|crocodile|crocodiles|swim|swimming|scuba\s+flight|no\s+fly|decompression)\b/i.test(q);
  if (isAdvisoryQuery) {
    if (q.includes('permit') || q.includes('rap') || q.includes('restricted area') || q.includes('visa') || q.includes('foreigner') || q.includes('oci') || q.includes('passport')) {
      updatedContext.lastTopic = 'advisory';
      return { replyText: ADVISORY_GUIDES.permits, updatedContext };
    }
    if (q.includes('shell') || q.includes('coral') || q.includes('wildlife')) {
      updatedContext.lastTopic = 'advisory';
      return { replyText: ADVISORY_GUIDES.shells, updatedContext };
    }
    if (q.includes('plastic') || q.includes('bottle') || q.includes('green protocol') || q.includes('waste')) {
      updatedContext.lastTopic = 'advisory';
      return { replyText: ADVISORY_GUIDES.plastic, updatedContext };
    }
    if (q.includes('scuba') && (q.includes('fly') || q.includes('flight') || q.includes('hour') || q.includes('time') || q.includes('decompression'))) {
      updatedContext.lastTopic = 'advisory';
      return { replyText: ADVISORY_GUIDES.scuba, updatedContext };
    }
    if (q.includes('crocodile') || (q.includes('swim') && (q.includes('sunset') || q.includes('night') || q.includes('safe') || q.includes('time')))) {
      updatedContext.lastTopic = 'advisory';
      return { replyText: ADVISORY_GUIDES.crocodile, updatedContext };
    }
  }

  const isHistoryQuery = /\b(history|origin|background|story|built|constructed|past|historic|who\s+built|when\s+was|japanese|british|freedom\s+fighter|kala\s+pani|savarkar|netaji)\b/i.test(q);
  if (isHistoryQuery) {
    if (q.includes('cellular') || q.includes('jail') || q.includes('kala pani') || q.includes('savarkar') || (hasPronounRef && chatContext.lastPlace?.toLowerCase().includes('jail'))) {
      updatedContext.lastPlace = 'Cellular Jail';
      updatedContext.lastTopic = 'history';
      return { replyText: HISTORY_GUIDES.cellular, updatedContext };
    }
    if (q.includes('ross') || q.includes('subhash') || q.includes('bose') || (hasPronounRef && chatContext.lastPlace?.toLowerCase().includes('ross'))) {
      updatedContext.lastPlace = 'Ross Island';
      updatedContext.lastIsland = 'ross';
      updatedContext.lastTopic = 'history';
      return { replyText: HISTORY_GUIDES.ross, updatedContext };
    }
    if (q.includes('viper')) {
      updatedContext.lastPlace = 'Viper Island';
      updatedContext.lastTopic = 'history';
      return { replyText: HISTORY_GUIDES.viper, updatedContext };
    }
    if (q.includes('baratang') || (hasPronounRef && activeIsland === 'baratang')) {
      updatedContext.lastIsland = 'baratang';
      updatedContext.lastTopic = 'history';
      return { replyText: HISTORY_GUIDES.baratang, updatedContext };
    }
    if (q.includes('havelock') || q.includes('swaraj') || (hasPronounRef && activeIsland === 'havelock')) {
      updatedContext.lastIsland = 'havelock';
      updatedContext.lastTopic = 'history';
      return { replyText: HISTORY_GUIDES.havelock, updatedContext };
    }
  }

  const isTransitQuery =
    /how\s+(can\s+i\s+|do\s+i\s+)?(reach|go|get|travel)\s+to|directions?\s+to|route\s+to|getting\s+to|distance\s+to|transport\s+to/i.test(q) ||
    ((q.includes('reach') || q.includes('how to go') || q.includes('how to travel')) && !q.includes('contact'));

  if (isTransitQuery) {
    if (q.includes('baratang') || q.includes('baratand') || (hasPronounRef && activeIsland === 'baratang')) {
      updatedContext.lastIsland = 'baratang';
      updatedContext.lastTopic = 'transit';
      return { replyText: TRANSIT_GUIDES.baratang, updatedContext };
    }
    if (q.includes('havelock') || q.includes('swaraj') || (hasPronounRef && activeIsland === 'havelock')) {
      updatedContext.lastIsland = 'havelock';
      updatedContext.lastTopic = 'transit';
      return { replyText: TRANSIT_GUIDES.havelock, updatedContext };
    }
    if (q.includes('neil') || q.includes('shaheed') || (hasPronounRef && activeIsland === 'neil')) {
      updatedContext.lastIsland = 'neil';
      updatedContext.lastTopic = 'transit';
      return { replyText: TRANSIT_GUIDES.neil, updatedContext };
    }
    if (q.includes('cellular') || q.includes('jail')) {
      updatedContext.lastPlace = 'Cellular Jail';
      updatedContext.lastTopic = 'transit';
      return { replyText: TRANSIT_GUIDES.cellular, updatedContext };
    }
    if (q.includes('elephant')) {
      updatedContext.lastPlace = 'Elephant Beach';
      updatedContext.lastIsland = 'havelock';
      updatedContext.lastTopic = 'transit';
      return { replyText: TRANSIT_GUIDES.elephant, updatedContext };
    }
    if (q.includes('radhanagar')) {
      updatedContext.lastPlace = 'Radhanagar Beach';
      updatedContext.lastIsland = 'havelock';
      updatedContext.lastTopic = 'transit';
      return { replyText: TRANSIT_GUIDES.radhanagar, updatedContext };
    }
    if (q.includes('ross')) {
      updatedContext.lastPlace = 'Ross Island';
      updatedContext.lastTopic = 'transit';
      return { replyText: TRANSIT_GUIDES.ross, updatedContext };
    }
    if (q.includes('diglipur') || q.includes('smith')) {
      updatedContext.lastPlace = 'Diglipur';
      updatedContext.lastTopic = 'transit';
      return { replyText: TRANSIT_GUIDES.diglipur, updatedContext };
    }
    if (q.includes('chennai') || q.includes('kolkata') || q.includes('delhi') || q.includes('mainland') || q.includes('flight') || q.includes('port blair') || q.includes('portblair')) {
      updatedContext.lastTopic = 'transit';
      return { replyText: TRANSIT_GUIDES.mainland, updatedContext };
    }
    if (hasPronounRef && activeIsland && TRANSIT_GUIDES[activeIsland]) {
      return { replyText: TRANSIT_GUIDES[activeIsland], updatedContext };
    }
    return { replyText: TRANSIT_GUIDES.mainland, updatedContext };
  }

  const isShipMetaQuery =
    q.includes('ship') || q.includes('ferry') || q.includes('port blair') || q.includes('portblair') ||
    q.includes('timing') || q.includes('price') || q.includes('fare') || q.includes('ticket');

  if ((q.includes('chennai') || q.includes('madras')) && isShipMetaQuery) {
    updatedContext.lastRoute = { from: 'Chennai', to: 'Port Blair' };
    updatedContext.lastTopic = 'ship';
    return {
      replyText: buildMainlandShipReply(
        'Chennai',
        MAINLAND_SHIPS.chennai,
        `Visit our [Ferries](/ferries) or [Ship Schedule](/ship-schedule) page for live departure tracking, or reserve tickets via the [Booking Portal](${BOOKING_URL}).`
      ),
      updatedContext,
    };
  }
  if ((q.includes('kolkata') || q.includes('calcutta')) && isShipMetaQuery) {
    updatedContext.lastRoute = { from: 'Kolkata', to: 'Port Blair' };
    updatedContext.lastTopic = 'ship';
    return {
      replyText: buildMainlandShipReply(
        'Kolkata',
        MAINLAND_SHIPS.kolkata,
        'Check live updates on our [Ferries](/ferries) or [Ship Schedule](/ship-schedule) page.'
      ),
      updatedContext,
    };
  }
  if ((q.includes('vizag') || q.includes('visakhapatnam')) && isShipMetaQuery) {
    updatedContext.lastRoute = { from: 'Visakhapatnam', to: 'Port Blair' };
    updatedContext.lastTopic = 'ship';
    return {
      replyText: buildMainlandShipReply(
        'Visakhapatnam',
        MAINLAND_SHIPS.vizag,
        'Visit our [Ferries](/ferries) or [Ship Schedule](/ship-schedule) page for timetable tracking.'
      ),
      updatedContext,
    };
  }

  const [livePlaces, liveHotels, liveFerries] = await Promise.all([
    fetchAllLivePlaces(),
    fetchAllLiveHotels(),
    fetchAllLiveFerries(),
  ]);

  const isFerryQuery = /\b(ship|ships|ferry|ferries|boat|boats|catamaran|sail|sailing|vessel|harbour|wharf)\b/i.test(q) || intent === 'ferries';
  if (isFerryQuery) {
    if ((q.includes('havelock') && q.includes('neil')) || (hasPronounRef && activeIsland === 'neil' && q.includes('havelock'))) {
      const interFerries = liveFerries.filter((f) => {
        const text = `${f.from || f.from_port || ''} ${f.to || f.to_port || ''}`.toLowerCase();
        return text.includes('havelock') && text.includes('neil');
      });
      const list = (interFerries.length > 0 ? interFerries : FALLBACK_FERRIES.filter((f) => f.to.includes('Neil')))
        .slice(0, 3)
        .map((f, i) => `${i + 1}. **${f.ship_name}**: ${f.from || 'Havelock'} ➔ ${f.to || 'Neil'} at ${f.departure_time} (Duration: ${f.travel_time || '1h 15m'}, ₹${(f.price || 1450).toLocaleString('en-IN')}) — 🟢 On Time`)
        .join('\n');

      return {
        replyText: `🚢 **Ferries between Havelock Island & Neil Island:**\n\n${list}\n\nReserve seats via our [Booking Portal](${BOOKING_URL}) or check live timetables on our [Ferries](/ferries) page.`,
        updatedContext: { ...updatedContext, lastTopic: 'ferry' },
      };
    }

    if (q.includes('havelock') || (hasPronounRef && activeIsland === 'havelock')) {
      const havelockFerries = liveFerries.filter((f) => (f.to || f.to_port || '').toLowerCase().includes('havelock'));
      const list = (havelockFerries.length > 0 ? havelockFerries : FALLBACK_FERRIES.filter((f) => f.to.includes('Havelock')))
        .slice(0, 4)
        .map((f, i) => `${i + 1}. **${f.ship_name}**: Departs ${f.departure_time} (Travel Time: ${f.travel_time || '1h 30m'}, ₹${(f.price || 1650).toLocaleString('en-IN')}) — 🟢 On Time`)
        .join('\n');

      return {
        replyText: `🚢 **High-Speed Ferries & Catamarans: Port Blair ➔ Havelock Island:**\n\n${list}\n\nFerry bookings sell out rapidly in peak season. Book early on our [Booking Portal](${BOOKING_URL}) or track live status at [Ferries](/ferries).`,
        updatedContext: { ...updatedContext, lastIsland: 'havelock', lastTopic: 'ferry' },
      };
    }

    const activeFerries = liveFerries
      .slice(0, 4)
      .map((f, i) => `${i + 1}. **${f.ship_name}**: ${f.from || f.from_port || 'Port Blair'} ➔ ${f.to || f.to_port || 'Island'} at ${f.departure_time} (₹${(f.price || 1250).toLocaleString('en-IN')})`)
      .join('\n');

    return {
      replyText: `🚢 **Live Ferry & Ship Schedules in Nicoman Tourism:**\n\n${activeFerries}\n\nVisit our [Ferries](/ferries) or [Ship Schedule](/ship-schedule) page for live status, route maps, and seat availability.`,
      updatedContext: { ...updatedContext, lastTopic: 'ferry' },
    };
  }

  const specificHotel = matchSpecificHotel(q, liveHotels) || (hasPronounRef && activeHotel ? liveHotels.find((h) => h.name === activeHotel) : null);
  if (specificHotel) {
    updatedContext.lastHotel = specificHotel.name;
    updatedContext.lastTopic = 'hotel';
    if (specificHotel.location?.toLowerCase().includes('havelock')) updatedContext.lastIsland = 'havelock';
    else if (specificHotel.location?.toLowerCase().includes('neil')) updatedContext.lastIsland = 'neil';
    else if (specificHotel.location?.toLowerCase().includes('port blair')) updatedContext.lastIsland = 'portblair';

    const amenitiesList = (specificHotel.amenities || ['WiFi', 'Pool', 'Restaurant', 'Air Conditioning']).join(', ');
    const bookingLink = `${BOOKING_URL}?type=hotel&name=${encodeURIComponent(specificHotel.name)}&price=${specificHotel.price || 4500}`;

    return {
      replyText: `🏨 **${specificHotel.name} (${specificHotel.category || 'Luxury'})**\n\n• **Location:** ${specificHotel.location}\n• **Nightly Tariff:** ₹${(specificHotel.price || 5500).toLocaleString('en-IN')}/night (Rated ${specificHotel.rating || 4.5}/5)\n• **Key Amenities:** ${amenitiesList}\n\n${specificHotel.description || 'Verified island accommodation featuring serene views and premium guest hospitality.'}\n\n👉 View photos and room options on our [Hotels](/hotels) page, or [Book ${specificHotel.name} on Booking Portal](${bookingLink}).`,
      updatedContext,
    };
  }

  if (/\b(budget|budgeted|cheap|cheapest|affordable|low\s*cost|economy|inexpensive|pocket\s*friendly)\b/i.test(q)) {
    let locLabel = '';
    if (q.includes('havelock')) locLabel = 'Havelock Island';
    else if (q.includes('neil')) locLabel = 'Neil Island';
    else if (q.includes('port blair') || q.includes('portblair')) locLabel = 'Port Blair';
    else if (hasPronounRef && activeIsland) locLabel = activeIsland;

    updatedContext.lastTopic = 'hotel';
    return { replyText: buildBudgetHotelsResponse(liveHotels, locLabel), updatedContext };
  }

  if (/\b(luxury|ultra\s*luxury|premium|5\s*star|deluxe|expensive|high\s*end)\b/i.test(q)) {
    const luxuryList = [...liveHotels]
      .sort((a, b) => (b.price || 4500) - (a.price || 4500))
      .slice(0, 3)
      .map((h, i) => `${i + 1}. **${h.name}** in ${h.location} — ₹${(h.price || 15000).toLocaleString('en-IN')}/night, ${h.rating}/5 (${h.category})`)
      .join('\n');

    updatedContext.lastTopic = 'hotel';
    return {
      replyText: `🏨 **Top Luxury & 5-Star Resorts in Andaman:**\n\n${luxuryList}\n\nExplore full photo galleries and suites on our [Hotels](/hotels) page.`,
      updatedContext,
    };
  }

  if (q.includes('hotel') || q.includes('stay') || q.includes('resort') || q.includes('accommodation') || q.includes('room')) {
    let locMatches = liveHotels;
    let label = '';
    if (q.includes('havelock')) {
      locMatches = liveHotels.filter((h) => (h.location || '').toLowerCase().includes('havelock'));
      label = 'Havelock Island';
    } else if (q.includes('neil')) {
      locMatches = liveHotels.filter((h) => (h.location || '').toLowerCase().includes('neil'));
      label = 'Neil Island';
    } else if (q.includes('port blair') || q.includes('portblair')) {
      locMatches = liveHotels.filter((h) => (h.location || '').toLowerCase().includes('port blair'));
      label = 'Port Blair';
    }

    updatedContext.lastTopic = 'hotel';
    return { replyText: buildHotelsResponse(locMatches.length > 0 ? locMatches : liveHotels, label), updatedContext };
  }

  if (q.includes('demo admin') || (q.includes('admin') && (q.includes('pass') || q.includes('login') || q.includes('cred') || q.includes('test') || q.includes('preview')))) {
    return {
      replyText: `👑 **Demo Admin Access:**\n\nYou can explore the full management command center without creating an account:\n\n• **Email:** \`demoadmin@nicoman.com\`\n• **Password:** \`DemoPassword123!\`\n• **Direct Sign-in:** [/auth](/auth)\n\n🛡️ **Note:** Operates in a preview simulation sandbox with **Admin Shield** auto-lock protection to safeguard production data.`,
      updatedContext,
    };
  }

  if (q.includes('cancel') && (q.includes('booking') || q.includes('hotel') || q.includes('ferry') || q.includes('ticket') || q.includes('seat') || q.includes('room'))) {
    return {
      replyText: `🔄 **How to Cancel a Booking:**\n\n1. Sign in and open your **Bookings** page from the top navigation dropdown ([/bookings](/bookings)).\n2. Locate your confirmed hotel or ferry reservation.\n3. Click the red **"Cancel Booking"** button and confirm.\n4. Your reservation switches immediately to cancelled status, and the unit is released back into the public inventory.`,
      updatedContext,
    };
  }

  if (q.includes('delete') && (q.includes('account') || q.includes('profile') || q.includes('data') || q.includes('privacy'))) {
    return {
      replyText: `🗑️ **How to Delete Your Account:**\n\n1. Open your **Profile** page ([/profile](/profile)).\n2. Scroll down to the **Danger Zone** section.\n3. Click **"Delete Account"** and confirm your password.\n\n📦 Your account is immediately invalidated across all devices and securely archived in a 30-day grace vault before permanent purge.`,
      updatedContext,
    };
  }

  if (q.includes('book') || q.includes('reserv') || q.includes('payment') || q.includes('pay') || q.includes('checkout')) {
    return { replyText: buildBookingResponse(), updatedContext };
  }

  const matchingPlace = livePlaces.find((p) => {
    const pName = (p.name || '').toLowerCase();
    const cleanPName = pName.replace(/\(.*?\)/g, '').trim();
    return q.includes(cleanPName) || cleanPName.split(' ').some((word) => word.length > 4 && q.includes(word));
  });

  if (matchingPlace) {
    updatedContext.lastPlace = matchingPlace.name;
    if (matchingPlace.location?.toLowerCase().includes('havelock')) updatedContext.lastIsland = 'havelock';
    else if (matchingPlace.location?.toLowerCase().includes('neil')) updatedContext.lastIsland = 'neil';
    else if (matchingPlace.location?.toLowerCase().includes('baratang')) updatedContext.lastIsland = 'baratang';
    updatedContext.lastTopic = 'place';

    return {
      replyText: `📍 **${matchingPlace.name} (${matchingPlace.category || 'Attraction'})**\n• **Location:** ${matchingPlace.location} (Rated ${matchingPlace.rating || 4.5}/5)\n• **Best Season:** ${matchingPlace.best_time || 'October to May'}\n\n${matchingPlace.description || 'A must-visit tropical attraction in the Andaman archipelago.'}\n\nExplore interactive map pins and photos on our [Tourist Places](/tourist-places) page.`,
      updatedContext,
    };
  }

  if (q.includes('best time') || q.includes('when to visit') || q.includes('season') || q.includes('weather') || q.includes('monsoon')) {
    return {
      replyText: `🌤️ **Best Time to Visit Andaman:**\n\n• **Peak Season (October to May):** Calm turquoise seas, clear blue skies, and optimal conditions for water sports, scuba diving, and ferry crossings.\n• **Monsoon Season (June to September):** Heavy tropical rains and rough seas. Ferry delays and water sports suspensions are common during this period.`,
      updatedContext,
    };
  }

  if (q.includes('permit') || q.includes('visa') || q.includes('entry') || q.includes('passport') || q.includes('rap')) {
    return {
      replyText: `🛂 **Permits & Entry Requirements:**\n\n• **Indian Citizens:** No special permit required for accessible islands (Port Blair, Havelock, Neil, Baratang).\n• **Foreign Nationals:** The Restricted Area Permit (RAP) requirement has been relaxed for major tourist islands. Passports are stamped upon arrival at Port Blair airport at zero cost.`,
      updatedContext,
    };
  }

  if (q.includes('scuba') || q.includes('diving') || q.includes('snorkeling') || q.includes('water sport')) {
    return {
      replyText: `🤿 **Scuba Diving & Water Sports:**\n\n• **Top Diving Sites:** Havelock Island (Nemo Reef, Dixon's Pinnacle) and Neil Island.\n• **Water Sports Hub:** Elephant Beach (Havelock) and North Bay Island offer jet skiing, sea walking, parasailing, and glass-bottom boat rides.\n• **Certification:** PADI/SSI certified dive centers operate across Havelock Island.`,
      updatedContext,
    };
  }

  if (q.includes('contact') || q.includes('support') || q.includes('email') || q.includes('help desk')) {
    return {
      replyText: `📞 **Customer Support:**\n\nYou can reach our assistance team directly:\n• **Email:** nicomantourism.myth520@silomails.com\n• **Support Form:** Submit a ticket on our [Contact Us](/contact) page.\n\nOur system supports two-way verified email ticketing via Resend and Svix webhooks.`,
      updatedContext,
    };
  }

  if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('greetings')) {
    return {
      replyText: `👋 **Welcome to Nicoman Tourism Assistant!**\n\nI can assist you with:\n• 🚗 **Directions:** 'How to reach Baratang', 'How to go to Havelock'\n• 🚢 **Ships & Ferries:** 'Ship from Chennai to Port Blair', 'Havelock to Neil ferry'\n• 🏨 **Hotels & Stays:** 'Budgeted hotel list', 'SeaShell Resort price'\n• 🏛️ **History:** 'History of Cellular Jail', 'Ross Island background'\n• 👑 **Demo Admin:** Admin credentials & platform features\n\nWhat would you like to explore today?`,
      updatedContext,
    };
  }

  if (intent === 'tourist places' || q.includes('place') || q.includes('visit') || q.includes('attraction') || q.includes('beach')) {
    return { replyText: buildPlacesResponse(livePlaces), updatedContext };
  }
  if (intent === 'hotels') {
    return { replyText: buildHotelsResponse(liveHotels), updatedContext };
  }
  if (intent === 'ferries') {
    return { replyText: buildPlacesResponse(livePlaces), updatedContext };
  }
  if (intent === 'booking help') {
    return { replyText: buildBookingResponse(), updatedContext };
  }

  return {
    replyText: `🌴 I am the **Nicoman Tourism Island Assistant**, specialized in the Andaman & Nicobar Islands!\n\nI can help you with:\n• 🚗 **Directions & Transit:** 'How to reach Baratang', 'Mainland to Port Blair'\n• 🚢 **Ship & Ferry Timetables:** 'Ship from Chennai to Port Blair timing and price'\n• 🏨 **Accommodations:** 'Budgeted hotel list', 'SeaShell Resort location and price'\n• 🏛️ **History & Heritage:** 'History of Cellular Jail', 'Ross Island history'\n• 🛎️ **Platform Features:** Demo Admin login, booking demo, and cancellations\n\nWhat island or travel detail would you like to know about?`,
    updatedContext,
  };
}
