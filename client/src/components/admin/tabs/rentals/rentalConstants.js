export const ISLAND_OPTIONS = ['Port Blair', 'Havelock Island', 'Neil Island', 'Baratang', 'Diglipur'];

export const DEFAULT_FLEET_PRESET = [
  { model_id: 'activa-6g', name: 'Honda Activa 6G', category: 'scooty', cc: '109.5 cc', fuel: 'Petrol', mileage: '50 km/l', transmission: 'Automatic', price_per_day: 500, total_stock: 12, under_maintenance: 0 },
  { model_id: 'jupiter-125', name: 'TVS Jupiter 125', category: 'scooty', cc: '124.8 cc', fuel: 'Petrol', mileage: '48 km/l', transmission: 'Automatic', price_per_day: 550, total_stock: 8, under_maintenance: 0 },
  { model_id: 'classic-350', name: 'Royal Enfield Classic 350', category: 'bike', cc: '349 cc', fuel: 'Petrol', mileage: '35 km/l', transmission: 'Manual', price_per_day: 1200, total_stock: 5, under_maintenance: 0 },
  { model_id: 'thar-4x4', name: 'Mahindra Thar 4x4', category: 'car', cc: '2184 cc', fuel: 'Diesel', mileage: '12 km/l', transmission: 'Manual 4WD', price_per_day: 3800, total_stock: 3, under_maintenance: 0 },
];

export const BLANK_STATION = {
  id: '',
  island: 'Havelock Island',
  name: '',
  landmark: '',
  phone: '+91 94742 82001',
  google_maps_url: 'https://maps.google.com/?q=Andaman+Jetty',
  deposit_amount: 1000,
  operating_hours: '07:00 AM - 08:00 PM',
  return_locations: 'Same Hub, Govind Nagar Jetty Exit',
  conditions:
    '• **Valid Driving License Required**: Original physical license or DigiLocker digital copy verified at counter.\n• **Mandatory Helmets Provided Free**: 2 ISI-certified helmets included.\n• **Island Boundary Restriction**: Vehicles cannot be taken across ferries to other islands.\n• **Refundable Deposit**: ₹1,000 security deposit refunded immediately on handback.',
  vehicle_types: ['scooty', 'bike'],
  fleet: [...DEFAULT_FLEET_PRESET],
  closed_dates: '',
  is_active: true,
};

export function getRentalBookingStatusBadge(b) {
  const reason = (b.maintenance_reason || '').toLowerCase();
  if (b.status === 'confirmed_upgraded' || reason.includes('upgrade')) {
    return {
      label: 'Upgraded',
      className: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
    };
  }
  if (
    b.status === 'partial_refund_maintenance' ||
    reason.includes('servicing') ||
    reason.includes('pro-rata') ||
    reason.includes('partial')
  ) {
    return {
      label: 'Partial Refund',
      className: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
    };
  }
  if (
    b.status === 'cancelled' ||
    b.status === 'cancelled_maintenance' ||
    b.refund_status === 'full_refund_100pct' ||
    reason.includes('curfew')
  ) {
    return {
      label: 'Curfew (100% Refund)',
      className: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
    };
  }
  if (b.status === 'confirmed') {
    return {
      label: b.status,
      className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    };
  }
  if (b.status === 'completed') {
    return {
      label: b.status,
      className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    };
  }
  return {
    label: b.status,
    className: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  };
}
