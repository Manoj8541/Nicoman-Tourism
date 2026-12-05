import React from 'react';
import {
  IconScooter,
  IconMotorcycle,
  IconCar,
  IconZap,
  IconGasPump,
  IconSpeedometer,
  IconCog,
} from './Icons';

const CATEGORY_TABS = [
  { id: 'all', label: 'All Fleet Models' },
  { id: 'scooty', label: 'Scooters Only', Icon: IconScooter },
  { id: 'bike', label: 'Cruisers & Bikes', Icon: IconMotorcycle },
  { id: 'car', label: 'Cars & 4×4 SUVs', Icon: IconCar },
];

export default function RentalFleetPicker({
  fleetCategory,
  setFleetCategory,
  filteredFleet,
  bookedFleetCounts,
  rentalQuantities,
  setRentalQuantities,
}) {
  return (
    <>
      <div
        className="no-scrollbar"
        style={{
          display: 'flex',
          gap: '0.4rem',
          marginBottom: '0.85rem',
          overflowX: 'auto',
          paddingBottom: '0.2rem',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {CATEGORY_TABS.map((tab) => {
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
                whiteSpace: 'nowrap',
              }}
            >
              {TabIcon && <TabIcon size={14} color={isActive ? '#FFFFFF' : '#EA580C'} />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', textAlign: 'left' }}>
        {filteredFleet.map((model) => {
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
                  <span
                    style={{
                      fontSize: '0.65rem',
                      padding: '0.15rem 0.45rem',
                      borderRadius: '4px',
                      background: isOutOfStock ? '#E2E8F0' : currentQty > 0 ? '#FED7AA' : '#E2E8F0',
                      fontWeight: 800,
                      color: isOutOfStock ? '#64748B' : currentQty > 0 ? '#C2410C' : '#475569',
                      textTransform: 'uppercase',
                    }}
                  >
                    {model.category}
                  </span>
                </div>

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

                <div style={{ fontSize: '0.725rem', color: isOutOfStock ? '#EF4444' : currentQty > 0 ? '#EA580C' : '#0D9488', fontWeight: 600, marginTop: '0.3rem' }}>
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

                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    border: `1.5px solid ${isOutOfStock ? '#E2E8F0' : currentQty > 0 ? '#FB923C' : '#CBD5E1'}`,
                    borderRadius: '10px',
                    background: isOutOfStock ? '#F1F5F9' : '#FFFFFF',
                    overflow: 'hidden',
                  }}
                >
                  <button
                    type="button"
                    disabled={isOutOfStock || currentQty === 0}
                    onClick={() => !isOutOfStock && setRentalQuantities((prev) => ({ ...prev, [model.model_id]: Math.max(0, (prev[model.model_id] || 0) - 1) }))}
                    style={{
                      width: '32px',
                      height: '32px',
                      border: 'none',
                      background: isOutOfStock || currentQty === 0 ? '#F1F5F9' : '#FFFFFF',
                      cursor: isOutOfStock || currentQty === 0 ? 'not-allowed' : 'pointer',
                      fontWeight: 900,
                      fontSize: '1rem',
                      color: isOutOfStock || currentQty === 0 ? '#94A3B8' : '#EA580C',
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
                    onClick={() => !isOutOfStock && setRentalQuantities((prev) => ({ ...prev, [model.model_id]: Math.min(activeStock, (prev[model.model_id] || 0) + 1) }))}
                    style={{
                      width: '32px',
                      height: '32px',
                      border: 'none',
                      background: isOutOfStock || currentQty >= activeStock ? '#F1F5F9' : '#FFFFFF',
                      cursor: isOutOfStock || currentQty >= activeStock ? 'not-allowed' : 'pointer',
                      fontWeight: 900,
                      fontSize: '1rem',
                      color: isOutOfStock || currentQty >= activeStock ? '#94A3B8' : '#EA580C',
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
    </>
  );
}
