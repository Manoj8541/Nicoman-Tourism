// client/src/components/admin/tabs/RentalBookingsTab.jsx
// Dedicated Admin Management Center for Explore Island on Wheels

import React, { useState, useEffect, useCallback } from 'react';
import { FaMotorcycle, FaRedo, FaWarehouse, FaPlus } from 'react-icons/fa';
import toast from 'react-hot-toast';
import axios from 'axios';
import { supabase } from '../../../lib/supabase';
import { adminCache, getAdminHeaders, Spinner, ConfirmDialog, matchesBookingDateRange } from '../AdminShared';
import { DEFAULT_FLEET_PRESET, BLANK_STATION } from './rentals/rentalConstants';
import RentalStationsView from './rentals/RentalStationsView';
import RentalBookingsListView from './rentals/RentalBookingsListView';
import StationEditorModal from './rentals/StationEditorModal';
import MaintenanceResolutionModal from './rentals/MaintenanceResolutionModal';

export default function RentalBookingsTab() {
  const [activeSubTab, setActiveSubTab] = useState('stations');
  const [bookings, setBookings] = useState(adminCache.rentalBookings || []);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(!adminCache.rentalBookings);

  const [islandFilter, setIslandFilter] = useState('All');
  const [stationModal, setStationModal] = useState(null);
  const [stationForm, setStationForm] = useState(BLANK_STATION);
  const [savingStation, setSavingStation] = useState(false);
  const [maintenanceModal, setMaintenanceModal] = useState(null);
  const [maintenanceForm, setMaintenanceForm] = useState({ type: 'upgrade', affectedUnits: 1, customNote: '' });
  const [resolvingMaintenance, setResolvingMaintenance] = useState(false);

  const [statusFilter, setStatusFilter] = useState('all');
  const [timeframeFilter, setTimeframeFilter] = useState('all');
  const [sortBy] = useState('newest');
  const [search, setSearch] = useState('');
  const [confirm, setConfirm] = useState(null);

  const load = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const headers = await getAdminHeaders();

      let stnList = [];
      const { data: stnDb, error: stnErr } = await supabase.from('rental_stations').select('*').order('island', { ascending: true });
      if (!stnErr && Array.isArray(stnDb) && stnDb.length > 0) {
        stnList = stnDb;
      } else {
        const stationsRes = await axios.get('/api/admin/rental-stations', { headers }).catch(() => ({ data: [] }));
        stnList = Array.isArray(stationsRes.data) ? stationsRes.data : [];
      }
      setStations(stnList);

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
    } catch {
      if (!isSilent) toast.error('Failed to load rental hubs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(!!adminCache.rentalBookings);
  }, [load]);

  const openAddStation = () => {
    setStationForm({
      ...BLANK_STATION,
      id: `stn-${Date.now().toString(36)}`,
      fleet: JSON.parse(JSON.stringify(DEFAULT_FLEET_PRESET)),
    });
    setStationModal('add');
  };

  const openEditStation = (stn) => {
    setStationForm({
      ...stn,
      return_locations: Array.isArray(stn.return_locations) ? stn.return_locations.join(', ') : stn.return_locations || 'Same Hub',
      fleet: Array.isArray(stn.fleet) ? JSON.parse(JSON.stringify(stn.fleet)) : JSON.parse(JSON.stringify(DEFAULT_FLEET_PRESET)),
      vehicle_types: Array.isArray(stn.vehicle_types) ? stn.vehicle_types : ['scooty', 'bike'],
      closed_dates: Array.isArray(stn.closed_dates) ? stn.closed_dates.join(', ') : stn.closed_dates || '',
    });
    setStationModal(stn);
  };

  const handleSaveStation = async () => {
    if (!stationForm.name?.trim()) return toast.error('Station name is required');
    if (!stationForm.island?.trim()) return toast.error('Island selection is required');
    if (!stationForm.landmark?.trim()) return toast.error('Landmark / hub address is required');

    setSavingStation(true);
    const returnArr =
      typeof stationForm.return_locations === 'string'
        ? stationForm.return_locations.split(',').map((s) => s.trim()).filter(Boolean)
        : stationForm.return_locations || ['Same Hub'];

    const closedArr =
      typeof stationForm.closed_dates === 'string'
        ? stationForm.closed_dates.split(',').map((s) => s.trim()).filter(Boolean)
        : Array.isArray(stationForm.closed_dates)
          ? stationForm.closed_dates
          : [];

    const payload = {
      ...stationForm,
      deposit_amount: Number(stationForm.deposit_amount) || 1000,
      return_locations: returnArr.length > 0 ? returnArr : ['Same Hub'],
      vehicle_types: stationForm.vehicle_types || ['scooty', 'bike'],
      fleet: stationForm.fleet || [],
      closed_dates: closedArr,
      is_active: stationForm.is_active !== false,
      updated_at: new Date().toISOString(),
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
      setStations((prev) => prev.filter((s) => s.id !== id));
      setConfirm(null);
      load(true);
    } catch (err) {
      toast.error('Delete failed: ' + (err.response?.data?.error || err.message));
    }
  };

  const toggleStationActive = async (stn) => {
    const updatedStatus = !stn.is_active;
    setStations((prev) => prev.map((s) => (s.id === stn.id ? { ...s, is_active: updatedStatus } : s)));
    try {
      const headers = await getAdminHeaders();
      await axios.put(`/api/admin/rental-stations?id=${encodeURIComponent(stn.id)}`, { is_active: updatedStatus, updated_at: new Date().toISOString() }, { headers });
      toast.success(`${stn.name} is now ${updatedStatus ? 'Active & Open' : 'Closed for Maintenance'}`);
    } catch (err) {
      toast.error('Failed to update station status: ' + (err.response?.data?.error || err.message));
      load(true);
    }
  };

  const adjustMaintenanceStock = async (stn, modelId, delta) => {
    const updatedFleet = (stn.fleet || []).map((m) => {
      if (m.model_id === modelId) {
        const next = Math.max(0, Math.min(m.total_stock, (m.under_maintenance || 0) + delta));
        return { ...m, under_maintenance: next };
      }
      return m;
    });

    setStations((prev) => prev.map((s) => (s.id === stn.id ? { ...s, fleet: updatedFleet } : s)));
    try {
      const headers = await getAdminHeaders();
      await axios.put(`/api/admin/rental-stations?id=${encodeURIComponent(stn.id)}`, { fleet: updatedFleet, updated_at: new Date().toISOString() }, { headers });
      toast.success('Fleet maintenance count updated');
    } catch (err) {
      toast.error('Failed to update fleet maintenance: ' + (err.response?.data?.error || err.message));
      load(true);
    }
  };

  const updateFleetItem = (index, field, value) => {
    setStationForm((prev) => {
      const f = [...prev.fleet];
      f[index] = { ...f[index], [field]: value };
      return { ...prev, fleet: f };
    });
  };

  const addFleetModel = () => {
    setStationForm((prev) => ({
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
          under_maintenance: 0,
        },
      ],
    }));
  };

  const removeFleetModel = (index) => {
    setStationForm((prev) => ({ ...prev, fleet: prev.fleet.filter((_, i) => i !== index) }));
  };

  const syncBookingUpdate = async (id, updatePayload) => {
    const headers = await getAdminHeaders();
    let ok = false;
    try {
      const { data, error } = await supabase.from('rental_bookings').update(updatePayload).eq('id', id).select();
      if (!error && Array.isArray(data) && data.length > 0) ok = true;
    } catch (_) {}
    if (!ok) {
      await axios.put(`/api/admin/rental-bookings?id=${id}`, updatePayload, { headers });
    }
  };

  const updateStatus = async (id, status) => {
    const payload = {
      status,
      ...(status === 'confirmed' ? { maintenance_reason: null, refund_status: 'none' } : {}),
      updated_at: new Date().toISOString(),
    };
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...payload } : b)));
    try {
      await syncBookingUpdate(id, payload);
      toast.success(`Booking status changed to ${status}`);
      load(true);
    } catch (err) {
      toast.error('Status sync failed: ' + err.message);
      load(false);
    }
  };

  const handleDeleteBooking = async (id) => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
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
        maintenanceReason =
          maintenanceForm.customNote?.trim() ||
          `${affected} unit(s) upgraded complimentary to higher category at ₹0 fee due to scheduled fleet servicing.`;
      } else if (maintenanceForm.type === 'partial_refund') {
        updatedStatus = 'partial_refund_maintenance';
        const refundAmt = Math.round((totalAmount / totalVehicles) * affected);
        maintenanceReason =
          maintenanceForm.customNote?.trim() ||
          `${affected} of ${totalVehicles} vehicle(s) placed into sudden servicing. ₹${refundAmt.toLocaleString('en-IN')} pro-rata refund initiated. Remaining ${remaining} vehicle(s) fully confirmed for counter pickup.`;
        refundStatus = 'refunded';
      } else if (maintenanceForm.type === 'full_refund') {
        updatedStatus = 'cancelled';
        maintenanceReason =
          maintenanceForm.customNote?.trim() ||
          'Station curfew / official emergency closure. 100% full refund initiated to customer.';
        refundStatus = 'full_refund_100pct';
      }

      const updatePayload = {
        status: updatedStatus,
        maintenance_reason: maintenanceReason,
        refund_status: refundStatus,
        updated_at: new Date().toISOString(),
      };

      setBookings((prev) => prev.map((item) => (item.id === b.id ? { ...item, ...updatePayload } : item)));
      await syncBookingUpdate(b.id, updatePayload);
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

  const filteredStations = stations.filter((s) => {
    const matchesIsland = islandFilter === 'All' || s.island === islandFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || s.name.toLowerCase().includes(q) || s.landmark.toLowerCase().includes(q) || s.island.toLowerCase().includes(q);
    return matchesIsland && matchesSearch;
  });

  const counts = {
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    completed: bookings.filter((b) => b.status === 'completed').length,
    cancelled: bookings.filter((b) => b.status === 'cancelled').length,
    maintenance: bookings.filter((b) => b.status === 'cancelled_maintenance').length,
  };

  let displayedBookings = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'all' ? true : b.status === statusFilter;
    const matchesDate = matchesBookingDateRange(b.pickup_date, timeframeFilter);
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-700 pb-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab('stations')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer ${
              activeSubTab === 'stations'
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
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer ${
              activeSubTab === 'bookings'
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

      {activeSubTab === 'stations' ? (
        <RentalStationsView
          stations={filteredStations}
          islandFilter={islandFilter}
          setIslandFilter={setIslandFilter}
          search={search}
          setSearch={setSearch}
          toggleStationActive={toggleStationActive}
          openEditStation={openEditStation}
          handleDeleteStation={handleDeleteStation}
          adjustMaintenanceStock={adjustMaintenanceStock}
          setConfirm={setConfirm}
        />
      ) : (
        <RentalBookingsListView
          bookings={bookings}
          displayedBookings={displayedBookings}
          counts={counts}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          timeframeFilter={timeframeFilter}
          setTimeframeFilter={setTimeframeFilter}
          search={search}
          setSearch={setSearch}
          onOpenMaintenance={(b) => {
            setMaintenanceModal(b);
            setMaintenanceForm({
              type: 'upgrade',
              affectedUnits: Math.min(2, b.vehicles || 1),
              customNote: '',
            });
          }}
          updateStatus={updateStatus}
          handleDeleteBooking={handleDeleteBooking}
          setConfirm={setConfirm}
        />
      )}

      {stationModal && (
        <StationEditorModal
          stationModal={stationModal}
          stationForm={stationForm}
          setStationForm={setStationForm}
          savingStation={savingStation}
          onClose={() => setStationModal(null)}
          onSave={handleSaveStation}
          addFleetModel={addFleetModel}
          removeFleetModel={removeFleetModel}
          updateFleetItem={updateFleetItem}
        />
      )}

      {maintenanceModal && (
        <MaintenanceResolutionModal
          maintenanceModal={maintenanceModal}
          maintenanceForm={maintenanceForm}
          setMaintenanceForm={setMaintenanceForm}
          resolvingMaintenance={resolvingMaintenance}
          onClose={() => setMaintenanceModal(null)}
          onResolve={handleMaintenanceResolution}
        />
      )}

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
