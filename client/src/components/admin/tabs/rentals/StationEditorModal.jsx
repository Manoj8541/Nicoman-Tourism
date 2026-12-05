import React from 'react';
import { FaExternalLinkAlt, FaPlus, FaExclamationTriangle } from 'react-icons/fa';
import { Modal, BlockedDatesCalendarPicker } from '../../AdminShared';
import { ISLAND_OPTIONS } from './rentalConstants';

export default function StationEditorModal({
  stationModal,
  stationForm,
  setStationForm,
  savingStation,
  onClose,
  onSave,
  addFleetModel,
  removeFleetModel,
  updateFleetItem,
}) {
  return (
    <Modal
      title={stationModal === 'add' ? 'Add Island Rental Station Hub' : `Edit Hub: ${stationForm.name}`}
      onClose={onClose}
      wide={true}
      footer={
        <div className="flex items-center justify-end gap-2 w-full">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={savingStation}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-xs shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer"
          >
            {savingStation ? 'Saving Station Hub...' : 'Save Station Hub'}
          </button>
        </div>
      }
    >
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">Island Location *</label>
            <select
              value={stationForm.island}
              onChange={(e) => setStationForm({ ...stationForm, island: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            >
              {ISLAND_OPTIONS.map((isl) => (
                <option key={isl} value={isl}>
                  {isl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">Station Hub Name *</label>
            <input
              type="text"
              placeholder="e.g. Havelock Jetty Main Hub"
              value={stationForm.name}
              onChange={(e) => setStationForm({ ...stationForm, name: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">Landmark &amp; Exit Counter Address *</label>
            <input
              type="text"
              placeholder="e.g. Counter #3, Govind Nagar Jetty Exit, Opp. Police Helpdesk"
              value={stationForm.landmark}
              onChange={(e) => setStationForm({ ...stationForm, landmark: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">Google Maps URL *</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="https://maps.google.com/?q=..."
                value={stationForm.google_maps_url}
                onChange={(e) => setStationForm({ ...stationForm, google_maps_url: e.target.value })}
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
            <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">Station Contact Phone</label>
            <input
              type="text"
              placeholder="+91 94742 82001"
              value={stationForm.phone}
              onChange={(e) => setStationForm({ ...stationForm, phone: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">Security Deposit (₹)</label>
            <input
              type="number"
              placeholder="1000"
              value={stationForm.deposit_amount}
              onChange={(e) => setStationForm({ ...stationForm, deposit_amount: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">Operating Hours</label>
            <input
              type="text"
              placeholder="07:00 AM - 08:00 PM"
              value={stationForm.operating_hours}
              onChange={(e) => setStationForm({ ...stationForm, operating_hours: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">
            Allowed Return Hub Locations (Single or Multiple)
          </label>
          <input
            type="text"
            placeholder="Comma separated: Same Hub, Port Blair Airport Hub, Havelock Jetty"
            value={stationForm.return_locations}
            onChange={(e) => setStationForm({ ...stationForm, return_locations: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
          <p className="text-[10px] text-gray-400 mt-1">
            Enter comma-separated return options. Users will choose from these in a clean dropdown during booking.
          </p>
        </div>

        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">
            Vehicle Types Available at this Station
          </label>
          <div className="flex gap-4">
            {[
              { id: 'scooty', label: 'Scooty / Moped' },
              { id: 'bike', label: 'Motorcycle / Bike' },
              { id: 'car', label: 'Car / SUV' },
            ].map((v) => (
              <label key={v.id} className="flex items-center gap-1.5 cursor-pointer font-medium text-gray-700 dark:text-gray-300">
                <input
                  type="checkbox"
                  checked={(stationForm.vehicle_types || []).includes(v.id)}
                  onChange={(e) => {
                    const next = e.target.checked
                      ? [...(stationForm.vehicle_types || []), v.id]
                      : (stationForm.vehicle_types || []).filter((t) => t !== v.id);
                    setStationForm({ ...stationForm, vehicle_types: next });
                  }}
                  className="rounded text-amber-500 focus:ring-amber-500"
                />
                <span>{v.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300 mb-1 block">
            Station Conditions &amp; Guidelines (Supports bold &amp; bullet points)
          </label>
          <textarea
            rows={4}
            placeholder="• **Valid Driving License Required**: Original physical license or DigiLocker..."
            value={stationForm.conditions}
            onChange={(e) => setStationForm({ ...stationForm, conditions: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono text-[11px]"
          />
        </div>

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
              <div key={m.model_id || idx} className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs text-amber-600 dark:text-amber-400">#{idx + 1} Model Details</span>
                  <button type="button" onClick={() => removeFleetModel(idx)} className="text-red-500 hover:text-red-700 text-xs font-bold cursor-pointer">
                    Remove Model
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="col-span-2">
                    <label className="text-[10px] font-bold text-gray-500 block">Model Name *</label>
                    <input
                      type="text"
                      value={m.name}
                      onChange={(e) => updateFleetItem(idx, 'name', e.target.value)}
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
                      onChange={(e) => updateFleetItem(idx, 'category', e.target.value)}
                      className={`w-full p-1.5 rounded-lg border text-xs bg-white dark:bg-gray-900 ${
                        !(stationForm.vehicle_types || []).includes(m.category)
                          ? 'border-rose-400 bg-rose-50/40 text-rose-700 dark:text-rose-300'
                          : 'border-gray-200'
                      }`}
                    >
                      {(stationForm.vehicle_types || ['scooty', 'bike', 'car']).map((typeId) => (
                        <option key={typeId} value={typeId}>
                          {typeId === 'scooty' ? 'Scooty / Moped' : typeId === 'bike' ? 'Motorcycle / Bike' : 'Car / 4×4 SUV'}
                        </option>
                      ))}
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
                      onChange={(e) => updateFleetItem(idx, 'cc', e.target.value)}
                      className="w-full p-1.5 rounded-lg border border-gray-200 text-xs bg-white dark:bg-gray-900"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block">Fuel Type</label>
                    <select
                      value={m.fuel}
                      onChange={(e) => updateFleetItem(idx, 'fuel', e.target.value)}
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
                      onChange={(e) => updateFleetItem(idx, 'mileage', e.target.value)}
                      className="w-full p-1.5 rounded-lg border border-gray-200 text-xs bg-white dark:bg-gray-900"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block">Transmission</label>
                    <select
                      value={m.transmission}
                      onChange={(e) => updateFleetItem(idx, 'transmission', e.target.value)}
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
                      onChange={(e) => updateFleetItem(idx, 'price_per_day', Number(e.target.value))}
                      className="w-full p-1.5 rounded-lg border border-gray-200 text-xs bg-white dark:bg-gray-900 font-bold text-amber-600"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block">Total Stock</label>
                    <input
                      type="number"
                      value={m.total_stock}
                      onChange={(e) => updateFleetItem(idx, 'total_stock', Number(e.target.value))}
                      className="w-full p-1.5 rounded-lg border border-gray-200 text-xs bg-white dark:bg-gray-900"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block">Under Maintenance</label>
                    <input
                      type="number"
                      value={m.under_maintenance || 0}
                      onChange={(e) => updateFleetItem(idx, 'under_maintenance', Number(e.target.value))}
                      className="w-full p-1.5 rounded-lg border border-gray-200 text-xs bg-white dark:bg-gray-900"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
          <BlockedDatesCalendarPicker
            value={stationForm.closed_dates || ''}
            onChange={(val) => setStationForm({ ...stationForm, closed_dates: val })}
            label="Station Curfew, Emergency & Holiday Closures"
            placeholder="No station blackout dates set. Click 'Open Calendar' to block dates."
          />
        </div>
      </div>
    </Modal>
  );
}
