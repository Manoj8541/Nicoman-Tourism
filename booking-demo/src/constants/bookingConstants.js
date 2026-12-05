export const DEFAULT_RENTAL_STATIONS = [
  {
    id: 'stn-havelock-jetty',
    name: 'Havelock Jetty Main Hub',
    island: 'Havelock Island',
    landmark: 'Govind Nagar Jetty Exit Counter (200m from Ferry Gate)',
    phone: '+91 94742 82001',
    deposit_amount: 1000,
    return_stations: ['Havelock Jetty Main Hub', 'Radhanagar Beach Hub', 'Hotel Drop-off (Same Island)'],
    fleet: [
      { model_id: 'activa-6g', name: 'Honda Activa 6G (110cc)', category: 'Scooter', cc: '110cc', fuel: 'Petrol', mileage: '45 kmpl', transmission: 'Automatic', price_per_day: 500, total_stock: 10, under_maintenance: 0 },
      { model_id: 'jupiter-125', name: 'TVS Jupiter 125cc', category: 'Scooter', cc: '125cc', fuel: 'Petrol', mileage: '48 kmpl', transmission: 'Automatic', price_per_day: 550, total_stock: 6, under_maintenance: 0 },
      { model_id: 'hunter-350', name: 'Royal Enfield Hunter 350', category: 'Cruiser', cc: '349cc', fuel: 'Petrol', mileage: '36 kmpl', transmission: 'Manual', price_per_day: 1100, total_stock: 4, under_maintenance: 0 },
      { model_id: 'classic-350', name: 'Royal Enfield Classic 350', category: 'Cruiser', cc: '349cc', fuel: 'Petrol', mileage: '35 kmpl', transmission: 'Manual', price_per_day: 1300, total_stock: 3, under_maintenance: 0 },
      { model_id: 'thar-4x4', name: 'Mahindra Thar 4x4 Convertible', category: '4x4 SUV', cc: '2184cc', fuel: 'Diesel', mileage: '14 kmpl', transmission: 'Manual 4WD', price_per_day: 3800, total_stock: 2, under_maintenance: 0 },
    ],
  },
  {
    id: 'stn-radhanagar',
    name: 'Radhanagar Beach Hub',
    island: 'Havelock Island',
    landmark: 'Radhanagar Parking Entrance Kiosk #2',
    phone: '+91 94742 82002',
    deposit_amount: 1000,
    return_stations: ['Radhanagar Beach Hub', 'Havelock Jetty Main Hub'],
    fleet: [
      { model_id: 'activa-6g', name: 'Honda Activa 6G (110cc)', category: 'Scooter', cc: '110cc', fuel: 'Petrol', mileage: '45 kmpl', transmission: 'Automatic', price_per_day: 500, total_stock: 7, under_maintenance: 0 },
      { model_id: 'hunter-350', name: 'Royal Enfield Hunter 350', category: 'Cruiser', cc: '349cc', fuel: 'Petrol', mileage: '36 kmpl', transmission: 'Manual', price_per_day: 1100, total_stock: 3, under_maintenance: 0 },
    ],
  },
  {
    id: 'stn-pb-airport',
    name: 'Veer Savarkar Airport Hub',
    island: 'Port Blair',
    landmark: 'Airport Arrival Bay Counter #4',
    phone: '+91 94742 82003',
    deposit_amount: 1500,
    return_stations: ['Veer Savarkar Airport Hub', 'Aberdeen Bazaar City Hub', 'Phoenix Bay Jetty Hub'],
    fleet: [
      { model_id: 'activa-6g', name: 'Honda Activa 6G (110cc)', category: 'Scooter', cc: '110cc', fuel: 'Petrol', mileage: '45 kmpl', transmission: 'Automatic', price_per_day: 500, total_stock: 12, under_maintenance: 0 },
      { model_id: 'classic-350', name: 'Royal Enfield Classic 350', category: 'Cruiser', cc: '349cc', fuel: 'Petrol', mileage: '35 kmpl', transmission: 'Manual', price_per_day: 1300, total_stock: 5, under_maintenance: 0 },
      { model_id: 'swift-amt', name: 'Maruti Suzuki Swift (Automatic)', category: 'Car', cc: '1197cc', fuel: 'Petrol', mileage: '22 kmpl', transmission: 'Automatic', price_per_day: 2400, total_stock: 4, under_maintenance: 0 },
      { model_id: 'ertiga-mpv', name: 'Maruti Suzuki Ertiga (7-Seater)', category: 'Car', cc: '1462cc', fuel: 'Petrol', mileage: '18 kmpl', transmission: 'Manual', price_per_day: 3200, total_stock: 3, under_maintenance: 0 },
    ],
  },
  {
    id: 'stn-neil-jetty',
    name: 'Neil Island Jetty Terminal',
    island: 'Neil Island',
    landmark: 'Bharatpur Road Exit Stand (Beside Ticket Counter)',
    phone: '+91 94742 82004',
    deposit_amount: 1000,
    return_stations: ['Neil Island Jetty Terminal', 'Laxmanpur Sunset Point Counter'],
    fleet: [
      { model_id: 'jupiter-125', name: 'TVS Jupiter 125cc', category: 'Scooter', cc: '125cc', fuel: 'Petrol', mileage: '48 kmpl', transmission: 'Automatic', price_per_day: 500, total_stock: 9, under_maintenance: 0 },
      { model_id: 'activa-6g', name: 'Honda Activa 6G (110cc)', category: 'Scooter', cc: '110cc', fuel: 'Petrol', mileage: '45 kmpl', transmission: 'Automatic', price_per_day: 500, total_stock: 8, under_maintenance: 0 },
    ],
  },
];

export const HOTEL_ROOMS_LAYOUT = [
  { id: '101', name: '101', floor: 1, type: 'Deluxe' },
  { id: '102', name: '102', floor: 1, type: 'Deluxe' },
  { id: '103', name: '103', floor: 1, type: 'Garden View' },
  { id: '104', name: '104', floor: 1, type: 'Garden View' },
  { id: '105', name: '105', floor: 1, type: 'Standard' },
  { id: '106', name: '106', floor: 1, type: 'Standard' },
  { id: '107', name: '107', floor: 1, type: 'Poolside' },
  { id: '108', name: '108', floor: 1, type: 'Poolside' },
  { id: '201', name: '201', floor: 2, type: 'Ocean Suite' },
  { id: '202', name: '202', floor: 2, type: 'Ocean Suite' },
  { id: '203', name: '203', floor: 2, type: 'Sea View' },
  { id: '204', name: '204', floor: 2, type: 'Sea View' },
  { id: '205', name: '205', floor: 2, type: 'Sea View' },
  { id: '206', name: '206', floor: 2, type: 'Deluxe' },
  { id: '207', name: '207', floor: 2, type: 'Deluxe' },
  { id: '208', name: '208', floor: 2, type: 'Deluxe' },
  { id: '301', name: '301', floor: 3, type: 'Penthouse' },
  { id: '302', name: '302', floor: 3, type: 'Penthouse' },
  { id: '303', name: '303', floor: 3, type: 'Royal Villa' },
  { id: '304', name: '304', floor: 3, type: 'Royal Villa' },
];

export const FERRY_SEATS_LAYOUT = [
  { id: 'A1', name: 'A1', deck: 'Royal' },
  { id: 'A2', name: 'A2', deck: 'Royal' },
  { id: 'A3', name: 'A3', deck: 'Royal' },
  { id: 'A4', name: 'A4', deck: 'Royal' },
  { id: 'A5', name: 'A5', deck: 'Luxury' },
  { id: 'A6', name: 'A6', deck: 'Luxury' },
  { id: 'A7', name: 'A7', deck: 'Luxury' },
  { id: 'A8', name: 'A8', deck: 'Luxury' },
  { id: 'B1', name: 'B1', deck: 'Premium' },
  { id: 'B2', name: 'B2', deck: 'Premium' },
  { id: 'B3', name: 'B3', deck: 'Premium' },
  { id: 'B4', name: 'B4', deck: 'Premium' },
  { id: 'B5', name: 'B5', deck: 'Premium' },
  { id: 'B6', name: 'B6', deck: 'Premium' },
  { id: 'B7', name: 'B7', deck: 'Premium' },
  { id: 'B8', name: 'B8', deck: 'Premium' },
];

export const SPRING_TRANSITION = {
  type: 'spring',
  stiffness: 380,
  damping: 34,
  mass: 0.9,
};

export const BOUNCY_SPRING = {
  type: 'spring',
  stiffness: 500,
  damping: 26,
};

export const stepVariants = {
  enter: { opacity: 0, x: 24, scale: 0.98 },
  center: { opacity: 1, x: 0, scale: 1 },
  exit: { opacity: 0, x: -24, scale: 0.98 },
};

export function parseQueryParams() {
  try {
    const url = new URL(window.location.href);
    let searchParams = new URLSearchParams(url.search);

    if (!searchParams.get('type') && url.hash) {
      const qIndex = url.hash.indexOf('?');
      if (qIndex !== -1) {
        const hashParams = new URLSearchParams(url.hash.slice(qIndex));
        if (hashParams.get('type') || hashParams.get('stationId') || hashParams.get('name')) {
          searchParams = hashParams;
        }
      }
    }

    const p = Object.fromEntries(searchParams.entries());

    if (!p.type) {
      if (p.stationId || p.stationName || p.deposit) p.type = 'rental';
      else if (p.from || p.to || p.ship_name || p.departure_time) p.type = 'ferry';
      else if (p.hotel_name || p.rooms || p.guests) p.type = 'hotel';
    }

    if (!p.name) {
      p.name = p.stationName || p.hotel_name || p.ship_name || p.title || '';
    }

    if (!p.id && p.stationId) {
      p.id = p.stationId;
    }

    return p;
  } catch (err) {
    console.error('Failed to parse URL params:', err);
    return {};
  }
}
