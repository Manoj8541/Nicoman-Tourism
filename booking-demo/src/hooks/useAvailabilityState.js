import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  supabase,
  resolveApiUrl,
  isUUID,
  formatIndianDate,
  parseClosedDates,
  findClosedDateConflict,
  sumRentalBookedItems,
  extractBookedUnitsFromRecords,
} from '../lib/supabase';
import {
  DEFAULT_RENTAL_STATIONS,
  HOTEL_ROOMS_LAYOUT,
  FERRY_SEATS_LAYOUT,
} from '../constants/bookingConstants';

const buildDateRangeList = (startStr, endStr, inclusive = true) => {
  if (!startStr) return [];
  const list = [];
  const cur = new Date(startStr);
  const end = new Date(endStr && endStr >= startStr ? endStr : startStr);
  while (inclusive ? cur <= end : cur < end) {
    list.push(cur.toISOString().split('T')[0]);
    cur.setDate(cur.getDate() + 1);
  }
  return list;
};

export function useAvailabilityState({ params, onNext }) {
  const isHotel = params.type === 'hotel';
  const isRental = params.type === 'rental';
  const today = new Date().toISOString().split('T')[0];

  const [checkIn, setCheckIn] = useState(today);
  const tomorrowStr = useMemo(() => {
    const tm = new Date();
    tm.setDate(tm.getDate() + 1);
    return tm.toISOString().split('T')[0];
  }, []);
  const [checkOut, setCheckOut] = useState(tomorrowStr);
  const [date, setDate] = useState(params.date || today);

  const [bookedUnitsSet, setBookedUnitsSet] = useState(new Set());
  const [loadingAvailability, setLoadingAvailability] = useState(true);
  const [selectedUnits, setSelectedUnits] = useState([]);

  const [stations, setStations] = useState(DEFAULT_RENTAL_STATIONS);

  useEffect(() => {
    if (!isRental) return;
    const apiUrl = resolveApiUrl();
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

  const activeStation = useMemo(() => {
    if (!isRental) return null;
    const stn = stations.find(
      (s) =>
        s.id === params.stationId ||
        s.name.toLowerCase() === decodeURIComponent(params.stationName || params.name || '').toLowerCase()
    );
    return stn || stations[0] || DEFAULT_RENTAL_STATIONS[0];
  }, [isRental, stations, params.stationId, params.stationName, params.name]);

  const [returnHub, setReturnHub] = useState(activeStation?.name || 'Same Hub');
  const [fleetCategory, setFleetCategory] = useState('all');
  const [rentalQuantities, setRentalQuantities] = useState({});
  const [bookedFleetCounts, setBookedFleetCounts] = useState({});

  const isStationClosedOnDates = useMemo(() => {
    if (!isRental || !activeStation) return null;
    if (activeStation.is_active === false) {
      return 'Station is temporarily closed for maintenance or official weather advisory.';
    }
    const datesToCheck = buildDateRangeList(checkIn, checkOut, true);
    const conflict = findClosedDateConflict(activeStation.closed_dates, datesToCheck);
    if (!conflict) return null;
    if (conflict.type === 'range') {
      return `Station is closed for curfew / maintenance period (${formatIndianDate(conflict.start)} to ${formatIndianDate(conflict.end)}).`;
    }
    return `Station is closed on ${formatIndianDate(conflict.date)} due to official island emergency / curfew advisory.`;
  }, [isRental, activeStation, checkIn, checkOut]);

  const filteredFleet = useMemo(() => {
    if (!activeStation?.fleet) return [];
    if (fleetCategory === 'all') return activeStation.fleet;
    return activeStation.fleet.filter((model) => {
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
    (activeStation.fleet || []).forEach((m) => {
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

  const [hotelDetails, setHotelDetails] = useState({
    description: params.description ? decodeURIComponent(params.description) : '',
    amenities: params.amenities ? decodeURIComponent(params.amenities).split(',').map((s) => s.trim()).filter(Boolean) : [],
    is_under_maintenance: false,
    maintenance_reason: '',
    closed_dates: [],
  });

  const [ferryDetails, setFerryDetails] = useState({
    ship_name: params.name ? decodeURIComponent(params.name) : '',
    from: params.from ? decodeURIComponent(params.from) : '',
    to: params.to ? decodeURIComponent(params.to) : '',
    days: params.days ? params.days.split(',').map((s) => s.trim()).filter(Boolean) : ['Daily'],
    is_under_maintenance: false,
    maintenance_reason: '',
    closed_dates: [],
  });

  const initialPrice = Number(params.price) > 0 ? Number(params.price) : isRental ? 500 : isHotel ? 4500 : 1250;
  const [basePrice, setBasePrice] = useState(initialPrice);

  useEffect(() => {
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
              amenities: Array.isArray(data.amenities)
                ? data.amenities
                : params.amenities
                  ? decodeURIComponent(params.amenities).split(',').map((s) => s.trim()).filter(Boolean)
                  : [],
              is_under_maintenance: Boolean(data.is_under_maintenance),
              maintenance_reason: data.maintenance_reason || '',
              closed_dates: parseClosedDates(data.closed_dates),
            });
          }
        } else {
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
            const apiUrl = resolveApiUrl();
            const res = await fetch(`${apiUrl}/api/ship-schedule`);
            if (res.ok) {
              const rows = await res.json();
              if (Array.isArray(rows)) {
                data = rows.find(
                  (r) =>
                    (params.id && String(r.id) === String(params.id)) ||
                    (params.name &&
                      r.ship_name?.toLowerCase() === decodeURIComponent(params.name).toLowerCase() &&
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
              days:
                Array.isArray(data.days) && data.days.length > 0
                  ? data.days
                  : params.days
                    ? params.days.split(',').map((s) => s.trim()).filter(Boolean)
                    : ['Daily'],
              is_under_maintenance: Boolean(data.is_under_maintenance),
              maintenance_reason: data.maintenance_reason || '',
              closed_dates: parseClosedDates(data.closed_dates),
            });
          }
        }
      } catch (e) {
        console.warn('[Live Pricing/Details] Using default:', e.message);
      }
    };
    fetchLivePrice();
  }, [isHotel, isRental, params.name, params.id, params.description, params.days]);

  const hotelClosureNotice = useMemo(() => {
    if (!isHotel) return null;
    if (hotelDetails.is_under_maintenance) {
      return hotelDetails.maintenance_reason || 'This hotel property is temporarily closed for scheduled construction / renovation.';
    }
    if (!checkIn || !checkOut) return null;
    const stayDates = buildDateRangeList(checkIn, checkOut, false);
    const conflict = findClosedDateConflict(hotelDetails.closed_dates, stayDates);
    if (!conflict) return null;
    if (conflict.type === 'range') {
      return `Hotel is closed for national holiday / off-season period (${formatIndianDate(conflict.start)} to ${formatIndianDate(conflict.end)}). Online booking is blocked for these dates.`;
    }
    return `Hotel is closed on ${formatIndianDate(conflict.date)}. Online booking is blocked for these dates.`;
  }, [isHotel, hotelDetails, checkIn, checkOut]);

  const operatingDays = useMemo(() => {
    if (isHotel || isRental) return null;
    const raw = ferryDetails.days || (params.days ? params.days.split(',') : ['Daily']);
    return Array.isArray(raw) ? raw.map((d) => String(d).trim()).filter(Boolean) : [String(raw).trim()];
  }, [isHotel, isRental, ferryDetails.days, params.days]);

  const nonOperatingDayNotice = useMemo(() => {
    if (isHotel || isRental || !date || !operatingDays) return null;
    if (operatingDays.some((d) => d.toLowerCase() === 'daily') || operatingDays.length === 0) return null;

    const dayNamesShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayNamesFull = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayIdx = new Date(`${date}T00:00:00`).getDay();
    const selShort = dayNamesShort[dayIdx];
    const selFull = dayNamesFull[dayIdx];

    const matchesDay = operatingDays.some((d) => d.toLowerCase() === selShort.toLowerCase());
    if (!matchesDay) {
      return {
        selectedDay: selFull,
        allowedDays: operatingDays.join(', '),
        message: `This ship only sails on ${operatingDays.join(', ')}. The selected journey date (${formatIndianDate(date)}) is a ${selFull}, so tickets cannot be reserved for this day.`,
      };
    }
    return null;
  }, [isHotel, isRental, date, operatingDays]);

  const ferryClosureNotice = useMemo(() => {
    if (isHotel || isRental) return null;
    if (ferryDetails.is_under_maintenance) {
      return ferryDetails.maintenance_reason || 'This vessel is currently placed into dry-dock maintenance / technical inspection and cannot accept new bookings.';
    }
    if (!date) return null;
    const conflict = findClosedDateConflict(ferryDetails.closed_dates, [date]);
    if (!conflict) return null;
    if (conflict.type === 'range') {
      return `Ferry sailing is suspended for scheduled dry-dock / weather blackout (${formatIndianDate(conflict.start)} to ${formatIndianDate(conflict.end)}).`;
    }
    return `Ferry sailing is suspended on ${formatIndianDate(conflict.date)} for port maintenance / weather advisory.`;
  }, [isHotel, isRental, ferryDetails, date]);

  const durationCount = useMemo(() => {
    if ((!isHotel && !isRental) || !checkIn || !checkOut) return 1;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
  }, [isHotel, isRental, checkIn, checkOut]);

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

        let query = supabase
          .from('rental_bookings')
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
          setBookedUnitsSet(extractBookedUnitsFromRecords(data));
          setBookedFleetCounts(sumRentalBookedItems(data, { includeLegacyFallback: true }));
        }
      } else if (isHotel) {
        if (!checkIn || !checkOut) {
          setBookedUnitsSet(new Set());
          setLoadingAvailability(false);
          return;
        }
        let query = supabase
          .from('bookings')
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
          setSelectedUnits((prev) => prev.filter((u) => !booked.has(u.toUpperCase())));
        }
      } else {
        if (!date) {
          setBookedUnitsSet(new Set());
          setLoadingAvailability(false);
          return;
        }
        let query = supabase
          .from('ferry_bookings')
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
          setSelectedUnits((prev) => prev.filter((u) => !booked.has(u.toUpperCase())));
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

  useEffect(() => {
    const timer = setInterval(() => {
      loadLiveAvailability();
    }, 4000);
    return () => clearInterval(timer);
  }, [loadLiveAvailability]);

  useEffect(() => {
    const channel = supabase
      .channel('live-booking-channel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: isRental ? 'rental_bookings' : isHotel ? 'bookings' : 'ferry_bookings' },
        () => {
          loadLiveAvailability();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isHotel, isRental, loadLiveAvailability]);

  useEffect(() => {
    if (!isRental && selectedUnits.length === 0 && !loadingAvailability) {
      const layout = isHotel ? HOTEL_ROOMS_LAYOUT : FERRY_SEATS_LAYOUT;
      const firstAvailable = layout.find((item) => !bookedUnitsSet.has(item.id.toUpperCase()));
      if (firstAvailable) {
        setSelectedUnits([firstAvailable.id]);
      }
    }
  }, [loadingAvailability, bookedUnitsSet, isHotel, isRental, selectedUnits.length]);

  const toggleUnit = (unitId, isBooked) => {
    if (isBooked) return;
    setSelectedUnits((prev) => {
      if (prev.includes(unitId)) {
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== unitId);
      }
      return [...prev, unitId];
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
        vehicleSummary: rentalCartSummary.items.map((it) => `${it.qty}x ${it.name}`).join(', '),
        unitType: 'vehicle',
        unitCount: rentalCartSummary.totalQty,
        unitPrice: rentalCartSummary.dailyTotal,
        totalPrice,
        selectedUnits: rentalCartSummary.items.map((it) => `${it.qty}x ${it.name}`),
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

  return {
    isHotel,
    isRental,
    today,
    checkIn,
    setCheckIn,
    checkOut,
    setCheckOut,
    date,
    setDate,
    bookedUnitsSet,
    loadingAvailability,
    selectedUnits,
    activeStation,
    returnHub,
    setReturnHub,
    fleetCategory,
    setFleetCategory,
    rentalQuantities,
    setRentalQuantities,
    bookedFleetCounts,
    isStationClosedOnDates,
    filteredFleet,
    rentalCartSummary,
    hotelDetails,
    basePrice,
    hotelClosureNotice,
    operatingDays,
    nonOperatingDayNotice,
    ferryClosureNotice,
    durationCount,
    totalPrice,
    toggleUnit,
    isFormValid,
    handleContinue,
  };
}
