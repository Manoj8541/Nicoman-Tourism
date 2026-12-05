import React from 'react';
import {
  FaSearch,
  FaTrash,
  FaMapMarkerAlt,
  FaEdit,
  FaExternalLinkAlt,
  FaPhoneAlt,
  FaBan,
} from 'react-icons/fa';
import { ISLAND_OPTIONS } from './rentalConstants';

export default function RentalStationsView({
  stations,
  islandFilter,
  setIslandFilter,
  search,
  setSearch,
  toggleStationActive,
  openEditStation,
  handleDeleteStation,
  adjustMaintenanceStock,
  setConfirm,
}) {
  return (
    <div className="space-y-4">
      {/* Island Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-2xl border border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Island Filter:</span>
          <div className="flex flex-wrap gap-1.5">
            {['All', ...ISLAND_OPTIONS].map((isl) => (
              <button
                key={isl}
                type="button"
                onClick={() => setIslandFilter(isl)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  islandFilter === isl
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
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 text-xs bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
          />
        </div>
      </div>

      {/* Stations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {stations.map((stn) => (
          <div
            key={stn.id}
            className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm space-y-3"
          >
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
                    <div
                      className={`relative inline-flex h-3.5 w-7 shrink-0 items-center rounded-full transition-colors duration-200 ease-in-out ${
                        stn.is_active ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-2.5 w-2.5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
                          stn.is_active ? 'translate-x-3.5' : 'translate-x-0.5'
                        }`}
                      />
                    </div>
                    <span
                      className={`text-xs font-bold transition-colors ${
                        stn.is_active ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      Hub Status
                    </span>
                  </button>
                </div>
                <h3 className="font-extrabold text-base text-gray-900 dark:text-white mt-1">{stn.name}</h3>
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
                  onClick={() =>
                    setConfirm({
                      message: `Permanently delete rental hub "${stn.name}"?`,
                      onConfirm: () => handleDeleteStation(stn.id),
                    })
                  }
                  className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 cursor-pointer"
                  title="Delete Station Hub"
                >
                  <FaTrash size={12} />
                </button>
              </div>
            </div>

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
              <span className="text-amber-600 dark:text-amber-400 font-semibold">Deposit: ₹{stn.deposit_amount}</span>
            </div>

            <div className="text-[11px] text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/40 p-2 rounded-lg">
              <strong className="text-gray-700 dark:text-gray-200">Return Hubs: </strong>
              {(Array.isArray(stn.return_locations) ? stn.return_locations : ['Same Hub']).join(' • ')}
            </div>

            <div className="space-y-1.5 pt-1">
              <span className="text-[11px] font-black uppercase text-gray-400 tracking-wider">
                Station Fleet &amp; Maintenance Inventory:
              </span>
              <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                {(stn.fleet || []).map((m) => {
                  const maint = m.under_maintenance || 0;
                  const available = Math.max(0, m.total_stock - maint);
                  return (
                    <div
                      key={m.model_id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 dark:bg-gray-900/90 text-xs border border-gray-200/80 dark:border-gray-700/80 shadow-xs"
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-bold text-gray-900 dark:text-gray-100 truncate">
                          {m.name}{' '}
                          <span className="font-normal text-gray-500 dark:text-gray-400">
                            ({m.cc || '110cc'}, {m.fuel || 'Petrol'})
                          </span>
                        </div>
                        <div className="text-[10px] text-gray-500 dark:text-gray-400">
                          {m.mileage || '45 km/l'} • {m.transmission || 'Auto'} • ₹{m.price_per_day}/day
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                            available > 0
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300/50 dark:border-emerald-800/60'
                              : 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-300/50 dark:border-red-800/60'
                          }`}
                        >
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
  );
}
