import React from 'react';
import { FaSearch, FaWrench, FaCheck, FaCheckCircle, FaTrash } from 'react-icons/fa';
import { getRentalBookingStatusBadge } from './rentalConstants';

export default function RentalBookingsListView({
  bookings,
  displayedBookings,
  counts,
  statusFilter,
  setStatusFilter,
  timeframeFilter,
  setTimeframeFilter,
  search,
  setSearch,
  onOpenMaintenance,
  updateStatus,
  handleDeleteBooking,
  setConfirm,
}) {
  const pills = [
    { id: 'all', label: 'All Bookings', count: bookings.length },
    { id: 'confirmed', label: 'Confirmed', count: counts.confirmed },
    { id: 'completed', label: 'Completed', count: counts.completed },
    { id: 'cancelled_maintenance', label: 'Maintenance Refund (100%)', count: counts.maintenance },
    { id: 'cancelled', label: 'Cancelled', count: counts.cancelled },
  ];

  return (
    <div className="space-y-4">
      {/* Status Pills */}
      <div className="flex flex-wrap gap-2">
        {pills.map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => setStatusFilter(pill.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              statusFilter === pill.id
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
          {['all', 'today', 'upcoming', 'past'].map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframeFilter(tf)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                timeframeFilter === tf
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
            onChange={(e) => setSearch(e.target.value)}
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
              {displayedBookings.map((b) => {
                const badge = getRentalBookingStatusBadge(b);
                return (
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
                      <div className="font-bold text-gray-900 dark:text-white">{b.vehicle_name}</div>
                      <div className="text-[10px] text-gray-400">{b.vehicles || 1} Vehicle(s)</div>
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
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${badge.className}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenMaintenance(b)}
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
                          onClick={() =>
                            setConfirm({
                              message: `Permanently delete rental booking ${b.booking_ref}?`,
                              onConfirm: () => handleDeleteBooking(b.id),
                            })
                          }
                          className="p-1.5 rounded bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 cursor-pointer"
                          title="Delete Record"
                        >
                          <FaTrash size={11} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
