export const BOOKING_URL =
  import.meta.env.VITE_BOOKING_DEMO_URL || 'http://localhost:5174';

export const OFFENSIVE_TERMS = [
  'fuck', 'shit', 'bitch', 'asshole', 'bastard', 'dick', 'pussy', 'nude', 'porn', 'sex',
  'xxx', 'slut', 'whore', 'cunt', 'kill yourself', 'idiot', 'stupid bot', 'dumb bot',
];

export const TRANSIT_GUIDES = {
  baratang: `🚗 **How to Reach Baratang Island (from Port Blair):**\n\n1. **Distance & Route:** Situated ~100 km north of Port Blair. Transit travels via the Andaman Trunk Road (ATR / NH-4) passing through the protected Jarawa Tribal Reserve.\n2. **Security Convoys:** Private tourist cabs and state transport buses depart strictly in scheduled police-escorted convoys from **Jirkatang Checkpost** at **06:00 AM, 09:00 AM, 12:00 PM, and 02:30 PM** (~3 hours drive).\n3. **Vehicle Ferry Crossing:** At Middle Strait, board the 15-minute vehicle ferry crossing the creek to Baratang Jetty.\n4. **Limestone Caves & Mud Volcano:** From Baratang Jetty, authorized fiber speed boats navigate through mangrove creeks to the **Limestone Caves** (permit fee ~₹800/boat) and local jeeps go to the active **Mud Volcano** (~₹50).\n\n💡 *Pro-Tip: Join the early 06:00 AM convoy to explore the caves comfortably before midday heat!*`,

  havelock: `🚢 **How to Reach Havelock Island (Swaraj Dweep):**\n\n1. **High-Speed Catamarans (Recommended):** Private luxury catamarans (**Makruzz**, **Nautika**, **Green Ocean**, **ITT Majestic**) depart daily from Phoenix Bay Jetty or Haddo Wharf in Port Blair.\n2. **Travel Duration:** ~90 to 120 minutes across the open sea (54 nautical miles).\n3. **Timetables & Fares:** Morning departures operate from 06:00 AM, 08:00 AM, 08:15 AM, and afternoon trips at 01:30 PM & 02:00 PM. Fares start from ₹1,250 to ₹2,200 depending on seat tier (Premium / Deluxe / Royal).\n4. **Government DSS Ferries:** Slower government ferries run at ₹650–₹850 (~2.5 hours).\n\nCheck live schedules on our [Ferries](/ferries) or [Ship Schedule](/ship-schedule) page.`,

  neil: `🚢 **How to Reach Neil Island (Shaheed Dweep):**\n\n1. **From Port Blair:** Direct passenger catamarans take ~75 to 90 minutes from Phoenix Bay Jetty (departures at 06:30 AM & 11:30 AM, ₹1,100–₹1,550).\n2. **From Havelock Island:** Frequent inter-island catamarans connect Havelock to Neil in just ~45 to 60 minutes (daily sailings at 10:30 AM & 02:30 PM, ₹950–₹1,450).\n3. **Local Transit:** Upon arrival at Neil Jetty, rental scooters (₹500/day) or auto-rickshaws easily connect to **Bharatpur Beach** (water sports), **Natural Coral Bridge**, and **Laxmanpur Beach** (spectacular sunsets).`,

  cellular: `🏛️ **How to Reach Cellular Jail (National Memorial):**\n\n• **Location:** Atlanta Point, central Port Blair (~4 km from Veer Savarkar International Airport and 2 km from Aberdeen Bazaar).\n• **Transit:** 10 to 15 minutes by auto-rickshaw (₹100–₹150) or taxi.\n• **Visiting Hours:** Tuesday to Sunday: 09:00 AM – 12:30 PM & 01:30 PM – 04:45 PM (Closed Mondays).\n• **Sound & Light Show:** Evening spectacles run daily at 05:30 PM, 06:45 PM, and 08:00 PM (Tickets ₹150–₹300).`,

  elephant: `🤿 **How to Reach Elephant Beach (Havelock Island):**\n\nFamous for living coral reefs, sea walking, snorkeling, and parasailing:\n1. **By Speed Boat:** 30-minute boat ride from Havelock (Haddo) Jetty (~₹1,000 round-trip including basic snorkeling session).\n2. **By Rainforest Trek:** A scenic 2 km tropical jungle trail starting near Radhanagar road (~35 minutes walk, free entry, ideal for nature lovers).\n\n🕒 *Visiting Hours: 08:00 AM to 03:30 PM.*`,

  radhanagar: `🌅 **How to Reach Radhanagar Beach (Beach No. 7):**\n\n• **Location:** West coast of Havelock Island (~11 km from Havelock Jetty).\n• **Transit:** 20 to 25 minutes by rented two-wheeler (₹500/day), shared auto-rickshaw, or cab.\n• **Accolades:** Crowned Asia's best beach by Time Magazine with pristine powdery white sands and turquoise waters. Open 06:00 AM – 05:30 PM (swimming stops at sunset).`,

  ross: `🏝️ **How to Reach Ross Island (Netaji Subhash Chandra Bose Dweep):**\n\n• **Transit:** A quick 15-minute speed boat ride from Rajiv Gandhi Water Sports Complex (Aberdeen Jetty) in Port Blair.\n• **Timings:** Boats operate from 08:30 AM to 03:00 PM (Closed Wednesdays).\n• **Cost:** ~₹400–₹500 round-trip boat + ₹50 entry fee.\n• **Highlights:** Roam among friendly wild spotted deer and atmospheric British colonial ruins embraced by ancient banyan roots.`,

  diglipur: `🏞️ **How to Reach Diglipur & Ross-Smith Islands (North Andaman):**\n\n• **By Sea (Overnight):** DSS passenger ships sail 3 times weekly from Port Blair to Aerial Bay Jetty in Diglipur (~8–10 hours, fares ₹650–₹1,200).\n• **By Road (ATR):** Scenic bus or private cab journey along the Andaman Trunk Road (~300 km / 10–12 hours crossing Baratang and Rangat).\n• **Highlights:** The iconic Ross & Smith twin islands connected by a natural white sandbar, Saddle Peak (highest mountain in Andaman, 732m), and Kalipur turtle nesting beach.`,

  mainland: `✈️ **How to Reach Andaman from Mainland India (Chennai / Kolkata / Delhi):**\n\n• **By Air (Fastest & Recommended):** Daily non-stop direct flights operate to **Veer Savarkar International Airport (IXZ)** in Port Blair:\n  - From **Chennai (MAA):** ~2 hours flight (IndiGo, Air India)\n  - From **Kolkata (CCU):** ~2 hours 15 minutes (IndiGo, SpiceJet)\n  - From **Delhi (DEL), Bengaluru (BLR), Hyderabad (HYD):** Direct seasonal or 1-stop flights\n\n• **By Sea (Regular Passenger Ships):** Government passenger vessels operated by DSS sail 3–4 times monthly from Chennai, Kolkata, and Visakhapatnam to Port Blair (~50 to 65 hours, 2.5–3 days).\n\n💡 *Tip: For holidays under 7 days, air travel is strongly advised to maximize island vacation time.*`,
};

export const HISTORY_GUIDES = {
  cellular: `🏛️ **History of Cellular Jail (Kala Pani National Memorial):**\n\n• **Construction & Architecture:** Built by the British between 1896 and 1906 using bricks transported from Burma. The fortress featured seven 3-story wings radiating out from a central watchtower (Jeremy Bentham's Panopticon concept), housing 698 solitary confinement cells (13.5 × 7 ft) designed so freedom fighters could never communicate.\n• **National Freedom Fighters:** Imprisoned prominent revolutionaries including **Veer Vinayak Damodar Savarkar**, his brother Babarao Savarkar, Batukeshwar Dutt (Bhagat Singh's associate in the 1929 Central Assembly bombing), Bhai Parmanand, and Trailokyanath Chakravarty.\n• **WWII Japanese Occupation (1942–1945):** Japanese imperial forces captured Port Blair in March 1942, using the jail to interrogate and execute suspected Allied spies. On **30 December 1943**, **Netaji Subhash Chandra Bose** visited Port Blair, hoisted the Indian National Tricolor for the first time on liberated soil at Gymkhana Ground, and renamed the islands 'Shaheed' and 'Swaraj'.\n• **Present Day:** Declared a National Memorial in 1969. Visit our [Tourist Places](/tourist-places) page for details.`,

  ross: `🏝️ **History of Ross Island (Netaji Subhash Chandra Bose Dweep):**\n\n• **British Penal Capital (1858–1941):** Named after marine surveyor Captain Daniel Ross. Following the 1857 First War of Independence, the British established Ross Island as the administrative headquarters of the Andaman penal colony. Known as the **"Paris of the East"**, it contained a European ballroom, water distillation plant, printing press, Presbyterian church, swimming pool, and the Chief Commissioner's mansion.\n• **Earthquake & Evacuation (1941):** An 8.1 magnitude earthquake struck in June 1941, damaging buildings and prompting evacuation.\n• **Japanese Bunkers & Renaming:** Occupied by Japanese troops from 1942–1945, who built concrete coastal artillery bunkers that remain intact today. On 30 December 2018, the Government of India officially renamed it **Netaji Subhash Chandra Bose Dweep**.`,

  viper: `⛓️ **History of Viper Island:**\n\n• **Earliest Penal Settlement:** Located inside Port Blair harbour, Viper Island served as the British gallows and penal station from 1858 until Cellular Jail was completed in 1906.\n• **Viper Chain Gang:** Political prisoners and convict freedom fighters were subjected to hard labour and chained together in grueling working parties.\n• **Historic Execution:** Sher Ali Afridi, who assassinated the Viceroy of India, Lord Mayo, during his official inspection tour at Mount Harriet in February 1872, was tried and hanged at the Viper Island gallows.`,

  havelock: `🌴 **History of Havelock Island (Swaraj Dweep):**\n\n• **Naming & Heritage:** Originally named during British rule after Major General Sir Henry Havelock. In December 2018, Prime Minister Narendra Modi officially renamed it **Swaraj Dweep** in tribute to Netaji Subhash Chandra Bose's historic 1943 declaration.\n• **Post-Independence Settlement:** In the 1950s, families from East Bengal were rehabilitated here under the government colonization scheme, developing coconut plantations and agriculture before the island became India's premier scuba and beach paradise.`,

  baratang: `🗿 **Geological & Tribal History of Baratang Island:**\n\n• **Limestone Caves:** Sculpted over millions of years by underground water streams rich in calcium carbonate dissolving sedimentary rock, producing towering stalactites hanging from cave ceilings and stalagmites rising from the cave floor.\n• **Mud Volcanoes:** Baratang features India's only known active mud volcanoes, generated by subsurface natural gas (methane) emissions bubbling up geothermal liquid mud.\n• **Indigenous Heritage:** The island borders the ancestral territory of the nomadic **Jarawa Tribe**, who have lived in the Andaman evergreen rainforests for over 50,000 years.`,
};

export const ADVISORY_GUIDES = {
  permits: `🛂 **Andaman Entry & Permit Rules (MHA Guidelines):**\n\n• **Indian Citizens:** No permit, passport, or visa required! Just carry an original Government Photo ID (Aadhaar, Voter ID, Passport) for ferry boarding.\n• **Foreign Nationals & OCI:** Under Ministry of Home Affairs (MHA) relaxed guidelines, foreign tourists are **exempt from Restricted Area Permits (RAP)** for 30 recognized islands (Port Blair, Havelock, Neil, Baratang, Diglipur, etc.). Valid Indian Visa & passport immigration arrival stamp at Port Blair Airport (IXZ) are mandatory.\n• **Restricted Areas:** Nicobar District is a protected tribal reserve and closed to casual tourism (Tribal Pass from Deputy Commissioner required).\n• **Sensitive Passports:** Citizens of Afghanistan, China, and Pakistan require prior MHA approval.\n\nOpen our [Travel Advisory & Rules](#advisory) in the navigation bar for an interactive nationality calculator!`,

  shells: `🐚 **Strict Sea Shell & Coral Export Ban:**\n\n• **Wildlife Protection Act (1972):** Under Sections 39, 40 & 51, collecting, picking, or transporting dead or live corals, sea fans, or natural shells from beaches is a **punishable criminal offense**.\n• **Airport Baggage Scanners:** Veer Savarkar Airport (IXZ) CISF security will confiscate any shells found in luggage, resulting in police detention and heavy fines.\n• **Permitted Souvenirs:** You can only carry processed shell handicrafts purchased from registered government-licensed emporiums with an authentic tax invoice and forest clearance receipt.`,

  plastic: `🚯 **Zero Single-Use Plastic Mandate:**\n\n• **Green Protocol on Havelock & Neil:** Havelock (Swaraj Dweep) and Neil (Shaheed Dweep) strictly ban single-use plastic carry bags and small bottled water.\n• **Jetty Confiscation:** Plastic bottles are confiscated by police at ferry entry gates.\n• **Eco-Refill:** Please bring an insulated steel/copper water bottle. Clean, subsidized RO water ATM dispensers are available across all ferry jetties and hotel hubs.`,

  scuba: `🤿 **18-Hour Scuba Diving No-Fly Safety Rule:**\n\n• **Decompression Sickness (DCS):** Under PADI/SSI medical safety standards, you must maintain an **18 to 24-hour surface interval** between your last scuba dive and boarding any commercial flight from Port Blair.\n• **Trip Tip:** Schedule all deep scuba sessions at Havelock/Neil at least 1.5 days before your flight departure to fly safely without risk!`,

  crocodile: `🐊 **Marine & Saltwater Crocodile Safety:**\n\n• **Beach Swimming Cutoff:** Swimming is strictly prohibited after 05:00 PM across all island beaches.\n• **Safe Zones:** Always swim inside marked safety nets (e.g. Corbyn's Cove, Radhanagar). Never swim in mangrove creeks or near river mouths.`,
};

export const MAINLAND_SHIPS = {
  chennai: {
    from: 'Chennai Port (Harbour)',
    to: 'Port Blair (Haddo Wharf)',
    distance: '647 nautical miles (~1,198 km)',
    duration: '50 to 60 hours (~2.5 days)',
    ships: ['MV Swaraj Dweep', 'MV Nancowry', 'MV Nicobar', 'MV Andaman Shipping'],
    frequency: '3 to 4 scheduled sailings per month (Directorate of Shipping Services)',
    tariffs: [
      { tier: 'Bunk Class', price: '₹2,450 – ₹2,800' },
      { tier: 'Second Class Cabin', price: '₹6,500 – ₹7,200' },
      { tier: 'Deluxe / First Class Cabin', price: '₹9,500 – ₹10,500' },
    ],
    status: '🟢 On Time (Scheduled)',
  },
  kolkata: {
    from: 'Kolkata Port (Netaji Subhash Dock)',
    to: 'Port Blair (Haddo Wharf)',
    distance: '756 nautical miles (~1,400 km)',
    duration: '56 to 66 hours (~2.5 to 3 days)',
    ships: ['MV Nicobar', 'MV Nalanda', 'MV Akbar'],
    frequency: '2 to 3 scheduled sailings per month',
    tariffs: [
      { tier: 'Bunk Class', price: '₹2,800 – ₹3,100' },
      { tier: 'Second Class Cabin', price: '₹7,500 – ₹8,200' },
      { tier: 'Deluxe Cabin', price: '₹10,500 – ₹11,500' },
    ],
    status: '🟢 On Time (Scheduled)',
  },
  vizag: {
    from: 'Visakhapatnam Port',
    to: 'Port Blair (Haddo Wharf)',
    distance: '684 nautical miles (~1,267 km)',
    duration: '56 to 64 hours (~2.5 days)',
    ships: ['MV Harshavardhana', 'MV Vizag Gold Express'],
    frequency: '1 to 2 scheduled sailings per month',
    tariffs: [
      { tier: 'Bunk Class', price: '₹2,650 – ₹2,900' },
      { tier: 'Second Class Cabin', price: '₹6,900 – ₹7,500' },
      { tier: 'Deluxe Cabin', price: '₹9,800 – ₹10,800' },
    ],
    status: '🟢 On Time (Scheduled)',
  },
};

export const FALLBACK_HOTELS = [
  { id: 'h1', name: 'Coral Reef Resort', location: 'Neil Island', price: 3500, rating: 4.2, category: 'Budget', amenities: ['WiFi', 'Restaurant', 'Garden Lounge', 'Bicycle Rental'], description: 'Cozy tropical cottages near Bharatpur Beach surrounded by tranquil fruit orchards and vibrant coral reef gardens.' },
  { id: 'h2', name: 'TSG Aura Resort', location: 'Port Blair', price: 3800, rating: 4.1, category: 'Budget', amenities: ['WiFi', 'Restaurant', 'Room Service', 'Airport Shuttle'], description: 'Convenient modern boutique accommodation offering comfortable executive suites, fast airport shuttle, and rooftop island dining.' },
  { id: 'h3', name: 'Peerless Resort', location: 'Port Blair', price: 4200, rating: 4.3, category: 'Premium', amenities: ['WiFi', 'Pool', 'Fitness Center', 'Spa', 'Restaurant'], description: "The only resort located right on Corbyn's Cove Beach in Port Blair, offering lush landscaped gardens and ocean-view luxury rooms." },
  { id: 'h4', name: 'SeaShell Resort & Spa', location: 'Havelock Island', price: 5500, rating: 4.5, category: 'Luxury', amenities: ['WiFi', 'Swimming Pool', 'Beach Access', 'Restaurant', 'Bar'], description: 'Premium wooden beach chalets overlooking crystal-clear waters with an open-air swimming pool, sunset bar, and multi-cuisine restaurant.' },
  { id: 'h5', name: 'Symphony Palms Beach Resort', location: 'Havelock Island', price: 6800, rating: 4.7, category: 'Luxury', amenities: ['WiFi', 'Beach Access', 'Restaurant', 'Dive Center', 'Room Service'], description: 'Beachfront cottages nestled under towering coconut palms with immediate access to private lagoon waters, dive center, and candlelight beach dinners.' },
  { id: 'h6', name: 'Taj Exotica Resort & Spa', location: 'Havelock Island', price: 15000, rating: 4.9, category: 'Ultra Luxury', amenities: ['WiFi', 'Infinity Pool', 'Spa', 'Private Beach Access', 'Fine Dining', 'Water Sports'], description: 'Ultra-luxury 5-star villas situated on Radhanagar Beach, featuring private plunge pools, world-class dining, and rejuvenating Ayurvedic wellness spas.' },
];

export const FALLBACK_PLACES = [
  { id: 'p1', name: 'Radhanagar Beach', location: 'Havelock Island', category: 'Beach', rating: 4.8, best_time: 'October to May', description: "Ranked as Asia's best beach by Time Magazine, famous for turquoise waters, powder-soft white sands, and breathtaking tropical sunsets." },
  { id: 'p2', name: 'Cellular Jail', location: 'Port Blair', category: 'Historic', rating: 4.7, best_time: 'Year Round', description: "Colonial-era penal settlement known as Kala Pani, symbolizing India's struggle for independence with an evening sound and light show." },
  { id: 'p3', name: 'Elephant Beach', location: 'Havelock Island', category: 'Beach', rating: 4.7, best_time: 'October to May', description: 'Renowned for crystal-clear shallow waters, vibrant living coral reefs, sea walking, snorkeling, and thrilling water sports adventures.' },
  { id: 'p4', name: 'Havelock Island (Swaraj Dweep)', location: 'Havelock Island', category: 'Island', rating: 4.9, best_time: 'October to May', description: 'The premier destination of the archipelago featuring world-class scuba diving, verdant tropical rainforests, and serene beachside resorts.' },
  { id: 'p5', name: 'Neil Island (Shaheed Dweep)', location: 'Neil Island', category: 'Island', rating: 4.6, best_time: 'November to April', description: 'Peaceful, rustic island known for its organic agriculture, natural coral rock formations, Laxmanpur Beach, and Bharatpur coral reefs.' },
  { id: 'p6', name: 'Baratang Island', location: 'Middle Andaman', category: 'Nature', rating: 4.4, best_time: 'November to March', description: 'Famous for fascinating natural limestone caves, active mud volcanoes, and dense mangrove creek boat expeditions.' },
  { id: 'p7', name: 'Ross Island (Netaji Subhash Chandra Bose Dweep)', location: 'Near Port Blair', category: 'Historic', rating: 4.5, best_time: 'October to May', description: 'Former British colonial administrative headquarters with crumbling ruins intertwined with giant banyan trees and roaming spotted deer.' },
];

export const FALLBACK_FERRIES = [
  { id: 'f1', ship_name: 'Makruzz Gold Express', from: 'Port Blair', to: 'Havelock Island', departure_time: '06:00 AM', arrival_time: '07:30 AM', travel_time: '1h 30m', price: 1650, status: 'on-time' },
  { id: 'f2', ship_name: 'Green Ocean 1', from: 'Port Blair', to: 'Havelock Island', departure_time: '08:00 AM', arrival_time: '10:15 AM', travel_time: '2h 15m', price: 1250, status: 'on-time' },
  { id: 'f3', ship_name: 'ITT Majestic Catamaran', from: 'Havelock Island', to: 'Neil Island', departure_time: '10:30 AM', arrival_time: '11:45 AM', travel_time: '1h 15m', price: 1450, status: 'on-time' },
  { id: 'f4', ship_name: 'Makruzz Pearl Express', from: 'Neil Island', to: 'Port Blair', departure_time: '02:00 PM', arrival_time: '03:15 PM', travel_time: '1h 15m', price: 1550, status: 'on-time' },
  { id: 'f5', ship_name: 'Nautika Superfast', from: 'Port Blair', to: 'Havelock Island', departure_time: '01:30 PM', arrival_time: '03:00 PM', travel_time: '1h 30m', price: 1750, status: 'on-time' },
  { id: 'f6', ship_name: 'MV Swaraj Dweep (Mainland)', from: 'Chennai Port', to: 'Port Blair', departure_time: '08:00 PM', arrival_time: '10:00 AM +2', travel_time: '54h', price: 2450, status: 'on-time' },
  { id: 'f7', ship_name: 'MV Nicobar (Mainland)', from: 'Kolkata Port', to: 'Port Blair', departure_time: '07:00 PM', arrival_time: '07:00 PM +2', travel_time: '60h', price: 2800, status: 'on-time' },
  { id: 'f8', ship_name: 'MV Harshavardhana (Mainland)', from: 'Visakhapatnam Port', to: 'Port Blair', departure_time: '09:00 PM', arrival_time: '03:00 PM +2', travel_time: '64h', price: 2650, status: 'on-time' },
];

export const GENERIC_STOPWORDS = new Set([
  'hotel', 'hotels', 'resort', 'resorts', 'spa', 'beach', 'palms', 'stay', 'stays',
  'room', 'rooms', 'price', 'pricing', 'tariff', 'tariffs', 'cost', 'costs', 'rate', 'rates',
  'location', 'where', 'address', 'and', 'the', 'in', 'at', 'for', 'of', 'a', 'an', 'is', 'are',
  'list', 'budget', 'budgeted', 'luxury', 'tell', 'me', 'about', 'what', 'give', 'show',
  'any', 'good', 'best', 'book', 'booking', 'check', 'details', 'detail', 'info', 'information',
  'reach', 'how', 'to', 'go', 'travel', 'timing', 'time', 'timings',
]);
