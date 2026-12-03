// server/data/rentalStations.js
// Official Island Rental Stations across Andaman & Nicobar

export const initialRentalStations = [
  {
    id: "stn-pb-airport",
    island: "Port Blair",
    name: "Port Blair Airport Hub",
    landmark: "Counter #2, Veer Savarkar Terminal Exit, Opp. Pre-Paid Taxi Desk",
    phone: "+91 94742 81001",
    google_maps_url: "https://maps.google.com/?q=Veer+Savarkar+International+Airport+Port+Blair",
    deposit_amount: 1000,
    operating_hours: "06:30 AM - 08:00 PM",
    is_active: true,
    closed_dates: ["2026-08-15", "2026-10-02", "2026-01-26"],
    return_stations: ["stn-pb-airport", "stn-pb-jetty"],
    guidelines: [
      "Original Indian or International Driving License (DL) mandatory at pickup counter.",
      "Refundable security deposit collected at pickup counter via Cash/UPI.",
      "2 complimentary ISI-certified helmets provided with all two-wheelers.",
      "Fuel policy: Same-to-Same (return with same fuel level as pickup).",
      "Same-day rentals are billed at the standard 1-day rental rate."
    ],
    fleet: [
      {
        model_id: "activa-6g",
        category: "scooty",
        name: "Honda Activa 6G",
        cc: "109.5 cc",
        fuel: "Petrol",
        mileage: "50 km/l",
        transmission: "Automatic",
        price_per_day: 500,
        total_stock: 8,
        under_maintenance: 0
      },
      {
        model_id: "jupiter-125",
        category: "scooty",
        name: "TVS Jupiter 125",
        cc: "124.8 cc",
        fuel: "Petrol",
        mileage: "48 km/l",
        transmission: "Automatic",
        price_per_day: 550,
        total_stock: 6,
        under_maintenance: 0
      },
      {
        model_id: "classic-350",
        category: "bike",
        name: "Royal Enfield Classic 350",
        cc: "349 cc",
        fuel: "Petrol",
        mileage: "35 km/l",
        transmission: "Manual",
        price_per_day: 1200,
        total_stock: 4,
        under_maintenance: 1
      },
      {
        model_id: "thar-4x4",
        category: "car",
        name: "Mahindra Thar 4x4",
        cc: "2184 cc",
        fuel: "Diesel",
        mileage: "12 km/l",
        transmission: "Manual",
        price_per_day: 3500,
        total_stock: 2,
        under_maintenance: 0
      },
      {
        model_id: "swift",
        category: "car",
        name: "Maruti Suzuki Swift",
        cc: "1197 cc",
        fuel: "Petrol",
        mileage: "22 km/l",
        transmission: "Manual",
        price_per_day: 2000,
        total_stock: 3,
        under_maintenance: 0
      }
    ]
  },
  {
    id: "stn-pb-jetty",
    island: "Port Blair",
    name: "Phoenix Bay Jetty Hub",
    landmark: "Counter #5, Phoenix Bay Jetty Gate 1, Near DSS Passenger Hall",
    phone: "+91 94742 81002",
    google_maps_url: "https://maps.google.com/?q=Phoenix+Bay+Jetty+Port+Blair",
    deposit_amount: 1000,
    operating_hours: "06:00 AM - 07:30 PM",
    is_active: true,
    closed_dates: ["2026-08-15", "2026-10-02", "2026-01-26"],
    return_stations: ["stn-pb-jetty", "stn-pb-airport"],
    guidelines: [
      "Original Indian or International Driving License (DL) mandatory at pickup counter.",
      "Refundable security deposit collected at pickup counter via Cash/UPI.",
      "2 complimentary ISI-certified helmets provided with all two-wheelers.",
      "Fuel policy: Same-to-Same (return with same fuel level as pickup).",
      "Same-day rentals are billed at the standard 1-day rental rate."
    ],
    fleet: [
      {
        model_id: "activa-6g",
        category: "scooty",
        name: "Honda Activa 6G",
        cc: "109.5 cc",
        fuel: "Petrol",
        mileage: "50 km/l",
        transmission: "Automatic",
        price_per_day: 500,
        total_stock: 10,
        under_maintenance: 0
      },
      {
        model_id: "hunter-350",
        category: "bike",
        name: "Royal Enfield Hunter 350",
        cc: "349 cc",
        fuel: "Petrol",
        mileage: "36 km/l",
        transmission: "Manual",
        price_per_day: 1000,
        total_stock: 5,
        under_maintenance: 0
      },
      {
        model_id: "ertiga",
        category: "car",
        name: "Maruti Suzuki Ertiga (7-Seater)",
        cc: "1462 cc",
        fuel: "Petrol",
        mileage: "18 km/l",
        transmission: "Manual",
        price_per_day: 2800,
        total_stock: 2,
        under_maintenance: 0
      }
    ]
  },
  {
    id: "stn-havelock-jetty",
    island: "Havelock Island",
    name: "Havelock Jetty Main Hub",
    landmark: "Counter #3, Govind Nagar Jetty Exit, Opp. Police Helpdesk",
    phone: "+91 94742 82001",
    google_maps_url: "https://maps.google.com/?q=Havelock+Island+Jetty",
    deposit_amount: 1000,
    operating_hours: "07:00 AM - 08:00 PM",
    is_active: true,
    closed_dates: ["2026-08-15", "2026-10-02", "2026-01-26"],
    return_stations: ["stn-havelock-jetty", "stn-radhanagar-hub"],
    guidelines: [
      "Original Indian or International Driving License (DL) mandatory at pickup counter.",
      "Refundable security deposit collected at pickup counter via Cash/UPI.",
      "2 complimentary ISI-certified helmets provided with all two-wheelers.",
      "Fuel policy: Same-to-Same (return with same fuel level as pickup).",
      "Same-day rentals are billed at the standard 1-day rental rate."
    ],
    fleet: [
      {
        model_id: "activa-6g",
        category: "scooty",
        name: "Honda Activa 6G",
        cc: "109.5 cc",
        fuel: "Petrol",
        mileage: "50 km/l",
        transmission: "Automatic",
        price_per_day: 500,
        total_stock: 12,
        under_maintenance: 1
      },
      {
        model_id: "jupiter-125",
        category: "scooty",
        name: "TVS Jupiter 125",
        cc: "124.8 cc",
        fuel: "Petrol",
        mileage: "48 km/l",
        transmission: "Automatic",
        price_per_day: 550,
        total_stock: 8,
        under_maintenance: 0
      },
      {
        model_id: "hunter-350",
        category: "bike",
        name: "Royal Enfield Hunter 350",
        cc: "349 cc",
        fuel: "Petrol",
        mileage: "36 km/l",
        transmission: "Manual",
        price_per_day: 1100,
        total_stock: 6,
        under_maintenance: 0
      },
      {
        model_id: "classic-350",
        category: "bike",
        name: "Royal Enfield Classic 350",
        cc: "349 cc",
        fuel: "Petrol",
        mileage: "35 km/l",
        transmission: "Manual",
        price_per_day: 1200,
        total_stock: 5,
        under_maintenance: 0
      },
      {
        model_id: "thar-4x4",
        category: "car",
        name: "Mahindra Thar 4x4",
        cc: "2184 cc",
        fuel: "Diesel",
        mileage: "12 km/l",
        transmission: "Manual",
        price_per_day: 3800,
        total_stock: 3,
        under_maintenance: 0
      }
    ]
  },
  {
    id: "stn-radhanagar-hub",
    island: "Havelock Island",
    name: "Radhanagar Beach Hub",
    landmark: "Booth #1, Radhanagar Beach Parking Plaza, Next to Forest Rest House",
    phone: "+91 94742 82002",
    google_maps_url: "https://maps.google.com/?q=Radhanagar+Beach+Havelock",
    deposit_amount: 1000,
    operating_hours: "08:00 AM - 06:30 PM",
    is_active: true,
    closed_dates: ["2026-08-15", "2026-10-02", "2026-01-26"],
    return_stations: ["stn-radhanagar-hub", "stn-havelock-jetty"],
    guidelines: [
      "Original Indian or International Driving License (DL) mandatory at pickup counter.",
      "Refundable security deposit collected at pickup counter via Cash/UPI.",
      "2 complimentary ISI-certified helmets provided with all two-wheelers.",
      "Fuel policy: Same-to-Same (return with same fuel level as pickup).",
      "Same-day rentals are billed at the standard 1-day rental rate."
    ],
    fleet: [
      {
        model_id: "activa-6g",
        category: "scooty",
        name: "Honda Activa 6G",
        cc: "109.5 cc",
        fuel: "Petrol",
        mileage: "50 km/l",
        transmission: "Automatic",
        price_per_day: 500,
        total_stock: 6,
        under_maintenance: 0
      },
      {
        model_id: "classic-350",
        category: "bike",
        name: "Royal Enfield Classic 350",
        cc: "349 cc",
        fuel: "Petrol",
        mileage: "35 km/l",
        transmission: "Manual",
        price_per_day: 1200,
        total_stock: 3,
        under_maintenance: 0
      }
    ]
  },
  {
    id: "stn-neil-jetty",
    island: "Neil Island",
    name: "Neil Island Jetty Hub",
    landmark: "Counter #1, Bharatpur Wharf Exit, 50m from Passenger Arrival Hall",
    phone: "+91 94742 83001",
    google_maps_url: "https://maps.google.com/?q=Neil+Island+Jetty",
    deposit_amount: 1000,
    operating_hours: "07:30 AM - 07:00 PM",
    is_active: true,
    closed_dates: ["2026-08-15", "2026-10-02", "2026-01-26"],
    return_stations: ["stn-neil-jetty"],
    guidelines: [
      "Original Indian or International Driving License (DL) mandatory at pickup counter.",
      "Refundable security deposit collected at pickup counter via Cash/UPI.",
      "2 complimentary ISI-certified helmets provided with all two-wheelers.",
      "Fuel policy: Same-to-Same (return with same fuel level as pickup).",
      "Same-day rentals are billed at the standard 1-day rental rate."
    ],
    fleet: [
      {
        model_id: "activa-6g",
        category: "scooty",
        name: "Honda Activa 6G",
        cc: "109.5 cc",
        fuel: "Petrol",
        mileage: "50 km/l",
        transmission: "Automatic",
        price_per_day: 500,
        total_stock: 10,
        under_maintenance: 0
      },
      {
        model_id: "jupiter-125",
        category: "scooty",
        name: "TVS Jupiter 125",
        cc: "124.8 cc",
        fuel: "Petrol",
        mileage: "48 km/l",
        transmission: "Automatic",
        price_per_day: 550,
        total_stock: 6,
        under_maintenance: 0
      },
      {
        model_id: "hunter-350",
        category: "bike",
        name: "Royal Enfield Hunter 350",
        cc: "349 cc",
        fuel: "Petrol",
        mileage: "36 km/l",
        transmission: "Manual",
        price_per_day: 1000,
        total_stock: 4,
        under_maintenance: 0
      },
      {
        model_id: "swift",
        category: "car",
        name: "Maruti Suzuki Swift",
        cc: "1197 cc",
        fuel: "Petrol",
        mileage: "22 km/l",
        transmission: "Manual",
        price_per_day: 2200,
        total_stock: 2,
        under_maintenance: 0
      }
    ]
  }
];

// In-memory store for stations (persists across runtime, falls back safely)
export let rentalStationsStore = [...initialRentalStations];
