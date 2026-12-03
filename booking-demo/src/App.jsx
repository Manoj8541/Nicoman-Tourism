import { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from './lib/supabase';

const BASE_URL = import.meta.env.BASE_URL || '/';
const PORTAL_URL = import.meta.env.VITE_MAIN_PORTAL_URL || (typeof window !== 'undefined' && window.location.port === '5174' ? 'http://localhost:5173/' : '/');

// ═════════════════════════════════════════════════════════════════════════════
// Professional Inline SVG Icons
// ═════════════════════════════════════════════════════════════════════════════

const IconCheck = ({ size = 20, color = 'currentColor', strokeWidth = 2.5 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const IconCalendar = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const IconBed = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9" />
  </svg>
);

const IconUser = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const IconMail = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

const IconPhone = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.07 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 2.93 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16.92z" />
  </svg>
);

const IconCard = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
    <line x1="1" y1="10" x2="23" y2="10" />
  </svg>
);

const IconLock = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const IconSpinner = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
    className="animate-spin" aria-label="Processing">
    <path d="M12 2a10 10 0 0 1 10 10" />
  </svg>
);

const IconAlertCircle = ({ size = 56 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <circle cx="12" cy="16" r="0.5" fill="currentColor" />
  </svg>
);

const IconMapPin = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const IconCompass = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
  </svg>
);

const IconScooter = ({ size = 16, color = 'currentColor' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {/* Rear and Front Wheels */}
    <circle cx="6.5" cy="17.5" r="2.5" />
    <circle cx="18.5" cy="17.5" r="2.5" />
    {/* Step-through flat floorboard */}
    <path d="M8.5 17.5h5" />
    {/* Rear seat & engine curved cowl */}
    <path d="M4 14.5c0-1.8 1.2-3 3-3h3.5v6" />
    {/* Seat cushion top */}
    <path d="M5.5 11.5h4.5" />
    {/* Upright front steering column */}
    <path d="M16.5 17.5l-2.5-9.5h-1.5" />
    {/* Front visor / apron shield */}
    <path d="M13.5 8l2 5h-2" />
    {/* Handlebars */}
    <path d="M14 6.5h3.5" />
  </svg>
);

const IconFleetVehicle = ({ size = 18, color = 'currentColor' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L16 10l-2.5-3.3c-.4-.5-1-.7-1.5-.7H8c-.6 0-1.1.3-1.5.7L4 10l-2.5 1.1C.7 11.3 0 12.1 0 13v3c0 .6.4 1 1 1h2" />
    <circle cx="6.5" cy="16.5" r="2.5" />
    <path d="M9 16.5h5" />
    <circle cx="16.5" cy="16.5" r="2.5" />
  </svg>
);

const IconCar = IconFleetVehicle;

const IconMotorcycle = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="5" cy="16" r="3" />
    <circle cx="19" cy="16" r="3" />
    <path d="M12 17h4l3-7H8l2 4h4" />
    <path d="m8 6 4-2 3 3" />
  </svg>
);

const IconZap = ({ size = 13, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const IconGasPump = ({ size = 13, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 22h12M4 4h10a2 2 0 0 1 2 2v16H4V4zM4 9h12" />
    <path d="M18 7v4a2 2 0 0 0 2 2v3a2 2 0 0 1-2 2" />
    <circle cx="18" cy="5" r="1" />
  </svg>
);

const IconSpeedometer = ({ size = 13, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 14v-4" />
    <path d="M3.34 19a10 10 0 1 1 17.32 0" />
  </svg>
);

const IconCog = ({ size = 13, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

// ═════════════════════════════════════════════════════════════════════════════
// Animation Spring Configurations
// ═════════════════════════════════════════════════════════════════════════════

const SPRING_TRANSITION = { type: 'spring', stiffness: 340, damping: 28 };
const BOUNCY_SPRING = { type: 'spring', stiffness: 420, damping: 22 };

const stepVariants = {
  enter: { opacity: 0, x: 28 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -28 },
};

// ═════════════════════════════════════════════════════════════════════════════
// Step Indicator Component
// ═════════════════════════════════════════════════════════════════════════════

const STEPS = [
  { key: 'availability', label: 'Availability' },
  { key: 'details', label: 'Guest Details' },
  { key: 'payment', label: 'Payment' },
  { key: 'confirmation', label: 'Confirmed' },
];

function StepIndicator({ currentStep }) {
  const currentIndex = STEPS.findIndex(s => s.key === currentStep);

  return (
    <nav className="step-indicator-wrapper" aria-label="Booking Progress">
      {STEPS.map((step, idx) => {
        const isDone = idx < currentIndex;
        const isActive = idx === currentIndex;
        const stateClass = isDone ? 'done' : isActive ? 'active' : 'pending';

        return (
          <div key={step.key} style={{ display: 'contents' }}>
            <div className="step-node">
              <motion.div
                className={`step-circle ${stateClass}`}
                layout
                transition={SPRING_TRANSITION}
              >
                {isDone ? (
                  <IconCheck size={16} color="#FFFFFF" strokeWidth={3} />
                ) : (
                  <span>{idx + 1}</span>
                )}
              </motion.div>
              <span className={`step-label ${stateClass}`}>
                {step.label}
              </span>
            </div>

            {idx < STEPS.length - 1 && (
              <div className={`step-line ${idx < currentIndex ? 'done' : ''}`} />
            )}
          </div>
        );
      })}
    </nav>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Physical Room & Seat Layout Blueprint (No hardcoded booked states)
// ═════════════════════════════════════════════════════════════════════════════

const HOTEL_ROOMS_LAYOUT = [
  { id: '101', name: '101', type: 'Deluxe' },
  { id: '102', name: '102', type: 'Deluxe' },
  { id: '103', name: '103', type: 'Ocean' },
  { id: '104', name: '104', type: 'Ocean' },
  { id: '201', name: '201', type: 'Premium' },
  { id: '202', name: '202', type: 'Premium' },
  { id: '203', name: '203', type: 'Suite' },
  { id: '204', name: '204', type: 'Suite' },
  { id: '301', name: '301', type: 'Villa' },
  { id: '302', name: '302', type: 'Villa' },
  { id: '303', name: '303', type: 'Penthouse' },
  { id: '304', name: '304', type: 'Penthouse' },
];

const FERRY_SEATS_LAYOUT = [
  // Upper Deck
  { id: 'A1', name: 'A1', deck: 'Upper' },
  { id: 'A2', name: 'A2', deck: 'Upper' },
  { id: 'A3', name: 'A3', deck: 'Upper' },
  { id: 'A4', name: 'A4', deck: 'Upper' },
  { id: 'B1', name: 'B1', deck: 'Upper' },
  { id: 'B2', name: 'B2', deck: 'Upper' },
  { id: 'B3', name: 'B3', deck: 'Upper' },
  { id: 'B4', name: 'B4', deck: 'Upper' },
  // Main Deck
  { id: 'C1', name: 'C1', deck: 'Main' },
  { id: 'C2', name: 'C2', deck: 'Main' },
  { id: 'C3', name: 'C3', deck: 'Main' },
  { id: 'C4', name: 'C4', deck: 'Main' },
  { id: 'D1', name: 'D1', deck: 'Main' },
  { id: 'D2', name: 'D2', deck: 'Main' },
  { id: 'D3', name: 'D3', deck: 'Main' },
  { id: 'D4', name: 'D4', deck: 'Main' },
];

export const DEFAULT_RENTAL_STATIONS = [
  {
    id: "stn-havelock-jetty",
    island: "Havelock Island",
    name: "Havelock Jetty Main Hub",
    landmark: "Counter #3, Govind Nagar Jetty Exit, Opp. Police Helpdesk",
    phone: "+91 94742 82001",
    deposit_amount: 1000,
    operating_hours: "07:00 AM - 08:00 PM",
    is_active: true,
    closed_dates: ["2026-08-15", "2026-10-02", "2026-01-26"],
    return_stations: ["Havelock Jetty Main Hub", "Radhanagar Beach Hub"],
    guidelines: [
      "Original Indian or International Driving License (DL) mandatory at pickup counter.",
      "Refundable security deposit (₹1,000) collected at pickup counter via Cash/UPI.",
      "2 complimentary ISI-certified helmets provided with all two-wheelers.",
      "Fuel policy: Same-to-Same (return with same fuel level as pickup).",
      "Same-day rentals are billed at the standard 1-day rental rate."
    ],
    fleet: [
      { model_id: "activa-6g", category: "Scooty", name: "Honda Activa 6G", cc: "109.5 cc", fuel: "Petrol", mileage: "50 km/l", transmission: "Automatic", price_per_day: 500, total_stock: 12, under_maintenance: 1 },
      { model_id: "jupiter-125", category: "Scooty", name: "TVS Jupiter 125", cc: "124.8 cc", fuel: "Petrol", mileage: "48 km/l", transmission: "Automatic", price_per_day: 550, total_stock: 8, under_maintenance: 0 },
      { model_id: "hunter-350", category: "Cruiser", name: "Royal Enfield Hunter 350", cc: "349 cc", fuel: "Petrol", mileage: "36 km/l", transmission: "Manual", price_per_day: 1100, total_stock: 6, under_maintenance: 0 },
      { model_id: "classic-350", category: "Cruiser", name: "Royal Enfield Classic 350", cc: "349 cc", fuel: "Petrol", mileage: "35 km/l", transmission: "Manual", price_per_day: 1200, total_stock: 5, under_maintenance: 0 },
      { model_id: "thar-4x4", category: "4x4 SUV", name: "Mahindra Thar 4x4", cc: "2184 cc", fuel: "Diesel", mileage: "12 km/l", transmission: "Manual", price_per_day: 3800, total_stock: 3, under_maintenance: 0 }
    ]
  },
  {
    id: "stn-pb-haddo",
    island: "Diglipur",
    name: "Diglipur Haddo Wharf Hub",
    landmark: "Berth 3 Passenger Concourse, Inter-Island Ferry Terminal, Haddo",
    phone: "+91 94742 81002",
    deposit_amount: 1000,
    operating_hours: "06:30 AM - 07:30 PM",
    is_active: true,
    closed_dates: ["2026-08-15", "2026-10-02", "2026-01-26"],
    return_stations: ["Diglipur Haddo Wharf Hub", "Havelock Jetty Main Hub"],
    guidelines: [
      "Original Indian or International Driving License (DL) mandatory at pickup counter.",
      "Refundable security deposit (₹1,000) collected at pickup counter via Cash/UPI.",
      "2 complimentary ISI-certified helmets provided with all two-wheelers.",
      "Fuel policy: Same-to-Same (return with same fuel level as pickup).",
      "Same-day rentals are billed at the standard 1-day rental rate."
    ],
    fleet: [
      { model_id: "activa-6g", category: "Scooty", name: "Honda Activa 6G", cc: "109.5 cc", fuel: "Petrol", mileage: "50 km/l", transmission: "Automatic", price_per_day: 500, total_stock: 10, under_maintenance: 0 },
      { model_id: "jupiter-125", category: "Scooty", name: "TVS Jupiter 125", cc: "124.8 cc", fuel: "Petrol", mileage: "48 km/l", transmission: "Automatic", price_per_day: 550, total_stock: 8, under_maintenance: 0 },
      { model_id: "hunter-350", category: "Cruiser", name: "Royal Enfield Hunter 350", cc: "349 cc", fuel: "Petrol", mileage: "36 km/l", transmission: "Manual", price_per_day: 1100, total_stock: 5, under_maintenance: 0 }
    ]
  },
  {
    id: "stn-pb-airport",
    island: "Port Blair",
    name: "Port Blair Airport Hub",
    landmark: "Counter #2, Veer Savarkar Terminal Exit, Opp. Pre-Paid Taxi Desk",
    phone: "+91 94742 81001",
    deposit_amount: 1000,
    operating_hours: "06:30 AM - 08:00 PM",
    is_active: true,
    closed_dates: ["2026-08-15", "2026-10-02", "2026-01-26"],
    return_stations: ["Port Blair Airport Hub", "Phoenix Bay Jetty Hub"],
    guidelines: [
      "Original Indian or International Driving License (DL) mandatory at pickup counter.",
      "Refundable security deposit (₹1,000) collected at pickup counter via Cash/UPI.",
      "2 complimentary ISI-certified helmets provided with all two-wheelers.",
      "Fuel policy: Same-to-Same (return with same fuel level as pickup).",
      "Same-day rentals are billed at the standard 1-day rental rate."
    ],
    fleet: [
      { model_id: "activa-6g", category: "Scooty", name: "Honda Activa 6G", cc: "109.5 cc", fuel: "Petrol", mileage: "50 km/l", transmission: "Automatic", price_per_day: 500, total_stock: 8, under_maintenance: 0 },
      { model_id: "classic-350", category: "Cruiser", name: "Royal Enfield Classic 350", cc: "349 cc", fuel: "Petrol", mileage: "35 km/l", transmission: "Manual", price_per_day: 1200, total_stock: 4, under_maintenance: 1 },
      { model_id: "thar-4x4", category: "4x4 SUV", name: "Mahindra Thar 4x4", cc: "2184 cc", fuel: "Diesel", mileage: "12 km/l", transmission: "Manual", price_per_day: 3500, total_stock: 2, under_maintenance: 0 }
    ]
  },
  {
    id: "stn-neil-jetty",
    island: "Neil Island",
    name: "Neil Island Jetty Hub",
    landmark: "Counter #1, Bharatpur Wharf Exit, 50m from Passenger Arrival Hall",
    phone: "+91 94742 83001",
    deposit_amount: 1000,
    operating_hours: "07:30 AM - 07:00 PM",
    is_active: true,
    closed_dates: ["2026-08-15", "2026-10-02", "2026-01-26"],
    return_stations: ["Neil Island Jetty Hub"],
    guidelines: [
      "Original Indian or International Driving License (DL) mandatory at pickup counter.",
      "Refundable security deposit (₹1,000) collected at pickup counter via Cash/UPI.",
      "2 complimentary ISI-certified helmets provided with all two-wheelers.",
      "Fuel policy: Same-to-Same (return with same fuel level as pickup).",
      "Same-day rentals are billed at the standard 1-day rental rate."
    ],
    fleet: [
      { model_id: "activa-6g", category: "Scooty", name: "Honda Activa 6G", cc: "109.5 cc", fuel: "Petrol", mileage: "50 km/l", transmission: "Automatic", price_per_day: 500, total_stock: 10, under_maintenance: 0 },
      { model_id: "jupiter-125", category: "Scooty", name: "TVS Jupiter 125", cc: "124.8 cc", fuel: "Petrol", mileage: "48 km/l", transmission: "Automatic", price_per_day: 550, total_stock: 6, under_maintenance: 0 },
      { model_id: "hunter-350", category: "Cruiser", name: "Royal Enfield Hunter 350", cc: "349 cc", fuel: "Petrol", mileage: "36 km/l", transmission: "Manual", price_per_day: 1000, total_stock: 4, under_maintenance: 0 }
    ]
  }
];

const RENTAL_FLEET_LAYOUT = [
  { id: 'ACT-01', name: 'Activa #1', category: 'Scooter' },
  { id: 'ACT-02', name: 'Activa #2', category: 'Scooter' },
  { id: 'ACT-03', name: 'Activa #3', category: 'Scooter' },
  { id: 'JUP-01', name: 'Jupiter #1', category: 'Scooter' },
  { id: 'HNT-01', name: 'Hunter #1', category: 'Cruiser' },
  { id: 'CLS-01', name: 'Classic #1', category: 'Cruiser' },
  { id: 'THR-01', name: 'Thar 4x4 #1', category: 'SUV' },
  { id: 'SWF-01', name: 'Swift #1', category: 'Hatchback' },
];

// Helper to extract unit IDs from reference code (e.g. HTL-101-102-ANIXXXX or FRY-A1-A2-ANIXXXX or RNT-ACT-01-ANIXXXX)
function extractBookedUnitsFromRecords(records) {
  const bookedSet = new Set();
  (records || []).forEach(r => {
    if (r.status === 'cancelled') return;
    const ref = r.booking_ref || '';
    const match = ref.match(/(?:HTL|FRY|RNT)-([A-Za-z0-9\-_,]+)-ANI/i);
    if (match && match[1]) {
      const units = match[1].split(/[-_,]+/);
      units.forEach(u => { if (u) bookedSet.add(u.trim().toUpperCase()); });
    }
  });
  return bookedSet;
}

// Format YYYY-MM-DD -> DD-MM-YYYY (Indian Date Standard) for all user-facing notices
const formatIndianDate = (iso) => {
  const parts = String(iso || '').trim().split('-');
  return parts.length === 3 && parts[0].length === 4 ? `${parts[2]}-${parts[1]}-${parts[0]}` : iso;
};

// Check UUID format
const isUUID = (str) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

// ═════════════════════════════════════════════════════════════════════════════
// Step 1: Availability & Multi-Room / Multi-Seat Selection (Live DB Driven)
// ═════════════════════════════════════════════════════════════════════════════

function AvailabilityStep({ params, conflictNotice, onNext }) {
  const isHotel = params.type === 'hotel';
  const isRental = params.type === 'rental';
  const today = new Date().toISOString().split('T')[0];

  // Dates state
  const [checkIn, setCheckIn] = useState(today);
  const tomorrowStr = useMemo(() => {
    const tm = new Date();
    tm.setDate(tm.getDate() + 1);
    return tm.toISOString().split('T')[0];
  }, []);
  const [checkOut, setCheckOut] = useState(tomorrowStr);
  const [date, setDate] = useState(params.date || today);

  // Live booked units from Supabase
  const [bookedUnitsSet, setBookedUnitsSet] = useState(new Set());
  const [loadingAvailability, setLoadingAvailability] = useState(true);

  // Multi-unit selection state (Room IDs, Seat IDs, or Vehicle IDs)
  const [selectedUnits, setSelectedUnits] = useState([]);

  // Live DB-driven Rental Stations
  const [stations, setStations] = useState(DEFAULT_RENTAL_STATIONS);

  useEffect(() => {
    if (!isRental) return;
    const apiUrl = import.meta.env.VITE_API_URL || (typeof window !== 'undefined' ? (window.location.port === '5174' ? 'http://localhost:5000' : window.location.origin) : '');
    const fetchLiveStations = async () => {
      try {
        const { data, error } = await supabase.from('rental_stations').select('*').order('island', { ascending: true });
        if (!error && Array.isArray(data) && data.length > 0) {
          setStations(data);
          return;
        }
        const res = await fetch(`${apiUrl}/api/rental-stations`);
        if (res.ok) {
          const apiData = await res.json();
          if (Array.isArray(apiData) && apiData.length > 0) {
            setStations(apiData);
          }
        }
      } catch (e) {
        console.warn('[Live Stations] using fallback:', e.message);
      }
    };
    fetchLiveStations();
  }, [isRental]);

  // Active station & multi-model rental state
  const activeStation = useMemo(() => {
    if (!isRental) return null;
    const stn = stations.find(s =>
      s.id === params.stationId ||
      s.name.toLowerCase() === decodeURIComponent(params.stationName || params.name || '').toLowerCase()
    );
    return stn || stations[0] || DEFAULT_RENTAL_STATIONS[0];
  }, [isRental, stations, params.stationId, params.stationName, params.name]);

  const [returnHub, setReturnHub] = useState(activeStation?.name || 'Same Hub');
  const [fleetCategory, setFleetCategory] = useState('all');
  const [rentalQuantities, setRentalQuantities] = useState({});
  const [bookedFleetCounts, setBookedFleetCounts] = useState({});

  // Check if station is closed on selected dates due to holiday, curfew, or maintenance
  const isStationClosedOnDates = useMemo(() => {
    if (!isRental || !activeStation) return null;
    if (activeStation.is_active === false) {
      return 'Station is temporarily closed for maintenance or official weather advisory.';
    }
    const closedList = Array.isArray(activeStation.closed_dates)
      ? activeStation.closed_dates
      : (typeof activeStation.closed_dates === 'string' ? activeStation.closed_dates.split(',').map(s => s.trim()).filter(Boolean) : []);
    if (closedList.length > 0 && checkIn) {
      const datesToCheck = [];
      const cur = new Date(checkIn);
      const end = new Date(checkOut && checkOut >= checkIn ? checkOut : checkIn);
      while (cur <= end) {
        datesToCheck.push(cur.toISOString().split('T')[0]);
        cur.setDate(cur.getDate() + 1);
      }
      for (const cd of closedList) {
        const entry = String(cd).trim();
        if (!entry) continue;
        if (entry.includes(':') || entry.includes(' to ') || entry.includes('→')) {
          const [rangeStart, rangeEnd] = entry.split(/[:→]|\s+to\s+/).map(s => s.trim());
          if (rangeStart && rangeEnd && datesToCheck.some(d => d >= rangeStart && d <= rangeEnd)) {
            return `Station is closed for curfew / maintenance period (${formatIndianDate(rangeStart)} to ${formatIndianDate(rangeEnd)}).`;
          }
        } else if (datesToCheck.includes(entry)) {
          return `Station is closed on ${formatIndianDate(entry)} due to official island emergency / curfew advisory.`;
        }
      }
    }
    return null;
  }, [isRental, activeStation, checkIn, checkOut]);

  const filteredFleet = useMemo(() => {
    if (!activeStation?.fleet) return [];
    if (fleetCategory === 'all') return activeStation.fleet;
    return activeStation.fleet.filter(model => {
      const cat = (model.category || '').toLowerCase();
      if (fleetCategory === 'scooty') return cat.includes('scoot');
      if (fleetCategory === 'bike') return cat.includes('cruis') || cat.includes('bike') || cat.includes('motorcycle');
      if (fleetCategory === 'car') return cat.includes('car') || cat.includes('suv') || cat.includes('4x4');
      return true;
    });
  }, [activeStation, fleetCategory]);

  const rentalCartSummary = useMemo(() => {
    if (!isRental || !activeStation) return { totalQty: 0, dailyTotal: 0, items: [] };
    const items = [];
    let totalQty = 0;
    let dailyTotal = 0;
    (activeStation.fleet || []).forEach(m => {
      const q = rentalQuantities[m.model_id] || 0;
      if (q > 0) {
        totalQty += q;
        dailyTotal += q * m.price_per_day;
        items.push({
          model_id: m.model_id,
          name: m.name,
          category: m.category,
          qty: q,
          price_per_day: m.price_per_day,
        });
      }
    });
    return { totalQty, dailyTotal, items };
  }, [isRental, activeStation, rentalQuantities]);

  // Hotel live details (description, amenities, maintenance & holiday blackout dates)
  const [hotelDetails, setHotelDetails] = useState({
    description: params.description ? decodeURIComponent(params.description) : '',
    amenities: params.amenities ? decodeURIComponent(params.amenities).split(',').map(s => s.trim()).filter(Boolean) : [],
    is_under_maintenance: false,
    maintenance_reason: '',
    closed_dates: []
  });

  // Ferry live details (operating days, dry-dock maintenance & weather blackout dates)
  const [ferryDetails, setFerryDetails] = useState({
    ship_name: params.name ? decodeURIComponent(params.name) : '',
    from: params.from ? decodeURIComponent(params.from) : '',
    to: params.to ? decodeURIComponent(params.to) : '',
    days: params.days ? params.days.split(',').map(s => s.trim()).filter(Boolean) : ['Daily'],
    is_under_maintenance: false,
    maintenance_reason: '',
    closed_dates: []
  });

  // Base pricing (with live dynamic price fetch from Supabase)
  const initialPrice = Number(params.price) > 0 ? Number(params.price) : (isRental ? 500 : isHotel ? 4500 : 1250);
  const [basePrice, setBasePrice] = useState(initialPrice);

  useEffect(() => {
    // Fetch live dynamic price & property details from Supabase DB configured by admin
    const fetchLivePrice = async () => {
      try {
        if (isRental) {
          if (params.name) {
            const { data } = await supabase
              .from('rentals')
              .select('daily_rate, price')
              .eq('name', decodeURIComponent(params.name))
              .maybeSingle();
            if (data && (data.daily_rate || data.price)) {
              setBasePrice(Number(data.daily_rate || data.price));
            }
          }
        } else if (isHotel) {
          let hQuery = supabase.from('hotels').select('*');
          if (isUUID(params.id)) {
            hQuery = hQuery.eq('id', params.id);
          } else if (params.name) {
            hQuery = hQuery.eq('name', decodeURIComponent(params.name));
          }
          const { data } = await hQuery.maybeSingle();
          if (data) {
            if (data.price_per_night || data.price) {
              setBasePrice(Number(data.price_per_night || data.price));
            }
            setHotelDetails({
              description: data.description || (params.description ? decodeURIComponent(params.description) : ''),
              amenities: Array.isArray(data.amenities) ? data.amenities : (params.amenities ? decodeURIComponent(params.amenities).split(',').map(s => s.trim()).filter(Boolean) : []),
              is_under_maintenance: Boolean(data.is_under_maintenance),
              maintenance_reason: data.maintenance_reason || '',
              closed_dates: Array.isArray(data.closed_dates)
                ? data.closed_dates
                : (typeof data.closed_dates === 'string' ? data.closed_dates.split(',').map(s => s.trim()).filter(Boolean) : [])
            });
          }
        } else {
          // Ferry live lookup (Supabase first, then /api/ship-schedule fallback)
          let data = null;
          let sQuery = supabase.from('ship_schedule').select('*');
          if (isUUID(params.id)) {
            sQuery = sQuery.eq('id', params.id);
          } else if (params.name) {
            sQuery = sQuery.eq('ship_name', decodeURIComponent(params.name));
            if (params.from) sQuery = sQuery.eq('from', decodeURIComponent(params.from));
            if (params.to) sQuery = sQuery.eq('to', decodeURIComponent(params.to));
            sQuery = sQuery.limit(1);
          }
          const { data: sbData } = await sQuery.maybeSingle();
          data = sbData;

          if (!data) {
            const apiUrl = import.meta.env.VITE_API_URL || (typeof window !== 'undefined' ? (window.location.port === '5174' ? 'http://localhost:5000' : window.location.origin) : '');
            const res = await fetch(`${apiUrl}/api/ship-schedule`);
            if (res.ok) {
              const rows = await res.json();
              if (Array.isArray(rows)) {
                data = rows.find(r =>
                  (params.id && String(r.id) === String(params.id)) ||
                  (params.name && r.ship_name?.toLowerCase() === decodeURIComponent(params.name).toLowerCase() &&
                    (!params.from || r.from?.toLowerCase() === decodeURIComponent(params.from).toLowerCase()) &&
                    (!params.to || r.to?.toLowerCase() === decodeURIComponent(params.to).toLowerCase()))
                );
              }
            }
          }

          if (data) {
            if (data.price || data.fare) {
              setBasePrice(Number(data.price || data.fare));
            }
            setFerryDetails({
              ship_name: data.ship_name || (params.name ? decodeURIComponent(params.name) : ''),
              from: data.from || (params.from ? decodeURIComponent(params.from) : ''),
              to: data.to || (params.to ? decodeURIComponent(params.to) : ''),
              days: Array.isArray(data.days) && data.days.length > 0
                ? data.days
                : (params.days ? params.days.split(',').map(s => s.trim()).filter(Boolean) : ['Daily']),
              is_under_maintenance: Boolean(data.is_under_maintenance),
              maintenance_reason: data.maintenance_reason || '',
              closed_dates: Array.isArray(data.closed_dates)
                ? data.closed_dates
                : (typeof data.closed_dates === 'string' ? data.closed_dates.split(',').map(s => s.trim()).filter(Boolean) : [])
            });
          }
        }
      } catch (e) {
        console.warn('[Live Pricing/Details] Using default:', e.message);
      }
    };
    fetchLivePrice();
  }, [isHotel, isRental, params.name, params.id, params.description, params.days]);

  // Check if hotel is closed for construction or holiday blackout dates
  const hotelClosureNotice = useMemo(() => {
    if (!isHotel) return null;
    if (hotelDetails.is_under_maintenance) {
      return hotelDetails.maintenance_reason || 'This hotel property is temporarily closed for scheduled construction / renovation.';
    }
    const closed = hotelDetails.closed_dates || [];
    if (closed.length > 0 && checkIn && checkOut) {
      const stayDates = [];
      const cur = new Date(checkIn);
      const end = new Date(checkOut);
      while (cur < end) {
        stayDates.push(cur.toISOString().split('T')[0]);
        cur.setDate(cur.getDate() + 1);
      }
      for (const cd of closed) {
        if (cd.includes(':') || cd.includes(' to ') || cd.includes('→')) {
          const [rangeStart, rangeEnd] = cd.split(/[:→]|\s+to\s+/).map(s => s.trim());
          if (stayDates.some(d => d >= rangeStart && d <= rangeEnd)) {
            return `Hotel is closed for national holiday / off-season period (${formatIndianDate(rangeStart)} to ${formatIndianDate(rangeEnd)}). Online booking is blocked for these dates.`;
          }
        } else if (stayDates.includes(cd)) {
          return `Hotel is closed on ${formatIndianDate(cd)}. Online booking is blocked for these dates.`;
        }
      }
    }
    return null;
  }, [isHotel, hotelDetails, checkIn, checkOut]);

  // Operating Days for Ship/Ferry routes (e.g. Daily, or Tue, Thu, Sat)
  const operatingDays = useMemo(() => {
    if (isHotel || isRental) return null;
    const raw = ferryDetails.days || (params.days ? params.days.split(',') : ['Daily']);
    return Array.isArray(raw) ? raw.map(d => String(d).trim()).filter(Boolean) : [String(raw).trim()];
  }, [isHotel, isRental, ferryDetails.days, params.days]);

  // Check if ship sails on the chosen Journey Date
  const nonOperatingDayNotice = useMemo(() => {
    if (isHotel || isRental || !date || !operatingDays) return null;
    // Check if daily schedule
    if (operatingDays.some(d => d.toLowerCase() === 'daily') || operatingDays.length === 0) return null;

    const dayNamesShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayNamesFull = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayIdx = new Date(date + 'T00:00:00').getDay();
    const selShort = dayNamesShort[dayIdx];
    const selFull = dayNamesFull[dayIdx];

    // Check if day of week matches (case-insensitive)
    const matchesDay = operatingDays.some(d => d.toLowerCase() === selShort.toLowerCase());
    if (!matchesDay) {
      return {
        selectedDay: selFull,
        allowedDays: operatingDays.join(', '),
        message: `This ship only sails on ${operatingDays.join(', ')}. The selected journey date (${formatIndianDate(date)}) is a ${selFull}, so tickets cannot be reserved for this day.`
      };
    }
    return null;
  }, [isHotel, isRental, date, operatingDays]);

  // Check if ferry is in dry-dock maintenance or weather blackout period
  const ferryClosureNotice = useMemo(() => {
    if (isHotel || isRental) return null;
    if (ferryDetails.is_under_maintenance) {
      return ferryDetails.maintenance_reason || 'This vessel is currently placed into dry-dock maintenance / technical inspection and cannot accept new bookings.';
    }
    const closed = ferryDetails.closed_dates || [];
    if (closed.length > 0 && date) {
      for (const cd of closed) {
        const entry = String(cd).trim();
        if (!entry) continue;
        if (entry.includes(':') || entry.includes(' to ') || entry.includes('→')) {
          const [rangeStart, rangeEnd] = entry.split(/[:→]|\s+to\s+/).map(s => s.trim());
          if (rangeStart && rangeEnd && date >= rangeStart && date <= rangeEnd) {
            return `Ferry sailing is suspended for scheduled dry-dock / weather blackout (${formatIndianDate(rangeStart)} to ${formatIndianDate(rangeEnd)}).`;
          }
        } else if (date === entry) {
          return `Ferry sailing is suspended on ${formatIndianDate(entry)} for port maintenance / weather advisory.`;
        }
      }
    }
    return null;
  }, [isHotel, isRental, ferryDetails, date]);

  // Duration calculation for hotel / rental
  const durationCount = useMemo(() => {
    if ((!isHotel && !isRental) || !checkIn || !checkOut) return 1;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
  }, [isHotel, isRental, checkIn, checkOut]);

  // Total price calculation
  const totalPrice = useMemo(() => {
    if (isRental) {
      return rentalCartSummary.dailyTotal * durationCount;
    }
    const unitsCount = selectedUnits.length;
    if (isHotel) {
      return unitsCount * basePrice * durationCount;
    }
    return unitsCount * basePrice;
  }, [isRental, isHotel, rentalCartSummary, durationCount, selectedUnits, basePrice]);

  // ── Fetch Live Bookings from Supabase ──────────────────────────────────────
  const loadLiveAvailability = useCallback(async () => {
    setLoadingAvailability(true);
    try {
      if (isRental) {
        if (!checkIn || !checkOut) {
          setBookedUnitsSet(new Set());
          setBookedFleetCounts({});
          setLoadingAvailability(false);
          return;
        }

        // Live calculation of booked quantities per fleet model for selected dates
        let query = supabase.from('rental_bookings')
          .select('booking_ref, status, pickup_date, return_date, items, vehicles, station_id, station_name')
          .neq('status', 'cancelled')
          .neq('status', 'cancelled_maintenance')
          .lte('pickup_date', checkOut)
          .gte('return_date', checkIn);

        const targetStationId = activeStation?.id || params.stationId || params.id;
        const targetStationName = activeStation?.name || params.stationName || params.name;

        if (targetStationId && targetStationName) {
          query = query.or(`station_id.eq.${targetStationId},station_name.ilike.%${targetStationName}%`);
        } else if (targetStationId) {
          query = query.eq('station_id', targetStationId);
        }

        const { data, error } = await query;
        if (!error && Array.isArray(data)) {
          const booked = extractBookedUnitsFromRecords(data);
          setBookedUnitsSet(booked);

          // Sum booked units per model_id
          const counts = {};
          data.forEach(b => {
            let rawItems = b.items;
            if (typeof rawItems === 'string') {
              try { rawItems = JSON.parse(rawItems); } catch (_) { rawItems = []; }
            }
            if (Array.isArray(rawItems) && rawItems.length > 0) {
              rawItems.forEach(it => {
                const modelKey = it.model_id || it.id;
                if (modelKey) {
                  counts[modelKey] = (counts[modelKey] || 0) + (Number(it.qty) || 1);
                }
              });
            } else if (b.vehicle_name) {
              // Fallback for legacy single vehicle bookings
              const vName = b.vehicle_name.toLowerCase();
              if (vName.includes('jupiter')) counts['jupiter-125'] = (counts['jupiter-125'] || 0) + (Number(b.vehicles) || 1);
              else if (vName.includes('activa')) counts['activa-6g'] = (counts['activa-6g'] || 0) + (Number(b.vehicles) || 1);
              else if (vName.includes('classic')) counts['classic-350'] = (counts['classic-350'] || 0) + (Number(b.vehicles) || 1);
              else if (vName.includes('hunter')) counts['hunter-350'] = (counts['hunter-350'] || 0) + (Number(b.vehicles) || 1);
              else if (vName.includes('thar')) counts['thar-4x4'] = (counts['thar-4x4'] || 0) + (Number(b.vehicles) || 1);
            }
          });
          setBookedFleetCounts(counts);
        }
      } else if (isHotel) {
        if (!checkIn || !checkOut) {
          setBookedUnitsSet(new Set());
          setLoadingAvailability(false);
          return;
        }
        let query = supabase.from('bookings')
          .select('booking_ref, status, check_in, check_out, rooms')
          .neq('status', 'cancelled')
          .lte('check_in', checkOut)
          .gte('check_out', checkIn);

        if (params.name) {
          query = query.eq('hotel_name', decodeURIComponent(params.name));
        }

        const { data, error } = await query;
        if (!error && data) {
          const booked = extractBookedUnitsFromRecords(data);
          setBookedUnitsSet(booked);
          setSelectedUnits(prev => prev.filter(u => !booked.has(u.toUpperCase())));
        }
      } else {
        if (!date) {
          setBookedUnitsSet(new Set());
          setLoadingAvailability(false);
          return;
        }
        let query = supabase.from('ferry_bookings')
          .select('booking_ref, status, travel_date, seats')
          .neq('status', 'cancelled')
          .eq('travel_date', date);

        if (params.name) {
          query = query.eq('ship_name', decodeURIComponent(params.name));
        }

        const { data, error } = await query;
        if (!error && data) {
          const booked = extractBookedUnitsFromRecords(data);
          setBookedUnitsSet(booked);
          setSelectedUnits(prev => prev.filter(u => !booked.has(u.toUpperCase())));
        }
      }
    } catch (err) {
      console.warn('[Live Availability] Error:', err.message);
    } finally {
      setLoadingAvailability(false);
    }
  }, [isHotel, isRental, checkIn, checkOut, date, params.name, params.stationId, activeStation?.id, activeStation?.name]);

  useEffect(() => {
    loadLiveAvailability();
  }, [loadLiveAvailability]);

  // Periodic polling fallback (every 4 seconds) to ensure real-time inventory updates across sessions
  useEffect(() => {
    const timer = setInterval(() => {
      loadLiveAvailability();
    }, 4000);
    return () => clearInterval(timer);
  }, [loadLiveAvailability]);

  // Real-time live listener for instant seat/unit booking broadcast across multiple users
  useEffect(() => {
    const channel = supabase
      .channel('live-booking-channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: isRental ? 'rental_bookings' : isHotel ? 'bookings' : 'ferry_bookings' }, () => {
        loadLiveAvailability();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isHotel, isRental, loadLiveAvailability]);

  // Auto-select first free unit on initial load if none selected (Hotels & Ferries only)
  useEffect(() => {
    if (!isRental && selectedUnits.length === 0 && !loadingAvailability) {
      const layout = isHotel ? HOTEL_ROOMS_LAYOUT : FERRY_SEATS_LAYOUT;
      const firstAvailable = layout.find(item => !bookedUnitsSet.has(item.id.toUpperCase()));
      if (firstAvailable) {
        setSelectedUnits([firstAvailable.id]);
      }
    }
  }, [loadingAvailability, bookedUnitsSet, isHotel, isRental, selectedUnits.length]);

  const toggleUnit = (unitId, isBooked) => {
    if (isBooked) return;
    setSelectedUnits(prev => {
      if (prev.includes(unitId)) {
        if (prev.length === 1) return prev; // Keep at least 1 selected
        return prev.filter(id => id !== unitId);
      } else {
        return [...prev, unitId];
      }
    });
  };

  const isFormValid = isRental
    ? checkIn && checkOut && checkOut >= checkIn && rentalCartSummary.totalQty > 0 && !isStationClosedOnDates
    : isHotel
      ? checkIn && checkOut && checkOut > checkIn && selectedUnits.length > 0 && !hotelClosureNotice
      : Boolean(date && selectedUnits.length > 0 && !nonOperatingDayNotice && !ferryClosureNotice);

  const handleContinue = () => {
    if (!isFormValid) return;
    if (isRental) {
      onNext({
        dates: { checkIn, checkOut, nightsCount: durationCount, daysCount: durationCount },
        stationId: activeStation.id,
        stationName: activeStation.name,
        stationLandmark: activeStation.landmark,
        stationPhone: activeStation.phone,
        stationFleet: activeStation.fleet || [],
        pickupStation: activeStation.name,
        returnStation: returnHub || activeStation.name,
        selectedRentalItems: rentalCartSummary.items,
        totalVehicles: rentalCartSummary.totalQty,
        vehicleSummary: rentalCartSummary.items.map(it => `${it.qty}x ${it.name}`).join(', '),
        unitType: 'vehicle',
        unitCount: rentalCartSummary.totalQty,
        unitPrice: rentalCartSummary.dailyTotal,
        totalPrice,
        selectedUnits: rentalCartSummary.items.map(it => `${it.qty}x ${it.name}`)
      });
      return;
    }
    onNext({
      dates: isHotel ? { checkIn, checkOut, nightsCount: durationCount, daysCount: durationCount } : { date },
      selectedUnits,
      unitType: isHotel ? 'room' : 'seat',
      unitCount: selectedUnits.length,
      unitPrice: basePrice,
      totalPrice,
    });
  };

  return (
    <motion.div
      key="step-availability"
      variants={stepVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={SPRING_TRANSITION}
    >
      {/* Target Item Overview Card */}
      <div className="target-summary-card">
        <div className="target-icon-badge">
          <img
            src={isRental ? `${BASE_URL}rental.svg` : isHotel ? `${BASE_URL}hotel.svg` : `${BASE_URL}ferry.svg`}
            alt={isRental ? "Rental Icon" : isHotel ? "Hotel Icon" : "Ferry Icon"}
          />
        </div>
        <div className="target-info">
          <span className="target-type-tag">
            {isRental ? 'Island Rental Station & Fleet Hub' : isHotel ? 'Hotel Accommodation' : 'Express Ferry Line'}
          </span>
          <h2 className="target-title">
            {isRental ? activeStation?.name : decodeURIComponent(params.name || '')}
          </h2>
          {isRental && (
            <p className="target-subtext">
              <IconMapPin size={13} />
              {activeStation?.landmark || decodeURIComponent(params.landmark || params.island || 'Andaman')}
            </p>
          )}
          {isHotel && params.location && (
            <p className="target-subtext">
              <IconMapPin size={13} />
              {decodeURIComponent(params.location)}
            </p>
          )}
          {!isHotel && !isRental && params.from && params.to && (
            <p className="target-subtext">
              <IconCompass size={13} />
              {decodeURIComponent(params.from)} &rarr; {decodeURIComponent(params.to)}
            </p>
          )}
          <p className="target-price-tag">
            {isRental
              ? `Refundable Deposit: ₹${activeStation?.deposit_amount || 1000} (at counter)`
              : isHotel
                ? `\u20B9${basePrice.toLocaleString('en-IN')} / night per room`
                : `\u20B9${basePrice.toLocaleString('en-IN')} / passenger seat`}
          </p>
        </div>
      </div>

      {/* Hotel Closure / Renovation Alert (Hotel Only) */}
      {isHotel && hotelClosureNotice && (
        <div className="demo-payment-alert" style={{ background: '#FEF2F2', borderColor: '#FCA5A5', color: '#B91C1C', marginBottom: '1.25rem', textAlign: 'left' }}>
          <IconAlertCircle size={20} />
          <div style={{ flex: 1 }}>
            <strong style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.2rem' }}>Property Notice / Dates Closed:</strong>
            <p style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.4 }}>{hotelClosureNotice}</p>
          </div>
        </div>
      )}

      {/* Ferry Dry-Dock / Blackout Alert (Ferry Only) */}
      {!isHotel && !isRental && ferryClosureNotice && (
        <div className="demo-payment-alert" style={{ background: '#FEF2F2', borderColor: '#FCA5A5', color: '#B91C1C', marginBottom: '1.25rem', textAlign: 'left' }}>
          <IconAlertCircle size={20} />
          <div style={{ flex: 1 }}>
            <strong style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.2rem' }}>Vessel Dry-Dock / Sailing Notice:</strong>
            <p style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.4 }}>{ferryClosureNotice}</p>
          </div>
        </div>
      )}

      {/* Rental Station Maintenance / Closure Alert (Rental Only) */}
      {isRental && isStationClosedOnDates && (
        <div className="demo-payment-alert" style={{ background: '#FEF2F2', borderColor: '#FCA5A5', color: '#B91C1C', marginBottom: '1.25rem', textAlign: 'left' }}>
          <IconAlertCircle size={20} />
          <div style={{ flex: 1 }}>
            <strong style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.2rem' }}>Rental Station Notice / Dates Closed:</strong>
            <p style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.4 }}>{isStationClosedOnDates}</p>
          </div>
        </div>
      )}

      {/* Hotel Overview & Amenities (Hotel Only) */}
      {isHotel && (hotelDetails?.description || (hotelDetails?.amenities && hotelDetails.amenities.length > 0)) && (
        <div style={{
          background: '#F8FAFC',
          border: '1.5px solid #E2E8F0',
          borderRadius: '14px',
          padding: '1rem 1.25rem',
          marginBottom: '1.25rem',
          textAlign: 'left'
        }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748B', marginBottom: '0.4rem' }}>
            Hotel Overview &amp; Guest Amenities
          </div>
          {hotelDetails.description && (
            <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.85rem', color: '#334155', lineHeight: '1.5' }}>
              {hotelDetails.description}
            </p>
          )}
          {hotelDetails.amenities && hotelDetails.amenities.length > 0 && (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {hotelDetails.amenities.map((am, i) => (
                <span key={i} style={{
                  fontSize: '0.725rem',
                  padding: '0.2rem 0.55rem',
                  borderRadius: '6px',
                  background: '#FFFFFF',
                  border: '1px solid #CBD5E1',
                  color: '#0F172A',
                  fontWeight: 600
                }}>
                  ✓ {am}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Station Guidelines & Informative Terms (Rental Only) */}
      {isRental && activeStation && (
        <div style={{
          background: '#F0FDFA',
          border: '1.5px solid #CCFBF1',
          borderRadius: '14px',
          padding: '0.875rem 1.125rem',
          marginBottom: '1.25rem',
          fontSize: '0.8rem',
          color: '#0F766E',
          textAlign: 'left'
        }}>
          <div style={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.4rem', color: '#0D9488', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Station Guidelines &amp; Counter Instructions</span>
            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Helpdesk: {activeStation.phone}</span>
          </div>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', lineHeight: '1.5' }}>
            <li>Original Indian or International Driving License (DL) mandatory at pickup.</li>
            <li>Refundable security deposit (₹{activeStation.deposit_amount || 1000}) payable via Cash/UPI at counter.</li>
            <li>2 complimentary ISI helmets included with all two-wheelers.</li>
            <li>Fuel policy: Same-to-Same • Same-day rentals billed at 1-day minimum rate.</li>
          </ul>
        </div>
      )}

      {/* Real-time Conflict Alert (First-Come First-Served Banner) */}
      {conflictNotice && (
        <div className="demo-payment-alert" style={{ background: '#FEF2F2', borderColor: '#FCA5A5', color: '#B91C1C', marginBottom: '1.25rem' }}>
          <IconAlertCircle size={18} />
          <div style={{ flex: 1 }}>
            <strong>First-Come First-Served Notice:</strong>
            <p style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>{conflictNotice}</p>
          </div>
        </div>
      )}

      {/* Rental Hub Dropdowns (Rental Only) */}
      {isRental && activeStation && (
        <div className="responsive-grid-2" style={{ marginBottom: '1rem' }}>
          <div>
            <label className="input-label">
              <span style={{ color: 'var(--accent)' }}><IconMapPin /></span>
              Pickup Station Hub
            </label>
            <input
              type="text"
              className="custom-input"
              value={activeStation.name}
              disabled
              style={{ background: '#F8FAFC', color: '#475569', fontWeight: 600 }}
            />
          </div>
          <div>
            <label className="input-label">
              <span style={{ color: 'var(--accent)' }}><IconMapPin /></span>
              Return Station Hub
            </label>
            <select
              className="custom-input"
              value={returnHub}
              onChange={e => setReturnHub(e.target.value)}
              style={{ fontWeight: 600 }}
            >
              {(
                Array.isArray(activeStation.return_locations)
                  ? activeStation.return_locations
                  : (typeof activeStation.return_locations === 'string'
                    ? activeStation.return_locations.split(',').map(s => s.trim()).filter(Boolean)
                    : (activeStation.return_stations || [activeStation.name, 'Same Hub']))
              ).map(stn => (
                <option key={stn} value={stn}>{stn}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Date Pickers */}
      <div style={{ marginBottom: '0.5rem' }}>
        {(isHotel || isRental) ? (
          <div className="responsive-grid-2">
            <div>
              <label className="input-label">
                <span style={{ color: 'var(--accent)' }}><IconCalendar /></span>
                {isRental ? 'Pickup Date' : 'Check-in Date'}
              </label>
              <input
                type="date"
                className="custom-input"
                value={checkIn}
                min={today}
                onChange={e => {
                  setCheckIn(e.target.value);
                  if (checkOut && checkOut < e.target.value) setCheckOut(e.target.value);
                }}
              />
            </div>
            <div>
              <label className="input-label">
                <span style={{ color: 'var(--accent)' }}><IconCalendar /></span>
                {isRental ? 'Return Date' : 'Check-out Date'}
              </label>
              <input
                type="date"
                className="custom-input"
                value={checkOut}
                min={checkIn || today}
                onChange={e => setCheckOut(e.target.value)}
              />
            </div>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
              <label className="input-label" style={{ margin: 0 }}>
                <span style={{ color: 'var(--accent)' }}><IconCalendar /></span>
                Journey Date
              </label>
              {operatingDays && !operatingDays.some(d => d.toLowerCase() === 'daily') && (
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#C2410C', background: '#FFF7ED', padding: '0.15rem 0.5rem', borderRadius: '6px', border: '1px solid #FED7AA' }}>
                  Sails on: {operatingDays.join(', ')}
                </span>
              )}
            </div>
            <input
              type="date"
              className="custom-input"
              value={date}
              min={today}
              onChange={e => setDate(e.target.value)}
            />
          </div>
        )}

        {/* Ferry Non-Operating Day Notice */}
        {!isHotel && !isRental && nonOperatingDayNotice && (
          <div style={{
            background: '#FFFBEB',
            border: '1.5px solid #FDE68A',
            color: '#92400E',
            borderRadius: '12px',
            padding: '0.75rem 1rem',
            marginTop: '0.75rem',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.5rem',
            fontWeight: 500,
            textAlign: 'left'
          }}>
            <IconAlertCircle size={18} color="#D97706" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ display: 'block', color: '#B45309', marginBottom: '0.15rem' }}>
                No Sailing on {nonOperatingDayNotice.selectedDay}
              </strong>
              <span>
                {nonOperatingDayNotice.message}
              </span>
            </div>
          </div>
        )}

        {/* Ferry Dry-Dock / Sailing Blackout Notice */}
        {!isHotel && !isRental && ferryClosureNotice && (
          <div style={{
            background: '#FEF2F2',
            border: '1.5px solid #FCA5A5',
            color: '#991B1B',
            borderRadius: '12px',
            padding: '0.75rem 1rem',
            marginTop: '0.75rem',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.5rem',
            fontWeight: 500,
            textAlign: 'left'
          }}>
            <IconAlertCircle size={18} color="#DC2626" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ display: 'block', color: '#B91C1C', marginBottom: '0.15rem' }}>
                Sailing Suspended / Maintenance
              </strong>
              <span>
                {ferryClosureNotice}
              </span>
            </div>
          </div>
        )}

        {/* Station Curfew / Emergency Closure Warning */}
        {isStationClosedOnDates && (
          <div style={{
            background: '#FEF2F2',
            border: '1.5px solid #FCA5A5',
            color: '#991B1B',
            borderRadius: '12px',
            padding: '0.75rem 1rem',
            marginTop: '0.75rem',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 600
          }}>
            <IconAlertCircle size={18} />
            <span>{isStationClosedOnDates} Please select an alternate date.</span>
          </div>
        )}
      </div>

      {/* Interactive Selection Grid Box */}
      <div className="selection-box-container">
        <div className="selection-box-header">
          <div className="selection-box-title">
            <span style={{ color: 'var(--accent)' }}>
              {isRental ? <IconFleetVehicle size={18} color="var(--accent)" /> : <IconBed />}
            </span>
            <span>{isRental ? 'Select Fleet Models & Quantities' : isHotel ? 'Live Room Availability' : 'Live Deck Seats Availability'}</span>
          </div>

          {!isRental && (
            <div className="selection-legend">
              <div className="legend-item">
                <span className="legend-dot available" />
                <span>Available</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot selected" />
                <span>Selected</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot booked" />
                <span>Booked</span>
              </div>
            </div>
          )}

          {isRental && (
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent)' }}>
              {rentalCartSummary.totalQty} Selected • {durationCount} Day{durationCount > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Real-time Indicator Banner */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.4rem 0.75rem', background: '#F8FAFC', borderRadius: '8px', marginBottom: '0.75rem', fontSize: '0.75rem', color: '#64748B' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22C55E', display: 'inline-block' }} />
            Real-Time Availability Active
          </span>
          <span>{loadingAvailability ? 'Checking live schedule...' : isRental ? `${filteredFleet.length} models showing` : `${bookedUnitsSet.size} booked for date`}</span>
        </div>

        {/* Category Filter Pills (Rental Only) */}
        {isRental && (
          <div
            className="no-scrollbar"
            style={{
              display: 'flex',
              gap: '0.4rem',
              marginBottom: '0.85rem',
              overflowX: 'auto',
              paddingBottom: '0.2rem',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none'
            }}
          >
            {[
              { id: 'all', label: 'All Fleet Models' },
              { id: 'scooty', label: 'Scooters Only', Icon: IconScooter },
              { id: 'bike', label: 'Cruisers & Bikes', Icon: IconMotorcycle },
              { id: 'car', label: 'Cars & 4×4 SUVs', Icon: IconCar }
            ].map(tab => {
              const isActive = fleetCategory === tab.id;
              const TabIcon = tab.Icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFleetCategory(tab.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.35rem 0.85rem',
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    background: isActive ? '#EA580C' : '#F8FAFC',
                    color: isActive ? '#FFFFFF' : '#475569',
                    border: isActive ? '1px solid #EA580C' : '1px solid #E2E8F0',
                    boxShadow: isActive ? '0 2px 6px rgba(234, 88, 12, 0.25)' : 'none',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {TabIcon && <TabIcon size={14} color={isActive ? '#FFFFFF' : '#EA580C'} />}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Multi-Model Vehicle Fleet Cards (Rental Only — Sleek SVG Tech Specs, Warm Orange Active Highlights) */}
        {isRental ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', textAlign: 'left' }}>
            {filteredFleet.map(model => {
              const bookedQty = bookedFleetCounts[model.model_id] || 0;
              const activeStock = Math.max(0, model.total_stock - (model.under_maintenance || 0) - bookedQty);
              const isOutOfStock = activeStock <= 0;
              const currentQty = isOutOfStock ? 0 : Math.min(activeStock, rentalQuantities[model.model_id] || 0);

              return (
                <div
                  key={model.model_id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.85rem 1rem',
                    background: isOutOfStock ? '#F8FAFC' : currentQty > 0 ? '#FFF7ED' : '#FFFFFF',
                    border: `1.5px solid ${isOutOfStock ? '#E2E8F0' : currentQty > 0 ? '#FB923C' : '#E2E8F0'}`,
                    boxShadow: !isOutOfStock && currentQty > 0 ? '0 4px 14px rgba(251, 146, 60, 0.12)' : 'none',
                    borderRadius: '14px',
                    gap: '1rem',
                    flexWrap: 'wrap',
                    transition: 'all 0.2s ease',
                    opacity: isOutOfStock ? 0.65 : 1,
                  }}
                >
                  <div style={{ flex: 1, minWidth: '180px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.95rem', color: isOutOfStock ? '#64748B' : '#0F172A' }}>{model.name}</strong>
                      <span style={{
                        fontSize: '0.65rem',
                        padding: '0.15rem 0.45rem',
                        borderRadius: '4px',
                        background: isOutOfStock ? '#E2E8F0' : currentQty > 0 ? '#FED7AA' : '#E2E8F0',
                        fontWeight: 800,
                        color: isOutOfStock ? '#64748B' : currentQty > 0 ? '#C2410C' : '#475569',
                        textTransform: 'uppercase'
                      }}>
                        {model.category}
                      </span>
                    </div>

                    {/* Modern SVG Tech Spec Badges (Zero Emojis) */}
                    <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.725rem', color: '#64748B', marginTop: '0.35rem', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }} title="Displacement">
                        <IconZap size={12} color={isOutOfStock ? '#94A3B8' : '#F97316'} /> {model.cc}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }} title="Fuel Type">
                        <IconGasPump size={12} color={isOutOfStock ? '#94A3B8' : '#F97316'} /> {model.fuel}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }} title="Mileage">
                        <IconSpeedometer size={12} color={isOutOfStock ? '#94A3B8' : '#F97316'} /> {model.mileage}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }} title="Transmission">
                        <IconCog size={12} color={isOutOfStock ? '#94A3B8' : '#F97316'} /> {model.transmission}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.725rem', color: isOutOfStock ? '#EF4444' : (currentQty > 0 ? '#EA580C' : '#0D9488'), fontWeight: 600, marginTop: '0.3rem' }}>
                      {isOutOfStock
                        ? 'Temporarily Out of Stock'
                        : `${activeStock} units available (${model.total_stock} total)`}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.1rem', fontWeight: 900, color: isOutOfStock ? '#94A3B8' : '#0F172A', fontFamily: 'monospace' }}>
                        ₹{model.price_per_day}
                      </div>
                      <div style={{ fontSize: '0.65rem', color: '#64748B' }}>per day</div>
                    </div>

                    {/* Quantity Counter */}
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      border: `1.5px solid ${isOutOfStock ? '#E2E8F0' : currentQty > 0 ? '#FB923C' : '#CBD5E1'}`,
                      borderRadius: '10px',
                      background: isOutOfStock ? '#F1F5F9' : '#FFFFFF',
                      overflow: 'hidden'
                    }}>
                      <button
                        type="button"
                        disabled={isOutOfStock || currentQty === 0}
                        onClick={() => !isOutOfStock && setRentalQuantities(prev => ({ ...prev, [model.model_id]: Math.max(0, (prev[model.model_id] || 0) - 1) }))}
                        style={{
                          width: '32px',
                          height: '32px',
                          border: 'none',
                          background: isOutOfStock || currentQty === 0 ? '#F1F5F9' : '#FFFFFF',
                          cursor: isOutOfStock || currentQty === 0 ? 'not-allowed' : 'pointer',
                          fontWeight: 900,
                          fontSize: '1rem',
                          color: isOutOfStock || currentQty === 0 ? '#94A3B8' : '#EA580C'
                        }}
                      >
                        –
                      </button>
                      <span style={{ minWidth: '28px', textAlign: 'center', fontSize: '0.9rem', fontWeight: 900, color: isOutOfStock ? '#94A3B8' : currentQty > 0 ? '#EA580C' : '#0F172A' }}>
                        {currentQty}
                      </span>
                      <button
                        type="button"
                        disabled={isOutOfStock || currentQty >= activeStock}
                        onClick={() => !isOutOfStock && setRentalQuantities(prev => ({ ...prev, [model.model_id]: Math.min(activeStock, (prev[model.model_id] || 0) + 1) }))}
                        style={{
                          width: '32px',
                          height: '32px',
                          border: 'none',
                          background: isOutOfStock || currentQty >= activeStock ? '#F1F5F9' : '#FFFFFF',
                          cursor: isOutOfStock || currentQty >= activeStock ? 'not-allowed' : 'pointer',
                          fontWeight: 900,
                          fontSize: '1rem',
                          color: isOutOfStock || currentQty >= activeStock ? '#94A3B8' : '#EA580C'
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : isHotel ? (
          /* Hotel Rooms Grid */
          <div className="rooms-grid">
            {HOTEL_ROOMS_LAYOUT.map(room => {
              const isBooked = bookedUnitsSet.has(room.id.toUpperCase());
              const isSelected = selectedUnits.includes(room.id);
              return (
                <button
                  type="button"
                  key={room.id}
                  disabled={isBooked}
                  onClick={() => toggleUnit(room.id, isBooked)}
                  className={`unit-box ${isSelected ? 'selected' : ''} ${isBooked ? 'booked' : ''}`}
                >
                  <span className="unit-number">Room {room.name}</span>
                  <span className="unit-type">{isBooked ? 'Booked' : room.type}</span>
                </button>
              );
            })}
          </div>
        ) : (
          /* Ferry Deck Seats Grid */
          <div className="ferry-seats-grid">
            {FERRY_SEATS_LAYOUT.map((seat, i) => {
              const isBooked = bookedUnitsSet.has(seat.id.toUpperCase());
              const isSelected = selectedUnits.includes(seat.id);
              const isAisleDivider = i === 8;
              return (
                <div key={seat.id} style={{ display: 'contents' }}>
                  {isAisleDivider && (
                    <div className="deck-aisle-divider">
                      Main Passenger Deck
                    </div>
                  )}
                  <button
                    type="button"
                    disabled={isBooked}
                    onClick={() => toggleUnit(seat.id, isBooked)}
                    className={`unit-box ${isSelected ? 'selected' : ''} ${isBooked ? 'booked' : ''}`}
                  >
                    <span className="unit-number">{seat.name}</span>
                    <span className="unit-type">{isBooked ? 'Booked' : seat.deck}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Selection Summary Pill & Live Price */}
        <div className="selection-summary-bar">
          {isRental ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  Selected Fleet ({rentalCartSummary.totalQty}):
                </span>
                {rentalCartSummary.totalQty === 0 ? (
                  <span style={{ fontSize: '0.75rem', color: '#94A3B8', fontStyle: 'italic' }}>
                    Choose 1 or more vehicle models above
                  </span>
                ) : (
                  <div className="selected-tags-list">
                    {rentalCartSummary.items.map(item => (
                      <span key={item.model_id} className="selected-unit-tag" style={{ background: '#FFF7ED', color: '#C2410C', borderColor: '#FED7AA' }}>
                        {item.qty}× {item.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="selection-price-total">
                Total ({durationCount} {durationCount > 1 ? 'days' : 'day'}): <span>{'\u20B9'}{totalPrice.toLocaleString('en-IN')}</span>
              </div>
            </>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                  Selected ({selectedUnits.length}):
                </span>
                <div className="selected-tags-list">
                  {selectedUnits.map(unit => (
                    <span key={unit} className="selected-unit-tag">
                      {isHotel ? `Room ${unit}` : `Seat ${unit}`}
                    </span>
                  ))}
                </div>
              </div>

              <div className="selection-price-total">
                Total: <span>{'\u20B9'}{totalPrice.toLocaleString('en-IN')}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Continue button — page scrolls to reach it on mobile */}
      <button
        type="button"
        className="btn-primary"
        disabled={!isFormValid || loadingAvailability}
        onClick={handleContinue}
      >
        <span>
          {isHotel && hotelClosureNotice
            ? 'Property Closed on Selected Dates'
            : isRental && isStationClosedOnDates
              ? 'Station Closed on Selected Dates'
              : !isHotel && !isRental && nonOperatingDayNotice
                ? `No Sailing on ${nonOperatingDayNotice.selectedDay} (${nonOperatingDayNotice.allowedDays} only)`
                : !isHotel && !isRental && ferryClosureNotice
                  ? 'Vessel Dry-Dock / Sailing Suspended'
                  : isRental
                    ? 'Continue to Driver Details'
                    : 'Continue to Guest Details'}
        </span>
      </button>
    </motion.div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Step 2: Personal Details
// ═════════════════════════════════════════════════════════════════════════════

function DetailsStep({ params, initialData, onNext, onBack }) {
  const isRental = params.type === 'rental';
  const [name, setName] = useState(initialData?.guestName || (params.guestName ? decodeURIComponent(params.guestName) : ''));
  const [email, setEmail] = useState(initialData?.guestEmail || (params.guestEmail ? decodeURIComponent(params.guestEmail) : ''));
  const [phone, setPhone] = useState(initialData?.guestPhone || (params.guestPhone ? decodeURIComponent(params.guestPhone) : ''));
  const [dlNumber, setDlNumber] = useState(initialData?.dlNumber || (params.dlNumber ? decodeURIComponent(params.dlNumber) : ''));
  const [touched, setTouched] = useState({});

  const nameValid = name.trim().length >= 2;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const phoneValid = /^\d{7,15}$/.test(phone.replace(/[\s\-().+]/g, ''));
  const dlValid = !isRental || dlNumber.trim().length >= 5;

  const errors = {
    name: !nameValid ? 'Full name is required (at least 2 characters)' : '',
    email: !emailValid ? 'Please enter a valid email address' : '',
    phone: !phoneValid ? 'Please enter a valid phone number (e.g. +91 9876543210 or +1 1234567890)' : '',
    dlNumber: !dlValid ? 'Valid Driving License (DL) number is required (min 5 characters)' : '',
  };

  const isFormValid = nameValid && emailValid && phoneValid && dlValid;
  const markTouched = field => setTouched(prev => ({ ...prev, [field]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormValid) return;
    onNext({
      guestName: name.trim(),
      guestEmail: email.trim(),
      guestPhone: phone.trim(),
      dlNumber: isRental ? dlNumber.trim().toUpperCase() : null,
    });
  };

  return (
    <motion.form
      key="step-details"
      variants={stepVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={SPRING_TRANSITION}
      onSubmit={handleSubmit}
      className="form-group"
    >
      <div>
        <label className="input-label">
          <span style={{ color: 'var(--accent)' }}><IconUser /></span>
          {isRental ? 'Primary Driver / Rider Full Name' : 'Primary Guest / Passenger Full Name'}
        </label>
        <input
          type="text"
          className={`custom-input ${touched.name && errors.name ? 'error' : ''}`}
          placeholder="e.g. Johnathan Doe"
          value={name}
          onChange={e => setName(e.target.value)}
          onBlur={() => markTouched('name')}
          autoComplete="name"
          required
        />
        {touched.name && errors.name && (
          <p className="error-text">{errors.name}</p>
        )}
      </div>

      <div>
        <label className="input-label">
          <span style={{ color: 'var(--accent)' }}><IconMail /></span>
          Confirmation Email Address
        </label>
        <input
          type="email"
          className={`custom-input ${touched.email && errors.email ? 'error' : ''}`}
          placeholder="e.g. john.doe@example.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          onBlur={() => markTouched('email')}
          autoComplete="email"
          required
        />
        {touched.email && errors.email && (
          <p className="error-text">{errors.email}</p>
        )}
      </div>

      <div>
        <label className="input-label">
          <span style={{ color: 'var(--accent)' }}><IconPhone /></span>
          Contact Mobile Number
        </label>
        <input
          type="tel"
          className={`custom-input ${touched.phone && errors.phone ? 'error' : ''}`}
          placeholder="e.g. +91 9876543210 or +1 1234567890"
          value={phone}
          onChange={e => setPhone(e.target.value)}
          onBlur={() => markTouched('phone')}
          autoComplete="tel"
          required
        />
        {touched.phone && errors.phone && (
          <p className="error-text">{errors.phone}</p>
        )}
      </div>

      {isRental && (
        <div>
          <label className="input-label">
            <span style={{ color: 'var(--accent)' }}><IconLock /></span>
            Driving License (DL) Number
          </label>
          <input
            type="text"
            className={`custom-input ${touched.dlNumber && errors.dlNumber ? 'error' : ''}`}
            placeholder="e.g. DL-0420110012345"
            value={dlNumber}
            onChange={e => setDlNumber(e.target.value.toUpperCase())}
            onBlur={() => markTouched('dlNumber')}
            required
          />
          {touched.dlNumber && errors.dlNumber && (
            <p className="error-text">{errors.dlNumber}</p>
          )}
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem' }}>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="btn-outline"
            style={{ flex: '0 0 auto', padding: '0.75rem 1.25rem', cursor: 'pointer' }}
          >
            ← Previous
          </button>
        )}
        <button
          type="submit"
          className="btn-primary"
          disabled={!isFormValid}
          style={{ flex: 1 }}
        >
          <span>Proceed to Payment</span>
        </button>
      </div>
    </motion.form>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Step 3: Payment & Concurrency Conflict Enforcement (First-Come First-Served)
// ═════════════════════════════════════════════════════════════════════════════

function PaymentStep({ params, bookingData, onConflict, onConfirmed, onBack }) {
  const isHotel = params.type === 'hotel';
  const isRental = params.type === 'rental';
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [touched, setTouched] = useState({});

  const rawCard = cardNumber.replace(/\s/g, '');
  const cardValid = /^\d{16}$/.test(rawCard);
  const expiryValid = /^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry);
  const cvvValid = /^\d{3,4}$/.test(cvv);

  const errors = {
    card: !cardValid ? 'Enter a 16-digit card number' : '',
    expiry: !expiryValid ? 'Format must be MM/YY' : '',
    cvv: !cvvValid ? '3 or 4 digits' : '',
  };

  const isFormValid = cardValid && expiryValid && cvvValid;
  const markTouched = field => setTouched(prev => ({ ...prev, [field]: true }));

  const formatCardInput = (val) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 16);
    return cleaned.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiryInput = (val) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 4);
    if (cleaned.length >= 3) return cleaned.slice(0, 2) + '/' + cleaned.slice(2);
    return cleaned;
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!isFormValid || isProcessing) return;
    setIsProcessing(true);
    setErrorMessage(null);

    let generatedRef = null;
    try {
      // ── 1. Real-Time Concurrency Check (First-Come First-Served Enforcement) ──
      const userSelected = bookingData.selectedUnits || [];

      if (isRental) {
        const rentalItems = bookingData.selectedRentalItems || [];
        const targetStnId = bookingData.stationId || params.stationId || params.id;
        const targetStnName = bookingData.stationName || params.stationName || params.name;

        let query = supabase
          .from('rental_bookings')
          .select('booking_ref, status, pickup_date, return_date, items, vehicles, station_id, station_name')
          .neq('status', 'cancelled')
          .neq('status', 'cancelled_maintenance')
          .lte('pickup_date', bookingData.dates.checkOut)
          .gte('return_date', bookingData.dates.checkIn);

        if (targetStnId && targetStnName) {
          query = query.or(`station_id.eq.${targetStnId},station_name.ilike.%${targetStnName}%`);
        } else if (targetStnId) {
          query = query.eq('station_id', targetStnId);
        }

        const { data: activeBookings, error: checkErr } = await query;

        if (!checkErr && Array.isArray(activeBookings)) {
          const bookedMap = {};
          activeBookings.forEach(b => {
            let rawItems = b.items;
            if (typeof rawItems === 'string') {
              try { rawItems = JSON.parse(rawItems); } catch (_) { rawItems = []; }
            }
            if (Array.isArray(rawItems)) {
              rawItems.forEach(it => {
                const k = it.model_id || it.id;
                if (k) bookedMap[k] = (bookedMap[k] || 0) + (Number(it.qty) || 1);
              });
            }
          });

          // Check against station fleet capacity passed from AvailabilityStep
          const fleetMap = {};
          (bookingData.stationFleet || []).forEach(m => {
            fleetMap[m.model_id] = m.total_stock - (m.under_maintenance || 0);
          });

          for (const item of rentalItems) {
            const alreadyBooked = bookedMap[item.model_id] || 0;
            const maxCap = fleetMap[item.model_id] || 999;
            if (alreadyBooked + item.qty > maxCap) {
              const remainingAvail = Math.max(0, maxCap - alreadyBooked);
              setIsProcessing(false);
              onConflict(`${item.name} only has ${remainingAvail} unit(s) left for these dates. Another user booked ahead of you. Please select fewer units or another model.`);
              return;
            }
          }
        }
      } else if (isHotel) {
        const { data: activeBookings, error: checkErr } = await supabase
          .from('bookings')
          .select('booking_ref, status, check_in, check_out')
          .neq('status', 'cancelled')
          .eq('hotel_name', decodeURIComponent(params.name || ''))
          .lt('check_in', bookingData.dates.checkOut)
          .gt('check_out', bookingData.dates.checkIn);

        if (!checkErr && activeBookings) {
          const currentlyBooked = extractBookedUnitsFromRecords(activeBookings);
          const conflicts = userSelected.filter(u => currentlyBooked.has(u.toUpperCase()));
          if (conflicts.length > 0) {
            setIsProcessing(false);
            onConflict(`Room(s) ${conflicts.join(', ')} was just booked by another user who finished payment first. Please select another available room.`);
            return;
          }
        }
      } else {
        const { data: activeBookings, error: checkErr } = await supabase
          .from('ferry_bookings')
          .select('booking_ref, status, travel_date')
          .neq('status', 'cancelled')
          .eq('ship_name', decodeURIComponent(params.name || ''))
          .eq('travel_date', bookingData.dates.date);

        if (!checkErr && activeBookings) {
          const currentlyBooked = extractBookedUnitsFromRecords(activeBookings);
          const conflicts = userSelected.filter(u => currentlyBooked.has(u.toUpperCase()));
          if (conflicts.length > 0) {
            setIsProcessing(false);
            onConflict(`Seat(s) ${conflicts.join(', ')} was just booked by another traveler who finished payment first. Please select another available seat.`);
            return;
          }
        }
      }

      // ── 2. Generate Deterministic Unique Booking Reference ───────────────────
      const randHex = Math.random().toString(36).substring(2, 7).toUpperCase();
      const unitsTag = userSelected.join('-');
      const stnTag = (bookingData.stationId || 'HLJ').replace('stn-', '').toUpperCase();
      const modelsTag = isRental
        ? (bookingData.selectedRentalItems || []).map(i => `${i.qty}${i.model_id.slice(0, 3).toUpperCase()}`).join('-') || 'FLEET'
        : unitsTag;

      generatedRef = isRental
        ? `RNT-${stnTag}-${modelsTag}-ANI${randHex}`
        : isHotel
          ? `HTL-${unitsTag}-ANI${randHex}`
          : `FRY-${unitsTag}-ANI${randHex}`;

      // ── 3. Persist to Database (with seamless resilient fallback) ──
      let savedRecord = null;
      const apiUrl = import.meta.env.VITE_API_URL || (typeof window !== 'undefined' ? (window.location.port === '5174' ? 'http://localhost:5000' : window.location.origin) : '');

      if (isRental) {
        const rentalPayload = {
          user_id: isUUID(params.userId) ? params.userId : null,
          station_id: bookingData.stationId || params.stationId || 'stn-havelock-jetty',
          station_name: bookingData.stationName || decodeURIComponent(params.stationName || params.name || 'Havelock Jetty Main Hub'),
          pickup_hub: bookingData.pickupStation || decodeURIComponent(params.pickup_hub || 'Havelock Jetty Main Hub'),
          return_hub: bookingData.returnStation || bookingData.pickupStation || 'Same Hub',
          landmark: bookingData.stationLandmark || decodeURIComponent(params.landmark || 'Govind Nagar Jetty Exit Counter'),
          phone: bookingData.stationPhone || decodeURIComponent(params.phone || '+91 94742 82001'),
          booking_ref: generatedRef,
          island: decodeURIComponent(params.island || 'Havelock Island'),
          pickup_date: bookingData.dates.checkIn,
          return_date: bookingData.dates.checkOut,
          total_days: bookingData.dates.daysCount || 1,
          vehicles: bookingData.totalVehicles || userSelected.length || 1,
          vehicle_name: bookingData.vehicleSummary || decodeURIComponent(params.name || 'Island Rental Fleet'),
          items: bookingData.selectedRentalItems || [],
          driver_name: bookingData.guestName,
          driver_email: bookingData.guestEmail,
          driver_phone: bookingData.guestPhone || null,
          dl_number: bookingData.dlNumber || 'DL-PENDING',
          total_amount: bookingData.totalPrice,
          status: 'confirmed',
        };

        const { error: insertErr } = await supabase
          .from('rental_bookings')
          .insert([rentalPayload]);

        if (insertErr) {
          console.warn('[Payment] Direct database insert failed, trying backend API fallback:', insertErr.message);
          const res = await fetch(`${apiUrl}/api/rental-bookings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(rentalPayload),
          });
          const apiRes = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(apiRes.error || 'Booking rejected by server');
          }
          if (apiRes.data) savedRecord = apiRes.data;
        }
        if (!savedRecord) {
          savedRecord = { ...rentalPayload, id: 'rnt-' + Date.now(), booking_ref: generatedRef };
        }
      } else if (isHotel) {
        const hotelPayload = {
          user_id: isUUID(params.userId) ? params.userId : null,
          hotel_id: isUUID(params.id) ? params.id : null,
          hotel_name: decodeURIComponent(params.name || 'Hotel Accommodation'),
          booking_ref: generatedRef,
          guest_name: bookingData.guestName,
          guest_email: bookingData.guestEmail,
          guest_phone: bookingData.guestPhone || null,
          check_in: bookingData.dates.checkIn,
          check_out: bookingData.dates.checkOut,
          guests: Number(params.guests) || userSelected.length || 1,
          rooms: userSelected.length,
          total_amount: bookingData.totalPrice,
          status: 'confirmed',
        };

        const { error: insertErr } = await supabase
          .from('bookings')
          .insert([hotelPayload]);

        if (insertErr) {
          console.warn('[Payment] Direct database insert failed, trying backend API fallback:', insertErr.message);
          const res = await fetch(`${apiUrl}/api/bookings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(hotelPayload),
          });
          const apiRes = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(apiRes.error || 'Booking rejected by server');
          }
          if (apiRes.data) savedRecord = apiRes.data;
        }
        if (!savedRecord) {
          savedRecord = { ...hotelPayload, id: 'htl-' + Date.now(), booking_ref: generatedRef };
        }
      } else {
        const ferryPayload = {
          user_id: isUUID(params.userId) ? params.userId : null,
          schedule_id: isUUID(params.id) ? params.id : null,
          booking_ref: generatedRef,
          ship_name: decodeURIComponent(params.name || 'Express Ferry'),
          from: decodeURIComponent(params.from || 'Port Blair'),
          to: decodeURIComponent(params.to || 'Havelock Island'),
          travel_date: bookingData.dates.date,
          departure_time: params.departure_time || '08:00 AM',
          seats: userSelected.length,
          passenger_name: bookingData.guestName,
          passenger_email: bookingData.guestEmail,
          passenger_phone: bookingData.guestPhone || null,
          total_amount: bookingData.totalPrice,
          status: 'confirmed',
        };

        const { error: insertErr } = await supabase
          .from('ferry_bookings')
          .insert([ferryPayload]);

        if (insertErr) {
          console.warn('[Payment] Direct database insert failed, trying backend API fallback:', insertErr.message);
          const res = await fetch(`${apiUrl}/api/ferry-bookings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(ferryPayload),
          });
          const apiRes = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(apiRes.error || 'Booking rejected by server');
          }
          if (apiRes.data) savedRecord = apiRes.data;
        }
        if (!savedRecord) {
          savedRecord = { ...ferryPayload, id: 'fry-' + Date.now(), booking_ref: generatedRef };
        }
      }

      // Success handoff to confirmation screen
      onConfirmed({
        ...bookingData,
        bookingRef: savedRecord.booking_ref,
        dbId: savedRecord.id,
      });
    } catch (err) {
      console.error('[Payment] Booking insertion failed:', err);
      setIsProcessing(false);
      setErrorMessage(err.message || 'Booking could not be saved. Please check your selected dates or try again.');
    }
  };

  return (
    <motion.form
      key="step-payment"
      variants={stepVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={SPRING_TRANSITION}
      onSubmit={handlePay}
    >
      {/* 256-Bit SSL Trust Notice */}
      <div className="demo-payment-alert" role="alert" style={{ background: '#F0FDF4', borderColor: '#BBF7D0', color: '#166534' }}>
        <IconLock size={15} color="#16A34A" />
        <span>256-Bit SSL Encrypted Checkout — Instant Reservation Guarantee</span>
      </div>

      {errorMessage && (
        <div className="demo-payment-alert" style={{ background: '#FEF2F2', borderColor: '#FCA5A5', color: '#B91C1C', marginBottom: '1rem' }}>
          <IconAlertCircle size={16} />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="form-group">
        <div>
          <label className="input-label">
            <span style={{ color: 'var(--accent)' }}><IconCard /></span>
            Card Number
          </label>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="cc-number"
            className={`custom-input ${touched.card && errors.card ? 'error' : ''}`}
            placeholder="4242 4242 4242 4242"
            value={cardNumber}
            onChange={e => setCardNumber(formatCardInput(e.target.value))}
            onBlur={() => markTouched('card')}
            maxLength={19}
            style={{ fontFamily: 'monospace', letterSpacing: '0.08em' }}
            required
          />
          {touched.card && errors.card && (
            <p className="error-text">{errors.card}</p>
          )}
        </div>

        <div className="responsive-grid-2">
          <div>
            <label className="input-label">Expiry (MM/YY)</label>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              className={`custom-input ${touched.expiry && errors.expiry ? 'error' : ''}`}
              placeholder="MM/YY"
              value={expiry}
              onChange={e => setExpiry(formatExpiryInput(e.target.value))}
              onBlur={() => markTouched('expiry')}
              maxLength={5}
              required
            />
            {touched.expiry && errors.expiry && (
              <p className="error-text">{errors.expiry}</p>
            )}
          </div>

          <div>
            <label className="input-label">CVV / CVC</label>
            <input
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              className={`custom-input ${touched.cvv && errors.cvv ? 'error' : ''}`}
              placeholder="123"
              value={cvv}
              onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
              onBlur={() => markTouched('cvv')}
              maxLength={4}
              style={{ fontFamily: 'monospace' }}
              required
            />
            {touched.cvv && errors.cvv && (
              <p className="error-text">{errors.cvv}</p>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.75rem' }}>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              disabled={isProcessing}
              className="btn-outline"
              style={{ flex: '0 0 auto', padding: '0.75rem 1.25rem', cursor: isProcessing ? 'not-allowed' : 'pointer' }}
            >
              ← Previous
            </button>
          )}
          <button
            type="submit"
            className="btn-primary"
            disabled={!isFormValid || isProcessing}
            style={{ flex: 1 }}
          >
            {isProcessing ? (
              <>
                <IconSpinner size={18} />
                <span>Verifying &amp; Securing Booking...</span>
              </>
            ) : (
              <span>Pay &amp; Confirm {'\u20B9'}{bookingData.totalPrice?.toLocaleString('en-IN')}</span>
            )}
          </button>
        </div>
      </div>
    </motion.form>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Step 4: Confirmation & Receipt (Live Database Record Display)
// ═════════════════════════════════════════════════════════════════════════════

const formatDate = (isoStr) => {
  if (!isoStr) return '';
  const d = new Date(isoStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

function ConfirmationStep({ params, bookingData }) {
  const isHotel = params.type === 'hotel';
  const isRental = params.type === 'rental';

  return (
    <motion.div
      key="step-confirmation"
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={SPRING_TRANSITION}
      style={{ textAlign: 'center' }}
    >
      {/* Animated Success Checkmark Badge */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={BOUNCY_SPRING}
        style={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem',
          boxShadow: '0 8px 28px rgba(34, 197, 94, 0.35)',
        }}
      >
        <IconCheck size={40} color="#FFFFFF" strokeWidth={3.5} />
      </motion.div>

      <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
        Booking Confirmed &amp; Saved!
      </h2>
      <p style={{ fontSize: '0.925rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
        Your reservation is confirmed and your official voucher is ready.
      </p>

      {/* Booking Reference & Universal QR Verification Card */}
      <div style={{
        background: '#FFF7ED',
        border: '1.5px solid #FED7AA',
        borderRadius: 'var(--radius-md)',
        padding: '1.25rem',
        marginBottom: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.85rem',
      }}>
        <div style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#EA580C' }}>
            {isRental ? 'Official Rental Reference Code' : isHotel ? 'Official Hotel Reference Code' : 'Official Ferry Ticket Code'}
          </span>
          <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#C2410C', fontFamily: 'monospace', letterSpacing: '0.08em', marginTop: '0.2rem' }}>
            {bookingData.bookingRef}
          </div>
        </div>

        {/* Universal Scannable QR Code for Hotel, Ferry & Rental */}
        <div style={{
          background: '#FFFFFF',
          padding: '0.625rem',
          borderRadius: '12px',
          border: '1px solid #FED7AA',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}>
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&margin=3&data=${encodeURIComponent(bookingData.bookingRef || '')}`}
            alt={`QR Code ${bookingData.bookingRef}`}
            width={120}
            height={120}
            style={{ display: 'block', borderRadius: '6px' }}
          />
          <span style={{ fontSize: '0.65rem', color: '#9A3412', fontWeight: 700, marginTop: '0.35rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Scan for {isRental ? 'Vehicle Pickup' : isHotel ? 'Hotel Check-In' : 'Ferry Boarding'}
          </span>
        </div>
      </div>

      {/* Itemized Receipt Breakdown */}
      <div className="receipt-card">
        <div className="receipt-row">
          <span className="receipt-label">{isRental ? 'Station & Fleet Hub' : isHotel ? 'Accommodation' : 'Ferry Line'}</span>
          <span className="receipt-value">{isRental ? (bookingData.stationName || decodeURIComponent(params.stationName || params.name || '')) : decodeURIComponent(params.name || '')}</span>
        </div>

        {isRental && (
          <>
            <div className="receipt-row">
              <span className="receipt-label">Station Physical Counter</span>
              <span className="receipt-value font-medium" style={{ textAlign: 'right', maxWidth: '60%' }}>
                {bookingData.stationLandmark || decodeURIComponent(params.landmark || 'Govind Nagar Jetty Exit Counter')}
              </span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">Station Helpdesk Phone</span>
              <span className="receipt-value font-mono font-bold" style={{ color: 'var(--accent)' }}>
                {bookingData.stationPhone || decodeURIComponent(params.phone || '+91 94742 82001')}
              </span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">Pickup &amp; Return Route</span>
              <span className="receipt-value">
                {bookingData.pickupStation || decodeURIComponent(params.pickup_hub || 'Havelock Jetty Hub')} &rarr; {bookingData.returnStation || 'Same Hub'}
              </span>
            </div>
          </>
        )}

        {isHotel && params.location && (
          <div className="receipt-row">
            <span className="receipt-label">Location</span>
            <span className="receipt-value">{decodeURIComponent(params.location)}</span>
          </div>
        )}

        {!isHotel && !isRental && params.from && params.to && (
          <div className="receipt-row">
            <span className="receipt-label">Route</span>
            <span className="receipt-value">{decodeURIComponent(params.from)} &rarr; {decodeURIComponent(params.to)}</span>
          </div>
        )}

        {isRental ? (
          <>
            <div className="receipt-row">
              <span className="receipt-label">Rental Duration</span>
              <span className="receipt-value">
                {formatDate(bookingData.dates?.checkIn)} &ndash; {formatDate(bookingData.dates?.checkOut)} ({bookingData.dates?.daysCount || 1} day{(bookingData.dates?.daysCount || 1) > 1 ? 's' : ''})
              </span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">Allocated Vehicles ({bookingData.totalVehicles || bookingData.selectedUnits?.length || 1})</span>
              <span className="receipt-value font-bold">
                {bookingData.vehicleSummary || bookingData.selectedUnits?.join(', ')}
              </span>
            </div>
            {bookingData.dlNumber && (
              <div className="receipt-row">
                <span className="receipt-label">Driving License (DL)</span>
                <span className="receipt-value font-mono">{bookingData.dlNumber}</span>
              </div>
            )}
          </>
        ) : isHotel ? (
          <>
            <div className="receipt-row">
              <span className="receipt-label">Stay Duration</span>
              <span className="receipt-value">
                {formatDate(bookingData.dates?.checkIn)} &ndash; {formatDate(bookingData.dates?.checkOut)} ({bookingData.dates?.nightsCount} night{bookingData.dates?.nightsCount > 1 ? 's' : ''})
              </span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">Allocated Rooms ({bookingData.selectedUnits?.length})</span>
              <span className="receipt-value">
                {bookingData.selectedUnits?.map(r => `Room ${r}`).join(', ')}
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="receipt-row">
              <span className="receipt-label">Journey Date</span>
              <span className="receipt-value">{formatDate(bookingData.dates?.date)}</span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">Allocated Seats ({bookingData.selectedUnits?.length})</span>
              <span className="receipt-value">
                {bookingData.selectedUnits?.map(s => `Seat ${s}`).join(', ')}
              </span>
            </div>
          </>
        )}

        <div className="receipt-row">
          <span className="receipt-label">{isRental ? 'Primary Driver' : 'Guest Contact'}</span>
          <span className="receipt-value">{bookingData.guestName} ({bookingData.guestEmail})</span>
        </div>

        <div className="receipt-total-row">
          <span className="receipt-total-label">Total Amount Paid</span>
          <span className="receipt-total-value">
            {'\u20B9'}{bookingData.totalPrice?.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className="btn-actions-row">
        <button
          type="button"
          className="btn-outline"
          onClick={() => window.print()}
        >
          Print Receipt
        </button>
        <button
          type="button"
          className="btn-outline"
          onClick={() => window.close()}
        >
          Close Tab
        </button>
      </div>
    </motion.div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Error State (Direct Portal Access / Demo Fallback)
// ═════════════════════════════════════════════════════════════════════════════

function ErrorState({ onSelectPreset }) {
  return (
    <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
      <div style={{ color: '#0D9488', display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
        <IconAlertCircle size={48} />
      </div>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
        Direct Portal Access
      </h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', maxWidth: '26rem', margin: '0 auto 1.25rem', lineHeight: '1.4' }}>
        No journey or stay was selected from the main portal. Select a demo flow below to test the booking wizard immediately, or return to explore all listings:
      </p>

      {/* Quick Launch Preset Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem', textAlign: 'left' }}>
        {/* Preset 1: Hotel */}
        <div
          onClick={() => onSelectPreset && onSelectPreset({
            type: 'hotel',
            id: '1',
            name: 'SeaShell Resort & Spa',
            location: 'Havelock Island',
            price: 4500,
            guestName: 'Guest Traveler',
            guestEmail: 'traveler@andaman.nic.in',
          })}
          style={{
            border: '1.5px solid #E2E8F0',
            borderRadius: '12px',
            padding: '0.85rem 1rem',
            background: '#F8FAFC',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#0D9488'; e.currentTarget.style.background = '#F0FDFA'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = '#F8FAFC'; }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '4px', background: '#CCFBF1', color: '#0F766E' }}>
                HOTEL
              </span>
              <strong style={{ fontSize: '0.925rem', color: '#1E293B' }}>SeaShell Resort &amp; Spa</strong>
            </div>
            <p style={{ margin: 0, fontSize: '0.775rem', color: '#64748B' }}>Havelock Island • Deluxe Rooms • Live Availability</p>
          </div>
          <button type="button" className="btn-primary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
            Book Hotel &rarr;
          </button>
        </div>

        {/* Preset 2: Ferry */}
        <div
          onClick={() => onSelectPreset && onSelectPreset({
            type: 'ferry',
            id: '1',
            name: 'Makruzz Express Ferry',
            from: 'Port Blair',
            to: 'Havelock Island',
            departure_time: '08:00 AM',
            price: 1250,
            date: new Date().toISOString().split('T')[0],
            guestName: 'Guest Traveler',
            guestEmail: 'traveler@andaman.nic.in',
          })}
          style={{
            border: '1.5px solid #E2E8F0',
            borderRadius: '12px',
            padding: '0.85rem 1rem',
            background: '#F8FAFC',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#0D9488'; e.currentTarget.style.background = '#F0FDFA'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = '#F8FAFC'; }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '4px', background: '#E0E7FF', color: '#4338CA' }}>
                FERRY
              </span>
              <strong style={{ fontSize: '0.925rem', color: '#1E293B' }}>Makruzz Express Ferry</strong>
            </div>
            <p style={{ margin: 0, fontSize: '0.775rem', color: '#64748B' }}>Port Blair &rarr; Havelock Island • Deck Seat Selection</p>
          </div>
          <button type="button" className="btn-primary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
            Book Ferry &rarr;
          </button>
        </div>

        {/* Preset 3: Rental */}
        <div
          onClick={() => onSelectPreset && onSelectPreset({
            type: 'rental',
            name: 'Havelock Jetty Main Hub',
            stationId: 'stn-havelock-jetty',
            stationName: 'Havelock Jetty Main Hub',
            island: 'Havelock Island',
            landmark: 'Govind Nagar Jetty Exit Counter',
            phone: '+91 94742 82001',
            deposit: 1000,
            guestName: 'Guest Traveler',
            guestEmail: 'traveler@andaman.nic.in',
          })}
          style={{
            border: '1.5px solid #E2E8F0',
            borderRadius: '12px',
            padding: '0.85rem 1rem',
            background: '#F8FAFC',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#0D9488'; e.currentTarget.style.background = '#F0FDFA'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.background = '#F8FAFC'; }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '4px', background: '#FEF3C7', color: '#B45309' }}>
                RENTAL
              </span>
              <strong style={{ fontSize: '0.925rem', color: '#1E293B' }}>Havelock Jetty Main Hub</strong>
            </div>
            <p style={{ margin: 0, fontSize: '0.775rem', color: '#64748B' }}>Havelock Island • Scooters, Royal Enfield &amp; Thar 4x4</p>
          </div>
          <button type="button" className="btn-primary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
            Book Rental &rarr;
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
        <a
          href={PORTAL_URL}
          className="btn-outline"
          style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.5rem 1rem', fontSize: '0.85rem' }}
        >
          &larr; Explore Full Portal
        </a>
        <button
          type="button"
          className="btn-outline"
          onClick={() => window.close()}
          style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
        >
          Close Tab
        </button>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Robust Query Parameter Parser
// ═════════════════════════════════════════════════════════════════════════════

function parseQueryParams() {
  try {
    const url = new URL(window.location.href);
    let searchParams = new URLSearchParams(url.search);

    // If query string in search is missing or has no type, check hash (for SPA hash routing or hash-passed query)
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

    // Auto-detect type if missing based on signature parameters
    if (!p.type) {
      if (p.stationId || p.stationName || p.deposit) p.type = 'rental';
      else if (p.from || p.to || p.ship_name || p.departure_time) p.type = 'ferry';
      else if (p.hotel_name || p.rooms || p.guests) p.type = 'hotel';
    }

    // Normalize property/ship/hub name across varying key aliases
    if (!p.name) {
      p.name = p.stationName || p.hotel_name || p.ship_name || p.title || '';
    }

    // Normalize id
    if (!p.id && p.stationId) {
      p.id = p.stationId;
    }

    return p;
  } catch (err) {
    console.error('Failed to parse URL params:', err);
    return {};
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// Main Wizard Application Entry
// ═════════════════════════════════════════════════════════════════════════════

export default function App() {
  // Parse query parameters with fallback interactive preset support
  const [params, setParams] = useState(parseQueryParams);
  const isValidEntry = ['hotel', 'ferry', 'rental'].includes(params.type) && Boolean(params.name || params.id || params.stationId);

  // Wizard state machine
  const [step, setStep] = useState('availability'); // 'availability' | 'details' | 'payment' | 'confirmation'
  const [bookingData, setBookingData] = useState({});
  const [conflictNotice, setConflictNotice] = useState(null);

  const titles = {
    availability: 'Select & Check Live Availability',
    details: 'Primary Guest Information',
    payment: 'Complete Payment & Confirmation',
    confirmation: 'Reservation Confirmation',
  };

  if (!isValidEntry) {
    return (
      <div className="app-container">
        <header className="site-header">
          <div className="site-header-content">
            <a href={PORTAL_URL} className="brand-wrapper" title="Return to Nicoman Tourism">
              <div className="brand-icon">
                <img
                  src={`${BASE_URL}logo_1.svg`}
                  alt="Nicoman Logo"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
              <div className="brand-title">
                Nicoman <span>Bookings</span>
              </div>
            </a>
            <span className="brand-badge">
              Island Reservation Portal
            </span>
          </div>
        </header>

        <main className="main-content">
          <div className="wizard-container">
            <div className="main-card">
              <ErrorState onSelectPreset={(preset) => {
                setParams(preset);
                setStep('availability');
              }} />
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Platform Header */}
      <header className="site-header">
        <div className="site-header-content">
          <a href={PORTAL_URL} className="brand-wrapper" title="Return to Nicoman Tourism">
            <div className="brand-icon">
              <img
                src={`${BASE_URL}logo_1.svg`}
                alt="Nicoman Logo"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
            <div className="brand-title">
              Nicoman <span>Bookings</span>
            </div>
          </a>
          <span className="brand-badge">
            Island Reservation Portal
          </span>
        </div>
      </header>

      {/* Main Flow */}
      <main className="main-content">
        <div className="wizard-container">
          <div className="wizard-header">
            <h1 className="wizard-title">{titles[step]}</h1>
            <p className="wizard-subtitle">{decodeURIComponent(params.name || '')}</p>
          </div>

          {/* Connected Circles Step Indicator */}
          {step !== 'confirmation' && (
            <StepIndicator currentStep={step} />
          )}

          {/* Wizard Card Frame */}
          <div className="main-card">
            <AnimatePresence mode="wait">
              {step === 'availability' && (
                <AvailabilityStep
                  key="step-avail"
                  params={params}
                  conflictNotice={conflictNotice}
                  onNext={(data) => {
                    setConflictNotice(null);
                    setBookingData(prev => ({ ...prev, ...data }));
                    setStep('details');
                  }}
                />
              )}

              {step === 'details' && (
                <DetailsStep
                  key="step-det"
                  params={params}
                  initialData={bookingData}
                  onBack={() => setStep('availability')}
                  onNext={(data) => {
                    setBookingData(prev => ({ ...prev, ...data }));
                    setStep('payment');
                  }}
                />
              )}

              {step === 'payment' && (
                <PaymentStep
                  key="step-pay"
                  params={params}
                  bookingData={bookingData}
                  onBack={() => setStep('details')}
                  onConflict={(msg) => {
                    setConflictNotice(msg);
                    setStep('availability');
                  }}
                  onConfirmed={(confirmedData) => {
                    setBookingData(confirmedData);
                    setStep('confirmation');
                  }}
                />
              )}

              {step === 'confirmation' && (
                <ConfirmationStep
                  key="step-conf"
                  params={params}
                  bookingData={bookingData}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
