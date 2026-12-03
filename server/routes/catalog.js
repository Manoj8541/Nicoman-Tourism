import express from 'express';
import { supabase } from '../lib/supabase.js';
import { writeLimiter } from '../middleware/rateLimiter.js';
import { rentalStationsStore } from '../data/rentalStations.js';

const router = express.Router();

// ── Static Mock Data (Fallback when DB empty or offline) ──────────────────────
export const touristPlaces = [
  {
    id: 1,
    name: "Radhanagar Beach",
    location: "Havelock Island",
    description: "Ranked as Asia's best beach, famous for turquoise waters and white sand",
    image: "https://thumbs.dreamstime.com/b/radhanagar-beach-one-most-famous-attractions-havelock-island-andaman-nicobar-islands-radhanagar-beach-253126594.jpg",
    category: "Beach",
    rating: 4.8,
    bestTime: "October to May"
  },
  {
    id: 2,
    name: "Cellular Jail",
    location: "Port Blair",
    description: "Historic colonial prison, symbol of India's freedom struggle",
    image: "https://images.unsplash.com/photo-1721231564051-3b44b8058a9e?q=80&w=1074&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    category: "Historical",
    rating: 4.7,
    bestTime: "Year Round"
  },
  {
    id: 3,
    name: "Neil Island",
    location: "Neil Island",
    description: "Peaceful island known for coral reefs and natural rock formations",
    image: "https://th.bing.com/th/id/R.07552f9c51f70af31487e175bb9c748b?rik=vVXUQWKcCxEV7Q&riu=http%3a%2f%2fwww.andamantourism.org%2fwp-content%2fuploads%2f2017%2f06%2fneils.jpg&ehk=pESrD8gGthu9ZWjDuijnutU8rLzFQGN6NOBPBShE4TM%3d&risl=&pid=ImgRaw&r=0",
    category: "Island",
    rating: 4.6,
    bestTime: "November to April"
  },
  {
    id: 4,
    name: "Ross Island",
    location: "Near Port Blair",
    description: "Former administrative headquarters with colonial ruins",
    image: "https://www.go2andaman.com/wp-content/uploads/2021/01/ross-island-go2andaman-port-blair1.jpeg",
    category: "Historical",
    rating: 4.5,
    bestTime: "October to May"
  },
  {
    id: 5,
    name: "Baratang Island",
    location: "Middle Andaman",
    description: "Famous for limestone caves and mud volcanoes",
    image: "https://tse3.mm.bing.net/th/id/OIP.l_vLrxJC-nsI45eAyOeiHAHaEK?rs=1&pid=ImgDetMain&o=7&rm=3",
    category: "Nature",
    rating: 4.4,
    bestTime: "November to March"
  },
  {
    id: 6,
    name: "Elephant Beach",
    location: "Havelock Island",
    description: "Perfect spot for snorkeling and water sports",
    image: "https://www.andamantourism.org/wp-content/uploads/2025/02/Elephant-beach-1-800x444.jpg",
    category: "Beach",
    rating: 4.7,
    bestTime: "October to May"
  }
];

export const hotels = [
  {
    id: 1,
    name: "SeaShell Resort",
    location: "Havelock Island",
    image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800",
    price: 5500,
    rating: 4.5,
    amenities: ["WiFi", "Pool", "Beach Access", "Restaurant"],
    category: "Luxury"
  },
  {
    id: 2,
    name: "Peerless Resort",
    location: "Port Blair",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
    price: 4200,
    rating: 4.3,
    amenities: ["WiFi", "Pool", "Gym", "Spa"],
    category: "Premium"
  },
  {
    id: 3,
    name: "Symphony Palms Beach Resort",
    location: "Havelock Island",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800",
    price: 6800,
    rating: 4.7,
    amenities: ["WiFi", "Beach Access", "Restaurant", "Water Sports"],
    category: "Luxury"
  },
  {
    id: 4,
    name: "Coral Reef Resort",
    location: "Neil Island",
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800",
    price: 3500,
    rating: 4.2,
    amenities: ["WiFi", "Restaurant", "Garden"],
    category: "Budget"
  },
  {
    id: 5,
    name: "TSG Aura",
    location: "Port Blair",
    image: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800",
    price: 3800,
    rating: 4.1,
    amenities: ["WiFi", "Restaurant", "Room Service"],
    category: "Budget"
  },
  {
    id: 6,
    name: "Taj Exotica Resort",
    location: "Havelock Island",
    image: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800",
    price: 15000,
    rating: 4.9,
    amenities: ["WiFi", "Pool", "Spa", "Beach Access", "Fine Dining", "Water Sports"],
    category: "Ultra Luxury"
  }
];

export const shipRoutes = [
  {
    id: 1,
    from: "Chennai Port",
    from_state: "Tamil Nadu",
    to: "Port Blair",
    distance: 647,
    unit: "nautical miles",
    travel_time: "12-14 hours",
    frequency: "3-4 times/month"
  },
  {
    id: 2,
    from: "Kolkata Port",
    from_state: "West Bengal",
    to: "Port Blair",
    distance: 756,
    unit: "nautical miles",
    travel_time: "24-26 hours",
    frequency: "2-3 times/month"
  },
  {
    id: 3,
    from: "Visakhapatnam Port",
    from_state: "Andhra Pradesh",
    to: "Port Blair",
    distance: 684,
    unit: "nautical miles",
    travel_time: "18-22 hours",
    frequency: "2 times/month"
  }
];

export const shipSchedule = [
  {
    id: 1,
    shipName: "MV Swaraj Dweep",
    from: "Port Blair",
    to: "Havelock Island",
    departure: "06:00 AM",
    arrival: "08:30 AM",
    status: "On Time",
    price: 1250,
    days: ["Mon", "Wed", "Fri", "Sun"]
  },
  {
    id: 2,
    shipName: "MV Makruzz",
    from: "Port Blair",
    to: "Havelock Island",
    departure: "08:15 AM",
    arrival: "10:30 AM",
    status: "On Time",
    price: 1550,
    days: ["Daily"]
  },
  {
    id: 3,
    shipName: "MV Coastal Cruise",
    from: "Havelock Island",
    to: "Neil Island",
    departure: "11:00 AM",
    arrival: "12:00 PM",
    status: "On Time",
    price: 950,
    days: ["Tue", "Thu", "Sat"]
  },
  {
    id: 4,
    shipName: "MV Green Ocean",
    from: "Port Blair",
    to: "Neil Island",
    departure: "06:30 AM",
    arrival: "09:00 AM",
    status: "Delayed 30 min",
    price: 1100,
    days: ["Mon", "Wed", "Fri"]
  },
  {
    id: 5,
    shipName: "MV Nautika",
    from: "Havelock Island",
    to: "Port Blair",
    departure: "04:00 PM",
    arrival: "06:30 PM",
    status: "On Time",
    price: 1650,
    days: ["Daily"]
  }
];

// ── Public Catalog Routes (Always live, never cached) ─────────────────────────
router.get('/tourist-places', async (req, res) => {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('tourist_places').select('*');
      if (!error && data && data.length > 0) return res.json(data);
    } catch (e) { console.error('[server] Supabase fetch tourist_places error:', e.message); }
  }
  res.json(touristPlaces);
});

router.get('/hotels', async (req, res) => {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('hotels').select('*');
      if (!error && data && data.length > 0) return res.json(data);
    } catch (e) { console.error('[server] Supabase fetch hotels error:', e.message); }
  }
  res.json(hotels);
});

router.get('/ship-routes', async (req, res) => {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('ship_routes').select('*').order('distance', { ascending: true });
      if (!error && data && data.length > 0) return res.json(data);
    } catch (e) { console.error('[server] Supabase fetch ship_routes error:', e.message); }
  }
  res.json(shipRoutes);
});

router.get('/ship-schedule', async (req, res) => {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('ship_schedule').select('*');
      if (!error && data && data.length > 0) return res.json(data);
    } catch (e) { console.error('[server] Supabase fetch ship_schedule error:', e.message); }
  }
  res.json(shipSchedule);
});

// ── Verified Explore Island on Wheels Catalog ───────────────────────
export const islandRentals = [
  {
    id: 1,
    name: "Honda Activa 6G (110cc)",
    type: "scooter",
    category: "Scooter",
    island: "Havelock Island",
    pickup_hub: "Swaraj Dweep Jetty Hub (200m from Ferry Exit)",
    daily_rate: 450,
    security_deposit: 1000,
    transmission: "Automatic",
    fuel_type: "Petrol",
    mileage: "45 kmpl",
    seats: 2,
    image_url: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=800&auto=format&fit=crop",
    features: ["2 Complimentary Helmets", "Unlimited Island Kilometers", "Underseat Phone Charging", "Lock Included"],
    status: "available",
    popular: true,
  },
  {
    id: 2,
    name: "TVS Jupiter 125cc",
    type: "scooter",
    category: "Scooter",
    island: "Neil Island",
    pickup_hub: "Neil Jetty Terminal (Bharatpur Road)",
    daily_rate: 500,
    security_deposit: 1000,
    transmission: "Automatic",
    fuel_type: "Petrol",
    mileage: "48 kmpl",
    seats: 2,
    image_url: "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?q=80&w=800&auto=format&fit=crop",
    features: ["2 Helmets Included", "External Fuel Fill", "Front Utility Box", "Mobile Mount"],
    status: "available",
    popular: false,
  },
  {
    id: 3,
    name: "Royal Enfield Hunter 350",
    type: "bike",
    category: "Cruiser",
    island: "Havelock Island",
    pickup_hub: "Radhanagar Beach Road Hub",
    daily_rate: 900,
    security_deposit: 2000,
    transmission: "Manual (5-Speed)",
    fuel_type: "Petrol",
    mileage: "36 kmpl",
    seats: 2,
    image_url: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=800&auto=format&fit=crop",
    features: ["Dual-Channel ABS", "USB Port", "2 Premium Helmets", "Full Tank Delivery Option"],
    status: "available",
    popular: true,
  },
  {
    id: 4,
    name: "Royal Enfield Classic 350 Reborn",
    type: "bike",
    category: "Cruiser",
    island: "Port Blair",
    pickup_hub: "Veer Savarkar Airport Hub (Arrival Gate)",
    daily_rate: 1100,
    security_deposit: 2500,
    transmission: "Manual (5-Speed)",
    fuel_type: "Petrol",
    mileage: "35 kmpl",
    seats: 2,
    image_url: "https://images.unsplash.com/photo-1609630875171-b1321377ee65?q=80&w=800&auto=format&fit=crop",
    features: ["Retro Exhaust Sound", "Wide Touring Seats", "2 Full-Face Helmets", "Luggage Carrier"],
    status: "available",
    popular: false,
  },
  {
    id: 5,
    name: "Mahindra Thar 4x4 Convertible",
    type: "car",
    category: "4x4 SUV",
    island: "Havelock Island",
    pickup_hub: "Swaraj Dweep Main Jetty Hub",
    daily_rate: 3200,
    security_deposit: 5000,
    transmission: "Manual 4WD",
    fuel_type: "Diesel",
    mileage: "14 kmpl",
    seats: 4,
    image_url: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=800&auto=format&fit=crop",
    features: ["Convertible Soft Top", "4x4 Low Range Gearbox", "Bluetooth Touchscreen", "Air Conditioning"],
    status: "available",
    popular: true,
  },
  {
    id: 6,
    name: "Maruti Suzuki Swift (Automatic)",
    type: "car",
    category: "Hatchback",
    island: "Port Blair",
    pickup_hub: "Haddo Wharf Ferry Terminal Hub",
    daily_rate: 2000,
    security_deposit: 3000,
    transmission: "Automatic (AMT)",
    fuel_type: "Petrol",
    mileage: "22 kmpl",
    seats: 5,
    image_url: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=800&auto=format&fit=crop",
    features: ["Chilled AC", "Reverse Parking Camera", "Android Auto & Apple CarPlay", "Compact City Cruiser"],
    status: "available",
    popular: false,
  },
  {
    id: 7,
    name: "Maruti Suzuki Ertiga (7-Seater)",
    type: "car",
    category: "Family MPV",
    island: "Port Blair",
    pickup_hub: "Veer Savarkar Airport Hub (Arrival Gate)",
    daily_rate: 2800,
    security_deposit: 4000,
    transmission: "Manual (5-Speed)",
    fuel_type: "Petrol / Hybrid",
    mileage: "18 kmpl",
    seats: 7,
    image_url: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=800&auto=format&fit=crop",
    features: ["7 Comfortable Seats", "Rear AC Vents", "Large Luggage Capacity", "Great for Family Tours"],
    status: "available",
    popular: false,
  },
];

router.get('/rentals', async (req, res) => {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('rentals').select('*').order('id', { ascending: true });
      if (!error && data && data.length > 0) return res.json(data);
    } catch (e) {
      console.warn('[server] Supabase fetch rentals error:', e.message);
    }
  }
  res.json(islandRentals);
});

// ── Rental Stations: Island Rental Hubs & Fleet Inventory ───────────────────
router.get('/rental-stations', async (req, res) => {
  const { island } = req.query;
  let stations = rentalStationsStore;
  if (supabase) {
    try {
      const { data, error } = await supabase.from('rental_stations').select('*');
      if (!error && data && data.length > 0) stations = data;
    } catch (e) {
      // safe in-memory fallback
    }
  }
  if (island && island !== 'all') {
    stations = stations.filter(s => s.island.toLowerCase() === island.toLowerCase());
  }
  res.json(stations);
});

// ── Vlogs: Curated YouTube travel vlogs & video guides (dynamic from Supabase or fallback) ──
export const islandVlogs = [
  {
    id: 1,
    youtube_id: "nfO_jn7bCFs",
    title: "Port Blair Complete City Guide: Cellular Jail, Chidiya Tapu & Ross Island",
    channel: "visa2explore",
    channel_avatar: "",
    subscribers: "1.7M subscribers",
    category: "Culture & Heritage",
    island: "Port Blair",
    duration: "28:15",
    views: "1.4M views",
    uploaded: "2 months ago",
    likes: 65000,
    tags: ["cellular jail", "port blair", "ross island", "chidiya tapu", "history", "guide"],
    description: "Harish Bali from visa2explore takes you through Port Blair's iconic historical landmarks: the Cellular Jail freedom struggle memorial, Ross Island ruins, and sunset at Chidiya Tapu."
  },
  {
    id: 2,
    youtube_id: "ZqkGQaKn5fc",
    title: "Havelock Island Tour Guide: Radhanagar Beach, Kalapathar & Scuba Diving",
    channel: "Yatra Vats",
    channel_avatar: "",
    subscribers: "450K subscribers",
    category: "Places & Beaches",
    island: "Havelock Island",
    duration: "15:20",
    views: "890K views",
    uploaded: "3 months ago",
    likes: 36000,
    tags: ["havelock", "radhanagar beach", "kalapathar", "scuba", "beach", "sunset"],
    description: "Full walkthrough of Havelock Island (Swaraj Dweep). Visiting world-famous Radhanagar Beach, witnessing sunset, scooter rental tips, and Kalapathar sunrise."
  },
  {
    id: 3,
    youtube_id: "HY1ECCYefWc",
    title: "I Love My India: Reaching Havelock Island, Best Cafes & Food | Curly Tales",
    channel: "Curly Tales",
    channel_avatar: "",
    subscribers: "3.2M subscribers",
    category: "Food & Cafes",
    island: "Havelock Island",
    duration: "11:50",
    views: "610K views",
    uploaded: "4 weeks ago",
    likes: 29000,
    tags: ["food", "cafes", "seafood", "fish curry", "havelock", "curly tales"],
    description: "Join Curly Tales exploring Havelock Island in Andaman! Trying local fresh coastal fish curries, coconut water, seafood delicacies, and beachfront bamboo cafes."
  },
  {
    id: 4,
    youtube_id: "i8nrp3UsraI",
    title: "A Day in Havelock Island: Water Sports, Elephant Beach & Island Life",
    channel: "visa2explore",
    channel_avatar: "",
    subscribers: "1.7M subscribers",
    category: "Places & Beaches",
    island: "Havelock Island",
    duration: "22:40",
    views: "920K views",
    uploaded: "3 months ago",
    likes: 44000,
    tags: ["elephant beach", "water sports", "snorkeling", "sea walk", "havelock"],
    description: "Experience the turquoise waters of Havelock Island. Speed boat ride to Elephant Beach, live coral reef snorkeling, underwater sea walk, and local island food."
  },
  {
    id: 5,
    youtube_id: "Xh0Y9ZfX_sY",
    title: "Deep Sea Scuba Diving & Seasons Guide: Andaman Islands Travel",
    channel: "Tanya Khanijow",
    channel_avatar: "",
    subscribers: "1.4M subscribers",
    category: "Seasons & Weather",
    island: "All Islands",
    duration: "16:40",
    views: "1.2M views",
    uploaded: "1 month ago",
    likes: 58000,
    tags: ["scuba diving", "seasons", "weather", "best time", "tanya khanijow", "corals"],
    description: "Tanya Khanijow shares her deep sea scuba diving certification journey in Andaman, optimal weather seasons (October to May), underwater currents, and marine life safety."
  },
  {
    id: 6,
    youtube_id: "KeXRXndXyWo",
    title: "Explore Andamans: Havelock, Oh Havelock | Budget & Scooter Guide",
    channel: "Soul and Fuel",
    channel_avatar: "",
    subscribers: "190K subscribers",
    category: "Travel Guides",
    island: "Havelock Island",
    duration: "14:10",
    views: "330K views",
    uploaded: "3 weeks ago",
    likes: 21000,
    tags: ["budget", "scooter rental", "bike", "hacks", "havelock", "backpacking"],
    description: "Honest travel tips for Havelock Island: renting scooters at the jetty, budgeting for beachside bamboo huts, avoiding tourist traps, and best swimming spots."
  },
  {
    id: 7,
    youtube_id: "JfLYV3NDTiQ",
    title: "Andaman : The perfect beach destination | Andaman Tourism |",
    channel: "Soul and Fuel",
    channel_avatar: "",
    subscribers: "190K subscribers",
    category: "Places & Beaches",
    island: "Neil Island",
    duration: "03:46",
    views: "5.1K views",
    uploaded: "3 years ago",
    likes: 95,
    tags: ["neil island", "andaman", "beach", "soul and fuel", "tour"],
    description: "Soul and Fuel explores the perfect beach destination in Andaman Islands. Pristine white sands, calm turquoise waters, and coastal island life."
  },
  {
    id: 8,
    youtube_id: "-D7GJkotgD4",
    title: "Andaman 7 Days Complete Tour Plan: Port Blair to Havelock Ferry Guide",
    channel: "Jinal Inamdar",
    channel_avatar: "",
    subscribers: "340K subscribers",
    category: "Tours & Packages",
    island: "All Islands",
    duration: "18:42",
    views: "510K views",
    uploaded: "1 month ago",
    likes: 32000,
    tags: ["itinerary", "tour plan", "makruzz", "ferry booking", "7 days", "guide"],
    description: "Comprehensive 7-day travel guide covering flights to Port Blair, booking Makruzz catamaran tickets, packing essentials, and planning an island hopping itinerary."
  }
];

// Helper: Parse ISO 8601 duration (PT14M25S -> 14:25)
const parseIsoDuration = (iso = '') => {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return '10:00';
  const hours = match[1] ? match[1] + ':' : '';
  const minutes = match[2] ? (hours && match[2].length === 1 ? '0' + match[2] : match[2]) : '0';
  const seconds = match[3] ? (match[3].length === 1 ? '0' + match[3] : match[3]) : '00';
  return `${hours}${minutes}:${seconds}`;
};

// Helper: Decode raw HTML entities from YouTube API (&amp;, &#39;, &quot;)
function decodeHtml(html = '') {
  return html
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

// Helper: Automatically classify island location from video metadata
function detectIsland(title = '', desc = '', query = '') {
  const t = `${title} ${desc} ${query}`.toLowerCase();
  if (t.includes('neil') || t.includes('shaheed dweep')) return 'Neil Island';
  if (t.includes('havelock') || t.includes('swaraj dweep') || t.includes('radhanagar') || t.includes('elephant beach')) return 'Havelock Island';
  if (t.includes('port blair') || t.includes('cellular jail') || t.includes('ross island') || t.includes('chidiya tapu')) return 'Port Blair';
  return 'All Islands';
}

// Helper: Automatically categorize video into appropriate YouTube category
function detectCategory(title = '', desc = '') {
  const t = `${title} ${desc}`.toLowerCase();
  if (t.includes('food') || t.includes('cafe') || t.includes('seafood') || t.includes('restaurant') || t.includes('fish') || t.includes('dish')) return 'Food & Cafes';
  if (t.includes('season') || t.includes('weather') || t.includes('best time') || t.includes('monsoon') || t.includes('month')) return 'Seasons & Weather';
  if (t.includes('history') || t.includes('jail') || t.includes('cellular') || t.includes('heritage') || t.includes('culture') || t.includes('memorial')) return 'Culture & Heritage';
  if (t.includes('guide') || t.includes('plan') || t.includes('budget') || t.includes('tips') || t.includes('itinerary') || t.includes('how to') || t.includes('cost')) return 'Travel Guides';
  if (t.includes('beach') || t.includes('scuba') || t.includes('dive') || t.includes('diving') || t.includes('snorkel') || t.includes('water sports')) return 'Places & Beaches';
  return 'Tours & Packages';
}

// ── Strict Tourism Relevance Keywords & Mainland Guardrail ──────────────────
const OFF_TOPIC_BLACKLIST = [
  // Indian mainland tourist spots, temples & states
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
  // International destinations
  'bali', 'maldives', 'thailand', 'phuket', 'pattaya', 'bangkok', 'dubai', 'uae',
  'vietnam', 'singapore', 'malaysia', 'sri lanka', 'colombo', 'europe', 'switzerland',
  'paris', 'france', 'italy', 'rome', 'london', 'uk', 'usa', 'america', 'new york',
  'japan', 'tokyo', 'turkey', 'egypt', 'mauritius', 'seychelles',
  // Non-travel topics & tech/gaming spam
  'crypto', 'bitcoin', 'ethereum', 'python', 'javascript', 'react', 'coding', 'programming',
  'gaming', 'gameplay', 'pubg', 'free fire', 'gta', 'roblox', 'minecraft', 'song',
  'movie', 'cinema', 'trailer', 'cricket', 'ipl', 'football', 'comedy', 'prank',
  'meme', 'tutorial', 'unboxing', 'review phone', 'iphone', 'laptop'
];

const ANDAMAN_CORE_IDENTIFIERS = [
  'andaman', 'nicobar', 'port blair', 'havelock', 'swaraj dweep',
  'neil island', 'shaheed dweep', 'radhanagar', 'cellular jail',
  'ross island', 'baratang', 'chidiya tapu', 'elephant beach',
  'kalapathar', 'jolly buoy', 'north bay', 'viper island',
  'diglipur', 'barren island', 'wandoor', 'cinque island', 'kala pani',
  'makruzz', 'green ocean', 'nautika', 'bharatpur', 'laxmanpur',
  'mount harriet', 'mount manipur', 'corbyn', 'carbyn'
];

const CATEGORY_SEARCH_QUERIES = {
  'Places & Beaches': 'andaman islands best beaches radhanagar elephant beach places to visit',
  'Food & Cafes': 'andaman islands havelock food tour seafood cafe street food restaurants',
  'Culture & Heritage': 'andaman cellular jail ross island kala pani history heritage',
  'Travel Guides': 'andaman islands complete budget travel guide tips ferry scooter',
  'Seasons & Weather': 'andaman islands best time to visit season weather monsoon',
  'Tours & Packages': 'andaman islands 7 days 5 days tour plan package itinerary'
};

function isOffTopicQuery(q = '') {
  const query = q.toLowerCase();
  return OFF_TOPIC_BLACKLIST.some((kw) => query.includes(kw));
}

function isVideoAboutAndaman(title = '', desc = '') {
  const t = title.toLowerCase();
  const d = desc.toLowerCase();

  // Reject if the video TITLE explicitly focuses on a mainland location (avoids hashtag spam like Hampi #andaman)
  const hasMainlandInTitle = OFF_TOPIC_BLACKLIST.some((kw) => t.includes(kw));
  if (hasMainlandInTitle) return false;

  // Must contain an authentic Andaman keyword in title or description
  return ANDAMAN_CORE_IDENTIFIERS.some((kw) => t.includes(kw) || d.includes(kw));
}

// ── In-Memory YouTube API Cache (Prevents Quota Exhaustion & Accelerates Response Times) ──
const YOUTUBE_CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours TTL
const youtubeSearchCache = new Map();
const CHANNEL_AVATAR_CACHE = new Map();

// ── Vlogs: Live Dynamic YouTube API Search with Genuine Avatars & Strict Tourism Guardrail ──
router.get('/vlogs', async (req, res) => {
  const query = (req.query.q || '').trim();
  const category = (req.query.category || '').trim();
  const cacheKey = `${query}_${category}`.toLowerCase() || '__default_andaman_vlogs__';
  const apiKey = process.env.YOUTUBE_API_KEY;

  // 1. Guardrail: Block explicit mainland or non-travel queries immediately
  if (query && isOffTopicQuery(query)) {
    return res.json([]);
  }

  // 2. Check in-memory cache first (Zero quota cost for repeated requests & refreshes)
  const cached = youtubeSearchCache.get(cacheKey);
  if (cached && (Date.now() - cached.timestamp < YOUTUBE_CACHE_TTL_MS)) {
    return res.json(cached.data);
  }

  // 3. Live Google YouTube Data API v3 Search (Strictly Scoped to Andaman Tourism)
  if (apiKey) {
    try {
      let searchQueryString;
      if (query) {
        searchQueryString = `${query} andaman islands`;
      } else if (category && CATEGORY_SEARCH_QUERIES[category]) {
        searchQueryString = CATEGORY_SEARCH_QUERIES[category];
      } else {
        searchQueryString = 'andaman islands complete travel guide and travel vlog';
      }

      const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(searchQueryString)}&type=video&maxResults=16&key=${apiKey}`;
      const searchRes = await fetch(searchUrl);
      const searchData = await searchRes.json();

      if (searchData.items && searchData.items.length > 0) {
        const videoIds = searchData.items.map((i) => i.id?.videoId).filter(Boolean).join(',');

        // Fetch real channel IDs to get genuine YouTube channel avatars (NO stock models)
        const channelIds = [...new Set(searchData.items.map((i) => i.snippet?.channelId).filter(Boolean))].join(',');

        let channelAvatars = {};
        let channelSubscribers = {};
        if (channelIds) {
          try {
            const chRes = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${channelIds}&key=${apiKey}`);
            const chData = await chRes.json();
            (chData.items || []).forEach((ch) => {
              const avatar = ch.snippet?.thumbnails?.medium?.url || ch.snippet?.thumbnails?.default?.url || '';
              channelAvatars[ch.id] = avatar;
              if (avatar) CHANNEL_AVATAR_CACHE.set(ch.id, avatar);
              const rawSubs = parseInt(ch.statistics?.subscriberCount || '0', 10);
              channelSubscribers[ch.id] = rawSubs >= 1000000
                ? (rawSubs / 1000000).toFixed(1).replace(/\.0$/, '') + 'M subscribers'
                : rawSubs >= 1000
                  ? (rawSubs / 1000).toFixed(0) + 'K subscribers'
                  : rawSubs > 0
                    ? rawSubs.toLocaleString() + ' subscribers'
                    : 'Verified Creator';
            });
          } catch (e) {
            console.warn('[server] Channel avatars fetch notice:', e.message);
          }
        }

        // Fetch video details (durations, statistics, descriptions)
        const detailUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${videoIds}&key=${apiKey}`;
        const detailRes = await fetch(detailUrl);
        const detailData = await detailRes.json();

        const liveVideos = (detailData.items || []).map((item, idx) => {
          const rawViews = parseInt(item.statistics?.viewCount || '0', 10);
          const views =
            rawViews >= 1000000
              ? (rawViews / 1000000).toFixed(1) + 'M'
              : rawViews >= 1000
                ? (rawViews / 1000).toFixed(0) + 'K'
                : rawViews.toString();

          const channelId = item.snippet?.channelId;
          const realAvatar = channelAvatars[channelId] || CHANNEL_AVATAR_CACHE.get(channelId) || '';
          const realSubs = channelSubscribers[channelId] || 'Verified Creator';
          const realLikes = parseInt(item.statistics?.likeCount || '0', 10);
          const rawTitle = item.snippet?.title || '';
          const rawDesc = item.snippet?.description || '';

          return {
            id: item.id || `yt-${idx}`,
            youtube_id: item.id,
            title: decodeHtml(rawTitle),
            channel: decodeHtml(item.snippet?.channelTitle || 'Travel Creator'),
            channel_avatar: realAvatar,
            subscribers: realSubs,
            category: detectCategory(rawTitle, rawDesc),
            island: detectIsland(rawTitle, rawDesc, query),
            duration: parseIsoDuration(item.contentDetails?.duration),
            views: `${views} views`,
            uploaded: item.snippet?.publishedAt ? new Date(item.snippet.publishedAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : 'Recently',
            likes: realLikes,
            description: decodeHtml(rawDesc || 'Authentic Andaman travel video from YouTube.')
          };
        });

        // ── Strict Andaman Verification: Filter out non-Andaman videos ──
        const tourismFiltered = liveVideos.filter((v) =>
          isVideoAboutAndaman(v.title, v.description)
        );

        if (tourismFiltered.length === 0) {
          youtubeSearchCache.set(cacheKey, { data: [], timestamp: Date.now() });
          return res.json([]);
        }

        // Store in backend cache for 2 hours (0 quota for future requests)
        youtubeSearchCache.set(cacheKey, { data: tourismFiltered, timestamp: Date.now() });
        return res.json(tourismFiltered);
      }
    } catch (err) {
      console.error('[server] YouTube Data API search error:', err.message);
    }
  }

  // 4. Curated Directory Search (with Tourism Restriction)
  if (query) {
    const q = query.toLowerCase();
    if (isOffTopicQuery(q)) return res.json([]);

    const matches = islandVlogs.filter((vlog) => {
      const inTitle = (vlog.title || '').toLowerCase().includes(q);
      const inChannel = (vlog.channel || '').toLowerCase().includes(q);
      const inIsland = (vlog.island || '').toLowerCase().includes(q);
      const inCategory = (vlog.category || '').toLowerCase().includes(q);
      const inDesc = (vlog.description || '').toLowerCase().includes(q);
      const inTags = (vlog.tags || []).some((t) => t.toLowerCase().includes(q));
      return inTitle || inChannel || inIsland || inCategory || inDesc || inTags;
    });

    return res.json(matches);
  }

  // 3. Database fallback from Supabase if configured
  if (supabase && !query) {
    try {
      const { data, error } = await supabase.from('vlogs').select('*').order('id', { ascending: true });
      if (!error && data && data.length > 0) return res.json(data);
    } catch (e) {
      console.error('[server] Supabase fetch vlogs error:', e.message);
    }
  }

  // 4. Default verified catalog
  res.json(islandVlogs);
});

// ── Avatar Proxy: Streams YouTube channel avatars securely avoiding third-party CDN / referrer blocking ──
router.get('/avatar-proxy', async (req, res) => {
  const { url } = req.query;
  if (!url || typeof url !== 'string' || !url.startsWith('https://')) {
    return res.status(400).send('Invalid avatar URL');
  }
  try {
    const upstream = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
      }
    });
    if (!upstream.ok) return res.status(upstream.status).send('Failed to fetch avatar');
    const contentType = upstream.headers.get('content-type') || 'image/jpeg';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
    const arrayBuf = await upstream.arrayBuffer();
    return res.send(Buffer.from(arrayBuf));
  } catch (err) {
    return res.status(502).send('Avatar proxy error');
  }
});

// ── Feedback: Public GET (fetch live approved feedback from Supabase) ────────
router.get('/feedback', async (req, res) => {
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

  // Fallback initial reviews if DB is not configured or error
  res.json([
    { id: 'fb-1', name: 'Priya Sharma', rating: 5, message: 'Absolutely stunning! Best vacation ever!', avatar_url: 'https://randomuser.me/api/portraits/women/44.jpg', created_at: new Date().toISOString() },
    { id: 'fb-2', name: 'Rahul Verma', rating: 5, message: 'Booking was smooth, hotels were amazing!', avatar_url: 'https://randomuser.me/api/portraits/men/32.jpg', created_at: new Date().toISOString() },
    { id: 'fb-3', name: 'Anjali Patel', rating: 4, message: 'Beautiful islands with rich history!', avatar_url: 'https://randomuser.me/api/portraits/women/68.jpg', created_at: new Date().toISOString() },
  ]);
});

// ── Feedback: Public POST (saves feedback with avatar_url, user_id, sentiment) ──
router.post('/feedback', writeLimiter, async (req, res) => {
  const { name, email, rating, message, sentiment, avatar_url, user_id } = req.body;
  let authUserId = user_id || null;

  // Extract verified user ID from Bearer token if present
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
      const safeSentiment = allowedSentiments.includes(sentiment) ? sentiment : null;
      const { data, error } = await supabase.from('feedback').insert([{
        user_id: authUserId,
        name,
        email,
        rating: parseInt(rating) || 0,
        message,
        sentiment: safeSentiment,
        avatar_url: avatar_url || null,
      }]).select().single();

      if (!error && data) {
        return res.json({ success: true, message: 'Thank you for your feedback!', data });
      }
    } catch (e) {
      console.error('[feedback]', e.message);
    }
  }
  res.json({ success: true, message: 'Thank you for your feedback!' });
});

// ── Feedback: DELETE (allows a user to delete their own feedback) ─────────────
router.delete('/feedback', async (req, res) => {
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'Missing feedback ID' });

  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Sign in required to delete feedback' });
  }

  if (!supabase) {
    return res.status(503).json({ error: 'Database not configured' });
  }

  try {
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }

    // Check if user is admin/superadmin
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

    // Standard user: can ONLY delete feedback they authored (match user_id or email)
    const { data: item, error: fetchErr } = await supabase
      .from('feedback')
      .select('id, user_id, email')
      .eq('id', id)
      .single();

    if (fetchErr || !item) {
      return res.status(404).json({ error: 'Feedback not found' });
    }

    const isAuthor = (item.user_id && item.user_id === user.id) ||
      (item.email && item.email.toLowerCase() === user.email?.toLowerCase());

    if (!isAuthor) {
      return res.status(403).json({ error: 'You can only delete your own feedback' });
    }

    const { error: delErr } = await supabase.from('feedback').delete().eq('id', id);
    if (delErr) return res.status(500).json({ error: delErr.message });

    return res.json({ success: true, message: 'Your feedback was deleted' });
  } catch (err) {
    console.error('[delete feedback]', err.message);
    res.status(500).json({ error: 'Failed to delete feedback' });
  }
});

// ── Contact (public POST — persisted to Supabase with user_id) ───────────────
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

      const insertData = {
        name,
        email,
        subject,
        message,
        status: 'open',
        user_id: resolvedUserId,
      };

      let { error } = await supabase.from('customer_queries').insert([insertData]);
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
