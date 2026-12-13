import React from 'react';
import { motion } from 'framer-motion';
import { BASE_URL } from '../lib/supabase';
import {
  HOTEL_ROOMS_LAYOUT,
  FERRY_SEATS_LAYOUT,
  SPRING_TRANSITION,
  stepVariants,
} from '../constants/bookingConstants';
import {
  IconCalendar,
  IconMapPin,
  IconCompass,
  IconAlertCircle,
  IconBed,
  IconFleetVehicle,
} from './Icons';
import RentalFleetPicker from './RentalFleetPicker';
import { useAvailabilityState } from '../hooks/useAvailabilityState';

export default function AvailabilityStep({ params, conflictNotice, onNext }) {
  const state = useAvailabilityState({ params, onNext });
  const {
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
  } = state;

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
            alt={isRental ? 'Rental Icon' : isHotel ? 'Hotel Icon' : 'Ferry Icon'}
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

      {/* Property / Sailing / Rental Station Notices */}
      {isHotel && hotelClosureNotice && (
        <div className="demo-payment-alert" style={{ background: '#FEF2F2', borderColor: '#FCA5A5', color: '#B91C1C', marginBottom: '1.25rem', textAlign: 'left' }}>
          <IconAlertCircle size={20} />
          <div style={{ flex: 1 }}>
            <strong style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.2rem' }}>Property Notice / Dates Closed:</strong>
            <p style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.4 }}>{hotelClosureNotice}</p>
          </div>
        </div>
      )}

      {!isHotel && !isRental && ferryClosureNotice && (
        <div className="demo-payment-alert" style={{ background: '#FEF2F2', borderColor: '#FCA5A5', color: '#B91C1C', marginBottom: '1.25rem', textAlign: 'left' }}>
          <IconAlertCircle size={20} />
          <div style={{ flex: 1 }}>
            <strong style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.2rem' }}>Vessel Dry-Dock / Sailing Notice:</strong>
            <p style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.4 }}>{ferryClosureNotice}</p>
          </div>
        </div>
      )}

      {isRental && isStationClosedOnDates && (
        <div className="demo-payment-alert" style={{ background: '#FEF2F2', borderColor: '#FCA5A5', color: '#B91C1C', marginBottom: '1.25rem', textAlign: 'left' }}>
          <IconAlertCircle size={20} />
          <div style={{ flex: 1 }}>
            <strong style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.2rem' }}>Rental Station Notice / Dates Closed:</strong>
            <p style={{ margin: 0, fontSize: '0.8rem', lineHeight: 1.4 }}>{isStationClosedOnDates}</p>
          </div>
        </div>
      )}

      {/* Hotel Overview & Amenities */}
      {isHotel && (hotelDetails?.description || (hotelDetails?.amenities && hotelDetails.amenities.length > 0)) && (
        <div style={{ background: '#F8FAFC', border: '1.5px solid #E2E8F0', borderRadius: '14px', padding: '1rem 1.25rem', marginBottom: '1.25rem', textAlign: 'left' }}>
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
                <span
                  key={i}
                  style={{
                    fontSize: '0.725rem',
                    padding: '0.2rem 0.55rem',
                    borderRadius: '6px',
                    background: '#FFFFFF',
                    border: '1px solid #CBD5E1',
                    color: '#0F172A',
                    fontWeight: 600,
                  }}
                >
                  ✓ {am}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Station Guidelines & Counter Instructions */}
      {isRental && activeStation && (
        <div style={{ background: '#F0FDFA', border: '1.5px solid #CCFBF1', borderRadius: '14px', padding: '0.875rem 1.125rem', marginBottom: '1.25rem', fontSize: '0.8rem', color: '#0F766E', textAlign: 'left' }}>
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

      {/* Real-time Conflict Alert */}
      {conflictNotice && (
        <div className="demo-payment-alert" style={{ background: '#FEF2F2', borderColor: '#FCA5A5', color: '#B91C1C', marginBottom: '1.25rem' }}>
          <IconAlertCircle size={18} />
          <div style={{ flex: 1 }}>
            <strong>First-Come First-Served Notice:</strong>
            <p style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>{conflictNotice}</p>
          </div>
        </div>
      )}

      {/* Rental Hub Dropdowns */}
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
              onChange={(e) => setReturnHub(e.target.value)}
              style={{ fontWeight: 600 }}
            >
              {(Array.isArray(activeStation.return_locations)
                ? activeStation.return_locations
                : typeof activeStation.return_locations === 'string'
                  ? activeStation.return_locations.split(',').map((s) => s.trim()).filter(Boolean)
                  : activeStation.return_stations || [activeStation.name, 'Same Hub']
              ).map((stn) => (
                <option key={stn} value={stn}>
                  {stn}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Date Pickers */}
      <div style={{ marginBottom: '0.5rem' }}>
        {isHotel || isRental ? (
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
                onChange={(e) => {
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
                onChange={(e) => setCheckOut(e.target.value)}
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
              {operatingDays && !operatingDays.some((d) => d.toLowerCase() === 'daily') && (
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
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        )}

        {!isHotel && !isRental && nonOperatingDayNotice && (
          <div style={{ background: '#FFFBEB', border: '1.5px solid #FDE68A', color: '#92400E', borderRadius: '12px', padding: '0.75rem 1rem', marginTop: '0.75rem', fontSize: '0.8rem', display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontWeight: 500, textAlign: 'left' }}>
            <IconAlertCircle size={18} color="#D97706" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ display: 'block', color: '#B45309', marginBottom: '0.15rem' }}>
                No Sailing on {nonOperatingDayNotice.selectedDay}
              </strong>
              <span>{nonOperatingDayNotice.message}</span>
            </div>
          </div>
        )}

        {!isHotel && !isRental && ferryClosureNotice && (
          <div style={{ background: '#FEF2F2', border: '1.5px solid #FCA5A5', color: '#991B1B', borderRadius: '12px', padding: '0.75rem 1rem', marginTop: '0.75rem', fontSize: '0.8rem', display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontWeight: 500, textAlign: 'left' }}>
            <IconAlertCircle size={18} color="#DC2626" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong style={{ display: 'block', color: '#B91C1C', marginBottom: '0.15rem' }}>
                Sailing Suspended / Maintenance
              </strong>
              <span>{ferryClosureNotice}</span>
            </div>
          </div>
        )}

        {isStationClosedOnDates && (
          <div style={{ background: '#FEF2F2', border: '1.5px solid #FCA5A5', color: '#991B1B', borderRadius: '12px', padding: '0.75rem 1rem', marginTop: '0.75rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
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

          {!isRental ? (
            <div className="selection-legend">
              <div className="legend-item"><span className="legend-dot available" /><span>Available</span></div>
              <div className="legend-item"><span className="legend-dot selected" /><span>Selected</span></div>
              <div className="legend-item"><span className="legend-dot booked" /><span>Booked</span></div>
            </div>
          ) : (
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent)' }}>
              {rentalCartSummary.totalQty} Selected • {durationCount} Day{durationCount > 1 ? 's' : ''}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.35rem 0.75rem', padding: '0.45rem 0.75rem', background: '#F8FAFC', borderRadius: '8px', marginBottom: '0.75rem', fontSize: '0.75rem', color: '#64748B' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#22C55E', display: 'inline-block' }} />
            Real-Time Availability Active
          </span>
          <span>{loadingAvailability ? 'Checking live schedule...' : isRental ? `${filteredFleet.length} models showing` : `${bookedUnitsSet.size} booked for date`}</span>
        </div>

        {isRental ? (
          <RentalFleetPicker
            fleetCategory={fleetCategory}
            setFleetCategory={setFleetCategory}
            filteredFleet={filteredFleet}
            bookedFleetCounts={bookedFleetCounts}
            rentalQuantities={rentalQuantities}
            setRentalQuantities={setRentalQuantities}
          />
        ) : isHotel ? (
          <div className="rooms-grid">
            {HOTEL_ROOMS_LAYOUT.map((room) => {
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
          <div className="ferry-seats-grid">
            {FERRY_SEATS_LAYOUT.map((seat, i) => {
              const isBooked = bookedUnitsSet.has(seat.id.toUpperCase());
              const isSelected = selectedUnits.includes(seat.id);
              return (
                <div key={seat.id} style={{ display: 'contents' }}>
                  {i === 8 && <div className="deck-aisle-divider">Main Passenger Deck</div>}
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

        {/* Selection Summary Bar */}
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
                    {rentalCartSummary.items.map((item) => (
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
                  {selectedUnits.map((unit) => (
                    <span key={unit} className="selected-unit-tag">
                      {isHotel ? `Room ${unit}` : `Seat ${unit}`}
                    </span>
                  ))}
                </div>
              </div>
              <div className="selection-price-total">
                Total ({isHotel ? `${durationCount} ${durationCount > 1 ? 'nights' : 'night'}` : '1 trip'}): <span>{'\u20B9'}{totalPrice.toLocaleString('en-IN')}</span>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="wizard-action-bar">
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
      </div>
    </motion.div>
  );
}
