import React from 'react';
import { Modal } from '../../AdminShared';

export default function MaintenanceResolutionModal({
  maintenanceModal,
  maintenanceForm,
  setMaintenanceForm,
  resolvingMaintenance,
  onClose,
  onResolve,
}) {
  const proRataRefund = Math.round(
    ((maintenanceModal.total_amount || 0) / (maintenanceModal.vehicles || 1)) * maintenanceForm.affectedUnits
  );

  return (
    <Modal
      title={`Fleet Incident Resolution: ${maintenanceModal.booking_ref}`}
      onClose={onClose}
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
            onClick={onResolve}
            disabled={resolvingMaintenance}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold text-xs shadow-md hover:shadow-lg disabled:opacity-50 cursor-pointer"
          >
            {resolvingMaintenance ? 'Applying Resolution...' : 'Apply Resolution & Sync Voucher'}
          </button>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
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
              onChange={(e) =>
                setMaintenanceForm({
                  ...maintenanceForm,
                  affectedUnits: Math.max(1, Math.min(maintenanceModal.vehicles || 1, Number(e.target.value))),
                })
              }
              className="w-24 p-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 font-bold text-center text-sm"
            />
            <span className="text-gray-500">
              out of <strong>{maintenanceModal.vehicles || 1}</strong> total vehicle(s)
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="font-bold text-gray-800 dark:text-gray-200 block">Select Resolution Strategy:</label>

          <div
            onClick={() => setMaintenanceForm((prev) => ({ ...prev, type: 'upgrade' }))}
            className={`p-3 rounded-xl border-2 transition-all cursor-pointer ${
              maintenanceForm.type === 'upgrade'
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
              Assign complimentary higher-tier models (e.g. Royal Enfield or SUV) at ₹0 surcharge to replace the{' '}
              {maintenanceForm.affectedUnits} servicing unit(s). Customer voucher updates with "Confirmed (Upgraded)".
            </p>
          </div>

          <div
            onClick={() => setMaintenanceForm((prev) => ({ ...prev, type: 'partial_refund' }))}
            className={`p-3 rounded-xl border-2 transition-all cursor-pointer ${
              maintenanceForm.type === 'partial_refund'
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
                Refund: ₹{proRataRefund.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-[11px] text-gray-600 dark:text-gray-400 mt-1 pl-6">
              Keep the remaining {Math.max(0, (maintenanceModal.vehicles || 1) - maintenanceForm.affectedUnits)} active vehicle(s) confirmed for ride, while instantly refunding ₹{proRataRefund.toLocaleString('en-IN')} for the {maintenanceForm.affectedUnits} unavailable vehicle(s).
            </p>
          </div>

          <div
            onClick={() => setMaintenanceForm((prev) => ({ ...prev, type: 'full_refund' }))}
            className={`p-3 rounded-xl border-2 transition-all cursor-pointer ${
              maintenanceForm.type === 'full_refund'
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

        <div>
          <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">
            Custom Customer Advisory Note (optional):
          </label>
          <textarea
            rows={2}
            placeholder="Leave blank for automatic professional notification, or enter specific counter pickup instructions..."
            value={maintenanceForm.customNote}
            onChange={(e) => setMaintenanceForm({ ...maintenanceForm, customNote: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs"
          />
        </div>
      </div>
    </Modal>
  );
}
