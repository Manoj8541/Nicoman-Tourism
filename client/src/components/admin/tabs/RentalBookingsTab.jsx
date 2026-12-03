// client/src/components/admin/tabs/RentalBookingsTab.jsx
// Dedicated Admin Management Center for Explore Island on Wheels
// 1. Rental Stations & Multi-Model Fleet Catalog CRUD (Live DB driven)
// 2. Rental Reservations & Live Collision Management

import React, { useState, useEffect, useCallback } from 'react';
import {
  FaMotorcycle, FaCar, FaCheckCircle, FaTimesCircle, FaClock,
  FaRupeeSign, FaSearch, FaRedo, FaTrash, FaMapMarkerAlt,
  FaGasPump, FaIdCard, FaExclamationTriangle, FaWarehouse,
  FaChevronDown, FaChevronUp, FaWrench, FaShieldAlt, FaPlus,
  FaEdit, FaExternalLinkAlt, FaPhoneAlt, FaCheck, FaTimes,
  FaCog, FaTachometerAlt, FaBan
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import axios from 'axios';
import { supabase } from '../../../lib/supabase';
import {
  adminCache,
  getAdminHeaders,
  Spinner,
  ConfirmDialog,
  Modal,
  STATUS_BADGE,
  matchesBookingDateRange,
  BlockedDatesCalendarPicker
} from '../AdminShared';

const ISLAND_OPTIONS = ['Port Blair', 'Havelock Island', 'Neil Island', 'Baratang', 'Diglipur'];

const DEFAULT_FLEET_PRESET = [
  { model_id: 'activa-6g', name: 'Honda Activa 6G', category: 'scooty', cc: '109.5 cc', fuel: 'Petrol', mileage: '50 km/l', transmission: 'Automatic', price_per_day: 500, total_stock: 12, under_maintenance: 0 },
  { model_id: 'jupiter-125', name: 'TVS Jupiter 125', category: 'scooty', cc: '124.8 cc', fuel: 'Petrol', mileage: '48 km/l', transmission: 'Automatic', price_per_day: 550, total_stock: 8, under_maintenance: 0 },
  { model_id: 'classic-350', name: 'Royal Enfield Classic 350', category: 'bike', cc: '349 cc', fuel: 'Petrol', mileage: '35 km/l', transmission: 'Manual', price_per_day: 1200, total_stock: 5, under_maintenance: 0 },
  { model_id: 'thar-4x4', name: 'Mahindra Thar 4x4', category: 'car', cc: '2184 cc', fuel: 'Diesel', mileage: '12 km/l', transmission: 'Manual', price_per_day: 3800, total_stock: 3, under_maintenance: 0 }
];

const BLANK_STATION = {
  id: '',
  island: 'Havelock Island',
  name: '',
  landmark: '',
  phone: '+91 94742 82001',
  google_maps_url: 'https://maps.google.com/?q=Andaman+Jetty',
  deposit_amount: 1000,
  operating_hours: '07:00 AM - 08:00 PM',
  return_locations: 'Same Hub, Govind Nagar Jetty Exit',
  conditions: '• **Valid Driving License Required**: Original physical license or DigiLocker digital copy verified at counter.\n• **Mandatory Helmets Provided Free**: 2 ISI-certified helmets included.\n• **Island Boundary Restriction**: Vehicles cannot be taken across ferries to other islands.\n• **Refundable Deposit**: ₹1,000 security deposit refunded immediately on handback.',
  vehicle_types: ['scooty', 'bike'],
  fleet: [...DEFAULT_FLEET_PRESET],
  closed_dates: '',
  is_active: true
};

export default function RentalBookingsTab() {
  const [activeSubTab, setActiveSubTab] = useState('stations'); // 'stations' | 'bookings'
  const [bookings, setBookings] = useState(adminCache.rentalBookings || []);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(!adminCache.rentalBookings);

  // Station Filters & Modals
  const [islandFilter, setIslandFilter] = useState('All');
  const [stationModal, setStationModal] = useState(null); // null | 'add' | stationObject
  const [stationForm, setStationForm] = useState(BLANK_STATION);
  const [savingStation, setSavingStation] = useState(false);
  const [maintenanceModal, setMaintenanceModal] = useState(null); // null | bookingObject
  const [maintenanceForm, setMaintenanceForm] = useState({ type: 'upgrade', affectedUnits: 1, customNote: '' });
  const [resolvingMaintenance, setResolvingMaintenance] = useState(false);

  // Booking Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [timeframeFilter, setTimeframeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [search, setSearch] = useState('');
  const [confirm, setConfirm] = useState(null);

  // Load live data from Supabase & API fallback
  const load = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const headers = await getAdminHeaders();

      // 1. Load Stations from Supabase direct
      let stnList = [];
      const { data: stnDb, error: stnErr } = await supabase.from('rental_stations').select('*').order('island', { ascending: true });
      if (!stnErr && Array.isArray(stnDb) && stnDb.length > 0) {
        stnList = stnDb;
      } else {
        const stationsRes = await axios.get('/api/admin/rental-stations', { headers }).catch(() => ({ data: [] }));
        stnList = Array.isArray(stationsRes.data) ? stationsRes.data : [];
      }
      setStations(stnList);

      // 2. Load Bookings from Supabase direct
      let bList = [];
      const { data: bDb, error: bErr } = await supabase.from('rental_bookings').select('*').order('created_at', { ascending: false });
      if (!bErr && Array.isArray(bDb)) {
        bList = bDb;
      } else {
        const bookingsRes = await axios.get('/api/admin/rental-bookings', { headers }).catch(() => ({ data: [] }));
        bList = Array.isArray(bookingsRes.data) ? bookingsRes.data : [];
      }
      adminCache.rentalBookings = bList;
      setBookings(bList);
    } catch (err) {
      if (!isSilent) toast.error('Failed to load rental hubs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(!!adminCache.rentalBookings); }, [load]);

  // ── Station CRUD Operations ────────────────────────────────────────────────
  const openAddStation = () => {
    setStationForm({
      ...BLANK_STATION,
      id: `stn-${Date.now().toString(36)}`,
      fleet: JSON.parse(JSON.stringify(DEFAULT_FLEET_PRESET))
    });
    setStationModal('add');
  };

  const openEditStation = (stn) => {
    setStationForm({
      ...stn,
      return_locations: Array.isArray(stn.return_locations) ? stn.return_locations.join(', ') : (stn.return_locations || 'Same Hub'),
      fleet: Array.isArray(stn.fleet) ? JSON.parse(JSON.stringify(stn.fleet)) : JSON.parse(JSON.stringify(DEFAULT_FLEET_PRESET)),
      vehicle_types: Array.isArray(stn.vehicle_types) ? stn.vehicle_types : ['scooty', 'bike'],
      closed_dates: Array.isArray(stn.closed_dates) ? stn.closed_dates.join(', ') : (stn.closed_dates || '')
    });
    setStationModal(stn);
  };

  const handleSaveStation = async () => {
    if (!stationForm.name?.trim()) return toast.error('Station name is required');
    if (!stationForm.island?.trim()) return toast.error('Island selection is required');
    if (!stationForm.landmark?.trim()) return toast.error('Landmark / hub address is required');

    setSavingStation(true);
    const returnArr = typeof stationForm.return_locations === 'string'
      ? stationForm.return_locations.split(',').map(s => s.trim()).filter(Boolean)
      : stationForm.return_locations || ['Same Hub'];

    const closedArr = typeof stationForm.closed_dates === 'string'
      ? stationForm.closed_dates.split(',').map(s => s.trim()).filter(Boolean)
      : (Array.isArray(stationForm.closed_dates) ? stationForm.closed_dates : []);

    const payload = {
      ...stationForm,
      deposit_amount: Number(stationForm.deposit_amount) || 1000,
      return_locations: returnArr.length > 0 ? returnArr : ['Same Hub'],
      vehicle_types: stationForm.vehicle_types || ['scooty', 'bike'],
      fleet: stationForm.fleet || [],
      closed_dates: closedArr,
      is_active: stationForm.is_active !== false,
      updated_at: new Date().toISOString()
    };

    try {
      const headers = await getAdminHeaders();
      if (stationModal === 'add') {
        await axios.post('/api/admin/rental-stations', payload, { headers });
        toast.success(`Rental Hub "${payload.name}" added successfully!`);
      } else {
        await axios.put(`/api/admin/rental-stations?id=${encodeURIComponent(payload.id)}`, payload, { headers });
        toast.success(`Rental Hub "${payload.name}" updated!`);
      }
      setStationModal(null);
      load(true);
    } catch (err) {
      toast.error('Failed to save station: ' + (err.response?.data?.error || err.message));
    } finally {
      setSavingStation(false);
    }
  };

  const handleDeleteStation = async (id) => {
    try {
      const headers = await getAdminHeaders();
      await axios.delete(`/api/admin/rental-stations?id=${encodeURIComponent(id)}`, { headers });
      toast.success('Rental hub deleted successfully');
      setStations(prev => prev.filter(s => s.id !== id));
      setConfirm(null);
      load(true);
    } catch (err) {
      toast.error('Delete failed: ' + (err.response?.data?.error || err.message));
    }
  };

  const toggleStationActive = async (stn) => {
    const updatedStatus = !stn.is_active;
    setStations(prev => prev.map(s => s.id === stn.id ? { ...s, is_active: updatedStatus } : s));

    try {
      const headers = await getAdminHeaders();
      await axios.put(`/api/admin/rental-stations?id=${encodeURIComponent(stn.id)}`, {
        is_active: updatedStatus,
        updated_at: new Date().toISOString()
      }, { headers });
      toast.success(`${stn.name} is now ${updatedStatus ? 'Active & Open' : 'Closed for Maintenance'}`);
    } catch (err) {
      toast.error('Failed to update station status: ' + (err.response?.data?.error || err.message));
      load(true);
    }
  };

  const adjustMaintenanceStock = async (stn, modelId, delta) => {
    const updatedFleet = (stn.fleet || []).map(m => {
      if (m.model_id === modelId) {
        const current = m.under_maintenance || 0;
        const next = Math.max(0, Math.min(m.total_stock, current + delta));
        return { ...m, under_maintenance: next };
      }
      return m;
    });

    setStations(prev => prev.map(s => s.id === stn.id ? { ...s, fleet: updatedFleet } : s));

    try {
      const headers = await getAdminHeaders();
      await axios.put(`/api/admin/rental-stations?id=${encodeURIComponent(stn.id)}`, {
        fleet: updatedFleet,
        updated_at: new Date().toISOString()
      }, { headers });
      toast.success('Fleet maintenance count updated');
    } catch (err) {
      toast.error('Failed to update fleet maintenance: ' + (err.response?.data?.error || err.message));
      load(true);
    }
  };

  // Fleet Model Item in Station Form
  const updateFleetItem = (index, field, value) => {
    setStationForm(prev => {
      const f = [...prev.fleet];
      f[index] = { ...f[index], [field]: value };
      return { ...prev, fleet: f };
    });
  };

  const addFleetModel = () => {
    setStationForm(prev => ({
      ...prev,
      fleet: [
        ...prev.fleet,
        {
          model_id: `model-${Date.now().toString(36)}`,
          name: 'New Vehicle Model',
          category: 'scooty',
          cc: '125 cc',
          fuel: 'Petrol',
          mileage: '45 km/l',
          transmission: 'Automatic',
          price_per_day: 600,
          total_stock: 5,
          under_maintenance: 0
        }
      ]
    }));
  };

  const removeFleetModel = (index) => {
    setStationForm(prev => ({
      ...prev,
      fleet: prev.fleet.filter((_, i) => i !== index)
    }));
  };

  // ── Booking Status & Incident Resolution ───────────────────────────────────
  const updateStatus = async (id, status) => {
    const payload = {
      status,
      ...(status === 'confirmed' ? { maintenance_reason: null, refund_status: 'none' } : {}),
      updated_at: new Date().toISOString()
    };
    setBookings(prev => prev.map(b => b.id === id ? { ...b, ...payload } : b));
    try {
      const headers = await getAdminHeaders();
      let ok = false;
      try {
        const { data, error } = await supabase.from('rental_bookings').update(payload).eq('id', id).select();
        if (!error && Array.isArray(data) && data.length > 0) ok = true;
      } catch (_) { }
      if (!ok) {
        await axios.put(`/api/admin/rental-bookings?id=${id}`, payload, { headers });
      }
      toast.success(`Booking status changed to ${status}`);
      load(true);
    } catch (err) {
      toast.error('Status sync failed: ' + err.message);
      load(false);
    }
  };

  const handleDeleteBooking = async (id) => {
    setBookings(prev => prev.filter(b => b.id !== id));
    setConfirm(null);
    try {
      const headers = await getAdminHeaders();
      const { error } = await supabase.from('rental_bookings').delete().eq('id', id);
      if (error) {
        await axios.delete(`/api/admin/rental-bookings?id=${id}`, { headers });
      }
      toast.success('Rental booking record deleted');
      load(true);
    } catch (err) {
      toast.error('Delete sync failed: ' + err.message);
      load(false);
    }
  };

  const handleMaintenanceResolution = async () => {
    if (!maintenanceModal) return;
    const b = maintenanceModal;
    setResolvingMaintenance(true);

    try {
      let updatedStatus = 'confirmed';
      let maintenanceReason = '';
      let refundStatus = 'none';

      const totalVehicles = Number(b.vehicles) || 1;
      const totalAmount = Number(b.total_amount) || 0;
      const affected = Math.max(1, Math.min(totalVehicles, Number(maintenanceForm.affectedUnits) || 1));
      const remaining = Math.max(0, totalVehicles - affected);

      if (maintenanceForm.type === 'upgrade') {
        updatedStatus = 'confirmed_upgraded';
        maintenanceReason = maintenanceForm.customNote?.trim() ||
          `${affected} unit(s) upgraded complimentary to higher category at ₹0 fee due to scheduled fleet servicing.`;
        refundStatus = 'none';
      } else if (maintenanceForm.type === 'partial_refund') {
        updatedStatus = 'partial_refund_maintenance';
        const refundAmt = Math.round((totalAmount / totalVehicles) * affected);
        maintenanceReason = maintenanceForm.customNote?.trim() ||
          `${affected} of ${totalVehicles} vehicle(s) placed into sudden servicing. ₹${refundAmt.toLocaleString('en-IN')} pro-rata refund initiated. Remaining ${remaining} vehicle(s) fully confirmed for counter pickup.`;
        refundStatus = 'refunded';
      } else if (maintenanceForm.type === 'full_refund') {
        updatedStatus = 'cancelled';
        maintenanceReason = maintenanceForm.customNote?.trim() ||
          'Station curfew / official emergency closure. 100% full refund initiated to customer.';
        refundStatus = 'full_refund_100pct';
      }

      const updatePayload = {
        status: updatedStatus,
        maintenance_reason: maintenanceReason,
        refund_status: refundStatus,
        updated_at: new Date().toISOString()
      };

      // Optimistic local state update
      setBookings(prev => prev.map(item => item.id === b.id ? { ...item, ...updatePayload } : item));

      const headers = await getAdminHeaders();
      let updateSuccess = false;

      // 1. Direct Supabase update
      try {
        const { data, error } = await supabase
          .from('rental_bookings')
          .update(updatePayload)
          .eq('id', b.id)
          .select();
        if (!error && Array.isArray(data) && data.length > 0) {
          updateSuccess = true;
        }
      } catch (_) { }

      // 2. Backend service-role update fallback
      if (!updateSuccess) {
        await axios.put(`/api/admin/rental-bookings?id=${b.id}`, updatePayload, { headers });
      }

      toast.success(`Resolution applied: Booking ${b.booking_ref} updated successfully!`);
      setMaintenanceModal(null);
      load(true);
    } catch (err) {
      toast.error('Failed to apply resolution: ' + (err.message || 'Error'));
    } finally {
      setResolvingMaintenance(false);
    }
  };

  if (loading) return <Spinner />;

  // Filtered Stations
  const filteredStations = stations.filter(s => {
    const matchesIsland = islandFilter === 'All' || s.island === islandFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || s.name.toLowerCase().includes(q) || s.landmark.toLowerCase().includes(q) || s.island.toLowerCase().includes(q);
    return matchesIsland && matchesSearch;
  });

  // Filtered Bookings
  const confirmedCount = bookings.filter(b => b.status === 'confirmed').length;
  const completedCount = bookings.filter(b => b.status === 'completed').length;
  const cancelledCount = bookings.filter(b => b.status === 'cancelled').length;
  const maintenanceCount = bookings.filter(b => b.status === 'cancelled_maintenance').length;

  let displayedBookings = bookings.filter(b => {
    const matchesStatus = statusFilter === 'all' ? true : b.status === statusFilter;
    const matchesDate = matchesBookingDateRange(b.pickup_date, timeframeFilter);
    const q = search.trim().toLowerCase();
    const matchesSearch = !q ||
      b.booking_ref?.toLowerCase().includes(q) ||
      b.vehicle_name?.toLowerCase().includes(q) ||
      b.station_name?.toLowerCase().includes(q) ||
      b.island?.toLowerCase().includes(q) ||
      b.pickup_hub?.toLowerCase().includes(q) ||
      b.driver_name?.toLowerCase().includes(q) ||
      b.driver_email?.toLowerCase().includes(q) ||
      b.driver_phone?.toLowerCase().includes(q) ||
      b.dl_number?.toLowerCase().includes(q);

    return matchesStatus && matchesDate && matchesSearch;
  });

  displayedBookings = [...displayedBookings].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    if (sortBy === 'pickup_asc') return new Date(a.pickup_date || 0) - new Date(b.pickup_date || 0);
    if (sortBy === 'amount_desc') return (b.total_amount || 0) - (a.total_amount || 0);
    return 0;
  });

  return (
    <div className="space-y-6">
      {/* ── Sub-Tab Switcher ──────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab('stations')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer ${activeSubTab === 'stations'
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
          >
            <FaWarehouse size={14} />
            <span>Rental Stations ({stations.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('bookings')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer ${activeSubTab === 'bookings'
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
          >
            <FaMotorcycle size={14} />
            <span>Rental Reservations ({bookings.length})</span>
          </button>
        </div>

        {activeSubTab === 'stations' ? (
          <button
            type="button"
            onClick={openAddStation}
            className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-sm cursor-pointer self-start sm:self-auto"
          >
            <FaPlus size={12} />
            <span>Add Station Hub</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => load(false)}
            className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 cursor-pointer self-start sm:self-auto"
            title="Refresh Hubs & Bookings"
          >
            <FaRedo size={13} />
          </button>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          VIEW 1: RENTAL STATIONS & FLEET CATALOG
          ═══════════════════════════════════════════════════════════════════════ */}
      {activeSubTab === 'stations' && (
        <div className="space-y-4">
          {/* Island Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-2xl border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Island Filter:</span>
              <div className="flex flex-wrap gap-1.5">
                {['All', ...ISLAND_OPTIONS].map(isl => (
                  <button
                    key={isl}
                    type="button"
                    onClick={() => setIslandFilter(isl)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${islandFilter === isl
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-amber-50'
                      }`}
                  >
                    {isl}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative min-w-[200px]">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                placeholder="Search hub or island..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 text-xs bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          {/* Stations Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredStations.map(stn => (
              <div
                key={stn.id}
                className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm space-y-3"
              >
                {/* Station Card Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600">
                        {stn.island}
                      </span>
                      {Array.isArray(stn.closed_dates) && stn.closed_dates.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                          <FaBan size={9} /> {stn.closed_dates.length} Blackout Date(s)
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleStationActive(stn)}
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/60 transition-colors cursor-pointer group"
                        title={`Click to switch station status to ${stn.is_active ? 'Paused / Closed' : 'Active / Open'}`}
                      >
                        {/* Thin Modern iOS-style Switch */}
                        <div
                          className={`relative inline-flex h-3.5 w-7 shrink-0 items-center rounded-full transition-colors duration-200 ease-in-out ${stn.is_active ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-2.5 w-2.5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${stn.is_active ? 'translate-x-3.5' : 'translate-x-0.5'
                              }`}
                          />
                        </div>
                        <span
                          className={`text-xs font-bold transition-colors ${stn.is_active
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                            }`}
                        >
                          Hub Status
                        </span>
                      </button>
                    </div>
                    <h3 className="font-extrabold text-base text-gray-900 dark:text-white mt-1">
                      {stn.name}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5 mt-0.5">
                      <FaMapMarkerAlt size={11} className="text-amber-500 shrink-0" />
                      <span>{stn.landmark}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditStation(stn)}
                      className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 cursor-pointer"
                      title="Edit Station Hub"
                    >
                      <FaEdit size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirm({
                        message: `Permanently delete rental hub "${stn.name}"?`,
                        onConfirm: () => handleDeleteStation(stn.id)
                      })}
                      className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 cursor-pointer"
                      title="Delete Station Hub"
                    >
                      <FaTrash size={12} />
                    </button>
                  </div>
                </div>

                {/* Direct Google Maps Link & Metadata */}
                <div className="flex flex-wrap items-center gap-3 text-xs pt-1 border-t border-gray-100 dark:border-gray-700/60">
                  <a
                    href={stn.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline font-bold"
                  >
                    <FaExternalLinkAlt size={10} />
                    <span>Open in Google Maps ↗</span>
                  </a>
                  <span className="text-gray-300 dark:text-gray-600">•</span>
                  <span className="text-gray-600 dark:text-gray-300">
                    <FaPhoneAlt size={10} className="inline mr-1 text-teal-500" />
                    {stn.phone}
                  </span>
                  <span className="text-gray-300 dark:text-gray-600">•</span>
                  <span className="text-amber-600 dark:text-amber-400 font-semibold">
                    Deposit: ₹{stn.deposit_amount}
                  </span>
                </div>

                {/* Return Hubs Dropdown Options */}
                <div className="text-[11px] text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/40 p-2 rounded-lg">
                  <strong className="text-gray-700 dark:text-gray-200">Return Hubs: </strong>
                  {(Array.isArray(stn.return_locations) ? stn.return_locations : ['Same Hub']).join(' • ')}
                </div>

                {/* Fleet Models Inventory Table */}
                <div className="space-y-1.5 pt-1">
                  <span className="text-[11px] font-black uppercase text-gray-400 tracking-wider">
                    Station Fleet &amp; Maintenance Inventory:
                  </span>
                  <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                    {(stn.fleet || []).map(m => {
                      const maint = m.under_maintenance || 0;
                      const available = Math.max(0, m.total_stock - maint);
                      return (
                        <div
                          key={m.model_id}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/90 text-xs border border-gray-200/80 dark:border-gray-700/80 shadow-xs"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="font-bold text-gray-900 dark:text-gray-100 truncate">
                              {m.name} <span className="font-normal text-gray-500 dark:text-gray-400">({m.cc || '110cc'}, {m.fuel || 'Petrol'})</span>
                            </div>
                            <div className="text-[10px] text-gray-500 dark:text-gray-400">
                              {m.mileage || '45 km/l'} • {m.transmission || 'Auto'} • ₹{m.price_per_day}/day
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${available > 0
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300/50 dark:border-emerald-800/60'
                              : 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-300/50 dark:border-red-800/60'
                              }`}>
                              {available}/{m.total_stock} Available
                            </span>
                            <div className="flex items-center gap-1 bg-white dark:bg-gray-800 p-0.5 rounded border border-gray-200 dark:border-gray-700 shadow-sm">
                              <button
                                type="button"
                                onClick={() => adjustMaintenanceStock(stn, m.model_id, -1)}
                                disabled={maint <= 0}
                                className="w-5 h-5 flex items-center justify-center font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 cursor-pointer rounded"
                                title="Reduce vehicle under maintenance"
                              >
                                -
                              </button>
                              <span className="text-[10px] font-bold px-1 text-amber-600 dark:text-amber-400" title="Vehicles currently in maintenance">
                                {maint} Maint
                              </span>
                              <button
                                type="button"
                                onClick={() => adjustMaintenanceStock(stn, m.model_id, 1)}
                                disabled={maint >= m.total_stock}
                                className="w-5 h-5 flex items-center justify-center font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 cursor-pointer rounded"
                                title="Add vehicle to maintenance"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          VIEW 2: RENTAL RESERVATIONS & COLLISION MANAGEMENT
          ═══════════════════════════════════════════════════════════════════════ */}
      {activeSubTab === 'bookings' && (
        <div className="space-y-4">
          {/* Status Pills */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All Bookings', count: bookings.length },
              { id: 'confirmed', label: 'Confirmed', count: confirmedCount },
              { id: 'completed', label: 'Completed', count: completedCount },
              { id: 'cancelled_maintenance', label: 'Maintenance Refund (100%)', count: maintenanceCount },
              { id: 'cancelled', label: 'Cancelled', count: cancelledCount }
            ].map(pill => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${statusFilter === pill.id
                  ? 'bg-amber-500 text-white shadow-sm'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200'
                  }`}
              >
                {pill.label} ({pill.count})
              </button>
            ))}
          </div>

          {/* Search & Date Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-2xl border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Date Range:</span>
              {['all', 'today', 'upcoming', 'past'].map(tf => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframeFilter(tf)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize cursor-pointer ${timeframeFilter === tf
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 font-bold'
                    : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                    }`}
                >
                  {tf}
                </button>
              ))}
            </div>

            <div className="relative min-w-[220px]">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
              <input
                type="text"
                placeholder="Search ref, driver, DL, station..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 text-xs bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          {/* Reservations Table */}
          {displayedBookings.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-sm">
              No vehicle rental reservations match your filter.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 text-gray-500 uppercase font-black tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-3">Booking Ref</th>
                    <th className="py-3 px-3">Primary Driver</th>
                    <th className="py-3 px-3">Island &amp; Station Hub</th>
                    <th className="py-3 px-3">Dates &amp; Duration</th>
                    <th className="py-3 px-3">Fleet Allocation</th>
                    <th className="py-3 px-3">Amount</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 bg-white dark:bg-gray-900">
                  {displayedBookings.map(b => (
                    <tr key={b.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/40">
                      <td className="py-3 px-3 font-mono font-bold text-amber-600 dark:text-amber-400">
                        {b.booking_ref}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-gray-900 dark:text-white">
                          {b.driver_name || b.guest_name || 'Customer'}
                        </div>
                        <div className="text-[11px] text-gray-500 dark:text-gray-400">
                          {b.driver_email || b.guest_email}
                        </div>
                        <div className="text-[10px] text-teal-600 dark:text-teal-400 font-mono">
                          DL: {b.dl_number || 'DL-VERIFIED'}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                          {b.island}
                        </span>
                        <div className="font-semibold text-gray-800 dark:text-gray-200 mt-0.5">
                          {b.pickup_hub || b.station_name}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          &rarr; Return: {b.return_hub || 'Same Hub'}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {b.pickup_date} &rarr; {b.return_date}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {b.total_days || 1} day{(b.total_days || 1) > 1 ? 's' : ''} rental
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-gray-900 dark:text-white">
                          {b.vehicle_name}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {b.vehicles || 1} Vehicle(s)
                        </div>
                        {b.maintenance_reason && (
                          <div className="mt-1 p-1 rounded bg-amber-50 dark:bg-amber-950/40 text-[10px] font-semibold text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                            {b.maintenance_reason}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 font-bold text-gray-900 dark:text-white">
                        ₹{(b.total_amount || 0).toLocaleString()}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${b.status === 'confirmed_upgraded' || b.maintenance_reason?.toLowerCase().includes('upgrade')
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300'
                          : b.status === 'partial_refund_maintenance' || b.maintenance_reason?.toLowerCase().includes('servicing') || b.maintenance_reason?.toLowerCase().includes('pro-rata') || b.maintenance_reason?.toLowerCase().includes('partial')
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200'
                            : b.status === 'cancelled' || b.status === 'cancelled_maintenance' || b.refund_status === 'full_refund_100pct' || b.maintenance_reason?.toLowerCase().includes('curfew')
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200'
                              : b.status === 'confirmed'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
                                : b.status === 'completed'
                                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                  : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                          }`}>
                          {b.status === 'confirmed_upgraded' || b.maintenance_reason?.toLowerCase().includes('upgrade') ? 'Upgraded' :
                            b.status === 'partial_refund_maintenance' || b.maintenance_reason?.toLowerCase().includes('servicing') || b.maintenance_reason?.toLowerCase().includes('pro-rata') || b.maintenance_reason?.toLowerCase().includes('partial') ? 'Partial Refund' :
                              b.status === 'cancelled' || b.status === 'cancelled_maintenance' || b.refund_status === 'full_refund_100pct' || b.maintenance_reason?.toLowerCase().includes('curfew') ? 'Curfew (100% Refund)' :
                                b.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Fleet Maintenance / Shortage Resolution Action */}
                          <button
                            type="button"
                            onClick={() => {
                              setMaintenanceModal(b);
                              setMaintenanceForm({
                                type: 'upgrade',
                                affectedUnits: Math.min(2, b.vehicles || 1),
                                customNote: ''
                              });
                            }}
                            className="p-1.5 rounded bg-purple-50 text-purple-700 hover:bg-purple-100 dark:bg-purple-900/30 dark:text-purple-300 cursor-pointer"
                            title="Resolve Fleet Maintenance / Shortage (Upgrade / Pro-Rata Refund)"
                          >
                            <FaWrench size={11} />
                          </button>

                          {b.status !== 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => updateStatus(b.id, 'confirmed')}
                              className="p-1.5 rounded bg-green-50 text-green-600 hover:bg-green-100 dark:bg-green-900/20 cursor-pointer"
                              title="Mark Confirmed"
                            >
                              <FaCheck size={11} />
                            </button>
                          )}
                          {b.status === 'confirmed' && (
                            <button
                              type="button"
                              onClick={() => updateStatus(b.id, 'completed')}
                              className="p-1.5 rounded bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/20 cursor-pointer"
                              title="Mark Handed Back & Completed"
                            >
                              <FaCheckCircle size={11} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setConfirm({
                              message: `Permanently delete rental booking ${b.booking_ref}?`,
                              onConfirm: () => handleDeleteBooking(b.id)
                            })}
                            className="p-1.5 rounded bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 cursor-pointer"
                            title="Delete Record"
                          >
                            <FaTrash size={11} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          ADD / EDIT STATION HUB MODAL
          ═══════════════════════════════════════════════════════════════════════ */}
      {stationModal && (
        <Modal
          title={stationModal === 'add' ? 'Add Island Rental Station Hub' : `Edit Hub: ${stationForm.name}`}
          onClose={() => setStationModal(null)}
          wide={true}
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <button
                type="button"
                onClick={() => setStationModal(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveStation}
                disabled={savingStation}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-xs shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer"
              >
                {savingStation ? 'Saving Station Hub...' : 'Save Station Hub'}
              </button>
            </div>
          }
        >
          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1 text-xs">
            {/* 1. Basic Station Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                  Island Location *
                </label>
                <select
                  value={stationForm.island}
                  onChange={e => setStationForm({ ...stationForm, island: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                >
                  {ISLAND_OPTIONS.map(isl => (
                    <option key={isl} value={isl}>{isl}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                  Station Hub Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Havelock Jetty Main Hub"
                  value={stationForm.name}
                  onChange={e => setStationForm({ ...stationForm, name: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                  Landmark &amp; Exit Counter Address *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Counter #3, Govind Nagar Jetty Exit, Opp. Police Helpdesk"
                  value={stationForm.landmark}
                  onChange={e => setStationForm({ ...stationForm, landmark: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                  Google Maps URL *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="https://maps.google.com/?q=..."
                    value={stationForm.google_maps_url}
                    onChange={e => setStationForm({ ...stationForm, google_maps_url: e.target.value })}
                    className="flex-1 p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono text-[11px]"
                  />
                  {stationForm.google_maps_url && (
                    <a
                      href={stationForm.google_maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl bg-blue-50 text-blue-600 font-bold flex items-center gap-1 hover:bg-blue-100 shrink-0"
                    >
                      <FaExternalLinkAlt size={11} /> Test
                    </a>
                  )}
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                  Station Contact Phone
                </label>
                <input
                  type="text"
                  placeholder="+91 94742 82001"
                  value={stationForm.phone}
                  onChange={e => setStationForm({ ...stationForm, phone: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                  Security Deposit (₹)
                </label>
                <input
                  type="number"
                  placeholder="1000"
                  value={stationForm.deposit_amount}
                  onChange={e => setStationForm({ ...stationForm, deposit_amount: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                  Operating Hours
                </label>
                <input
                  type="text"
                  placeholder="07:00 AM - 08:00 PM"
                  value={stationForm.operating_hours}
                  onChange={e => setStationForm({ ...stationForm, operating_hours: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            {/* 2. Return Locations */}
            <div>
              <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                Allowed Return Hub Locations (Single or Multiple)
              </label>
              <input
                type="text"
                placeholder="Comma separated: Same Hub, Port Blair Airport Hub, Havelock Jetty"
                value={stationForm.return_locations}
                onChange={e => setStationForm({ ...stationForm, return_locations: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
              <p className="text-[10px] text-gray-400 mt-1">
                Enter comma-separated return options. Users will choose from these in a clean dropdown during booking.
              </p>
            </div>

            {/* 3. Vehicle Category Checkboxes */}
            <div>
              <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                Vehicle Types Available at this Station
              </label>
              <div className="flex gap-4">
                {[
                  { id: 'scooty', label: 'Scooty / Moped' },
                  { id: 'bike', label: 'Motorcycle / Bike' },
                  { id: 'car', label: 'Car / SUV' }
                ].map(v => (
                  <label key={v.id} className="flex items-center gap-1.5 cursor-pointer font-medium text-gray-700 dark:text-gray-300">
                    <input
                      type="checkbox"
                      checked={(stationForm.vehicle_types || []).includes(v.id)}
                      onChange={e => {
                        const next = e.target.checked
                          ? [...(stationForm.vehicle_types || []), v.id]
                          : (stationForm.vehicle_types || []).filter(t => t !== v.id);
                        setStationForm({ ...stationForm, vehicle_types: next });
                      }}
                      className="rounded text-amber-500 focus:ring-amber-500"
                    />
                    <span>{v.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* 4. Rental Conditions (Supports Bullet Points & Bold) */}
            <div>
              <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">
                Station Conditions &amp; Guidelines (Supports bold &amp; bullet points)
              </label>
              <textarea
                rows={4}
                placeholder="• **Valid Driving License Required**: Original physical license or DigiLocker..."
                value={stationForm.conditions}
                onChange={e => setStationForm({ ...stationForm, conditions: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono text-[11px]"
              />
            </div>

            {/* 5. Dynamic Fleet Models Breakdown */}
            <div className="space-y-2 pt-2 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h4 className="font-black text-xs text-gray-800 dark:text-white uppercase tracking-wider">
                  Vehicle Models &amp; Technical Specs (CC, Fuel, Mileage, Transmission, Price)
                </h4>
                <button
                  type="button"
                  onClick={addFleetModel}
                  className="px-2.5 py-1 rounded-lg bg-amber-500 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer hover:bg-amber-600"
                >
                  <FaPlus size={9} /> Add Model
                </button>
              </div>

              <div className="space-y-2">
                {(stationForm.fleet || []).map((m, idx) => (
                  <div
                    key={m.model_id || idx}
                    className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-amber-600 dark:text-amber-400">
                        #{idx + 1} Model Details
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFleetModel(idx)}
                        className="text-red-500 hover:text-red-700 text-xs font-bold cursor-pointer"
                      >
                        Remove Model
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div className="col-span-2">
                        <label className="text-[10px] font-bold text-gray-500 block">Model Name *</label>
                        <input
                          type="text"
                          value={m.name}
                          onChange={e => updateFleetItem(idx, 'name', e.target.value)}
                          className="w-full p-1.5 rounded-lg border border-gray-200 text-xs bg-white dark:bg-gray-900"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] font-bold text-gray-500 block">Category *</label>
                          {!(stationForm.vehicle_types || []).includes(m.category) && (
                            <span className="text-[9px] font-bold text-rose-500 inline-flex items-center gap-1">
                              <FaExclamationTriangle size={9} /> Disabled
                            </span>
                          )}
                        </div>
                        <select
                          value={m.category}
                          onChange={e => updateFleetItem(idx, 'category', e.target.value)}
                          className={`w-full p-1.5 rounded-lg border text-xs bg-white dark:bg-gray-900 ${!(stationForm.vehicle_types || []).includes(m.category)
                            ? 'border-rose-400 bg-rose-50/40 text-rose-700 dark:text-rose-300'
                            : 'border-gray-200'
                            }`}
                        >
                          {(stationForm.vehicle_types || ['scooty', 'bike', 'car']).map(typeId => (
                            <option key={typeId} value={typeId}>
                              {typeId === 'scooty' ? 'Scooty / Moped' : typeId === 'bike' ? 'Motorcycle / Bike' : 'Car / 4×4 SUV'}
                            </option>
                          ))}
                          {/* If current model category was unchecked above, retain it as an option so data isn't lost */}
                          {!(stationForm.vehicle_types || []).includes(m.category) && (
                            <option value={m.category} disabled>
                              {m.category} (Disabled Above)
                            </option>
                          )}
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-gray-500 block">Engine CC</label>
                        <input
                          type="text"
                          placeholder="e.g. 110 cc"
                          value={m.cc}
                          onChange={e => updateFleetItem(idx, 'cc', e.target.value)}
                          className="w-full p-1.5 rounded-lg border border-gray-200 text-xs bg-white dark:bg-gray-900"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-gray-500 block">Fuel Type</label>
                        <select
                          value={m.fuel}
                          onChange={e => updateFleetItem(idx, 'fuel', e.target.value)}
                          className="w-full p-1.5 rounded-lg border border-gray-200 text-xs bg-white dark:bg-gray-900"
                        >
                          <option value="Petrol">Petrol</option>
                          <option value="Diesel">Diesel</option>
                          <option value="Electric">Electric</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-gray-500 block">Mileage</label>
                        <input
                          type="text"
                          placeholder="e.g. 50 km/l"
                          value={m.mileage}
                          onChange={e => updateFleetItem(idx, 'mileage', e.target.value)}
                          className="w-full p-1.5 rounded-lg border border-gray-200 text-xs bg-white dark:bg-gray-900"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-gray-500 block">Transmission</label>
                        <select
                          value={m.transmission}
                          onChange={e => updateFleetItem(idx, 'transmission', e.target.value)}
                          className="w-full p-1.5 rounded-lg border border-gray-200 text-xs bg-white dark:bg-gray-900"
                        >
                          <option value="Automatic">Automatic</option>
                          <option value="Manual">Manual</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-gray-500 block">Price / Day (₹)</label>
                        <input
                          type="number"
                          value={m.price_per_day}
                          onChange={e => updateFleetItem(idx, 'price_per_day', Number(e.target.value))}
                          className="w-full p-1.5 rounded-lg border border-gray-200 text-xs bg-white dark:bg-gray-900 font-bold text-amber-600"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-gray-500 block">Total Stock</label>
                        <input
                          type="number"
                          value={m.total_stock}
                          onChange={e => updateFleetItem(idx, 'total_stock', Number(e.target.value))}
                          className="w-full p-1.5 rounded-lg border border-gray-200 text-xs bg-white dark:bg-gray-900"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-gray-500 block">Under Maintenance</label>
                        <input
                          type="number"
                          value={m.under_maintenance || 0}
                          onChange={e => updateFleetItem(idx, 'under_maintenance', Number(e.target.value))}
                          className="w-full p-1.5 rounded-lg border border-gray-200 text-xs bg-white dark:bg-gray-900"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. Station Emergency / Weather & Curfew Closures */}
            <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
              <BlockedDatesCalendarPicker
                value={stationForm.closed_dates || ''}
                onChange={val => setStationForm({ ...stationForm, closed_dates: val })}
                label="Station Curfew, Emergency &amp; Holiday Closures"
                placeholder="No station blackout dates set. Click 'Open Calendar' to block dates."
              />
            </div>
          </div>
        </Modal>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          FLEET SHORTAGE & MAINTENANCE RESOLUTION MODAL
          ═══════════════════════════════════════════════════════════════════════ */}
      {maintenanceModal && (
        <Modal
          title={`Fleet Incident Resolution: ${maintenanceModal.booking_ref}`}
          onClose={() => setMaintenanceModal(null)}
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <button
                type="button"
                onClick={() => setMaintenanceModal(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleMaintenanceResolution}
                disabled={resolvingMaintenance}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer"
              >
                {resolvingMaintenance ? 'Applying Resolution...' : 'Apply Resolution & Sync Voucher'}
              </button>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            {/* Booking Summary Box */}
            <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-700 dark:text-gray-300">Customer:</span>
                <span className="font-extrabold text-gray-900 dark:text-white">
                  {maintenanceModal.driver_name} ({maintenanceModal.driver_phone || maintenanceModal.driver_email})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-700 dark:text-gray-300">Station Hub:</span>
                <span className="text-gray-900 dark:text-white font-semibold">
                  {maintenanceModal.station_name} • {maintenanceModal.island}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-700 dark:text-gray-300">Fleet Units Booked:</span>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                  {maintenanceModal.vehicles} Vehicle(s) ({maintenanceModal.vehicle_name})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-700 dark:text-gray-300">Total Transaction:</span>
                <span className="font-mono font-black text-gray-900 dark:text-white">
                  ₹{(maintenanceModal.total_amount || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Affected Units Selector */}
            <div>
              <label className="font-bold text-gray-800 dark:text-gray-200 block mb-1">
                Units Experiencing Maintenance / Servicing Shortage:
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="1"
                  max={maintenanceModal.vehicles || 1}
                  value={maintenanceForm.affectedUnits}
                  onChange={e => setMaintenanceForm({ ...maintenanceForm, affectedUnits: Math.max(1, Math.min(maintenanceModal.vehicles || 1, Number(e.target.value))) })}
                  className="w-24 p-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 font-bold text-center text-sm"
                />
                <span className="text-gray-500">
                  out of <strong>{maintenanceModal.vehicles || 1}</strong> total vehicle(s)
                </span>
              </div>
            </div>

            {/* Resolution Strategy Cards */}
            <div className="space-y-2">
              <label className="font-bold text-gray-800 dark:text-gray-200 block">
                Select Resolution Strategy:
              </label>

              {/* Option 1: Free Upgrade */}
              <div
                onClick={() => setMaintenanceForm(prev => ({ ...prev, type: 'upgrade' }))}
                className={`p-3 rounded-xl border-2 transition-all cursor-pointer ${maintenanceForm.type === 'upgrade'
                  ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full border-2 border-emerald-500 flex items-center justify-center">
                      {maintenanceForm.type === 'upgrade' && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
                    </span>
                    <strong className="text-emerald-700 dark:text-emerald-300 text-xs">
                      Option A: Complimentary Vehicle Upgrade (₹0 Extra Fee)
                    </strong>
                  </div>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                    Recommended
                  </span>
                </div>
                <p className="text-[11px] text-gray-600 dark:text-gray-400 mt-1 pl-6">
                  Assign complimentary higher-tier models (e.g. Royal Enfield or SUV) at ₹0 surcharge to replace the {maintenanceForm.affectedUnits} servicing unit(s). Customer voucher updates with "Confirmed (Upgraded)".
                </p>
              </div>

              {/* Option 2: Pro-Rata Partial Refund */}
              <div
                onClick={() => setMaintenanceForm(prev => ({ ...prev, type: 'partial_refund' }))}
                className={`p-3 rounded-xl border-2 transition-all cursor-pointer ${maintenanceForm.type === 'partial_refund'
                  ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full border-2 border-amber-500 flex items-center justify-center">
                      {maintenanceForm.type === 'partial_refund' && <span className="w-2 h-2 rounded-full bg-amber-500" />}
                    </span>
                    <strong className="text-amber-700 dark:text-amber-300 text-xs">
                      Option B: Partial Pro-Rata Refund + Active Units Ride
                    </strong>
                  </div>
                  <span className="font-mono font-bold text-amber-700 dark:text-amber-300">
                    Refund: ₹{Math.round(((maintenanceModal.total_amount || 0) / (maintenanceModal.vehicles || 1)) * maintenanceForm.affectedUnits).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-[11px] text-gray-600 dark:text-gray-400 mt-1 pl-6">
                  Keep the remaining {Math.max(0, (maintenanceModal.vehicles || 1) - maintenanceForm.affectedUnits)} active vehicle(s) confirmed for ride, while instantly refunding ₹{Math.round(((maintenanceModal.total_amount || 0) / (maintenanceModal.vehicles || 1)) * maintenanceForm.affectedUnits).toLocaleString('en-IN')} for the {maintenanceForm.affectedUnits} unavailable vehicle(s).
                </p>
              </div>

              {/* Option 3: Full Cancellation */}
              <div
                onClick={() => setMaintenanceForm(prev => ({ ...prev, type: 'full_refund' }))}
                className={`p-3 rounded-xl border-2 transition-all cursor-pointer ${maintenanceForm.type === 'full_refund'
                  ? 'border-rose-500 bg-rose-50/50 dark:bg-rose-950/30'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full border-2 border-rose-500 flex items-center justify-center">
                      {maintenanceForm.type === 'full_refund' && <span className="w-2 h-2 rounded-full bg-rose-500" />}
                    </span>
                    <strong className="text-rose-700 dark:text-rose-300 text-xs">
                      Option C: Full 100% Refund (Emergency / Curfew)
                    </strong>
                  </div>
                  <span className="font-mono font-bold text-rose-700 dark:text-rose-300">
                    Refund: ₹{(maintenanceModal.total_amount || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="text-[11px] text-gray-600 dark:text-gray-400 mt-1 pl-6">
                  Due to unexpected cyclone, island curfew, or station closure, cancel the reservation completely with a 100% full refund guarantee.
                </p>
              </div>
            </div>

            {/* Custom Advisory Note to Customer */}
            <div>
              <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
                Custom Customer Advisory Note (optional):
              </label>
              <textarea
                rows={2}
                placeholder="Leave blank for automatic professional notification, or enter specific counter pickup instructions..."
                value={maintenanceForm.customNote}
                onChange={e => setMaintenanceForm({ ...maintenanceForm, customNote: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs"
              />
            </div>
          </div>
        </Modal>
      )}

      {/* Confirmation Dialog */}
      {confirm && (
        <ConfirmDialog
          message={confirm.message}
          onConfirm={confirm.onConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
