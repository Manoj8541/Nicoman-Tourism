import React from 'react';
import { motion } from 'framer-motion';
import { formatDisplayDate } from '../lib/supabase';
import { SPRING_TRANSITION, BOUNCY_SPRING } from '../constants/bookingConstants';
import { IconCheck } from './Icons';

export default function ConfirmationStep({ params, bookingData }) {
  const isHotel = params.type === 'hotel';
  const isRental = params.type === 'rental';

  return (
    <motion.div
      key="step-confirmation"
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={SPRING_TRANSITION}
      style={{ textAlign: 'center' }}
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={BOUNCY_SPRING}
        style={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem',
          boxShadow: '0 8px 28px rgba(34, 197, 94, 0.35)',
        }}
      >
        <IconCheck size={40} color="#FFFFFF" strokeWidth={3.5} />
      </motion.div>

      <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
        Booking Confirmed &amp; Saved!
      </h2>
      <p style={{ fontSize: '0.925rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
        Your reservation is confirmed and your official voucher is ready.
      </p>

      <div
        style={{
          background: '#FFF7ED',
          border: '1.5px solid #FED7AA',
          borderRadius: 'var(--radius-md)',
          padding: '1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.85rem',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <span style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#EA580C' }}>
            {isRental ? 'Official Rental Reference Code' : isHotel ? 'Official Hotel Reference Code' : 'Official Ferry Ticket Code'}
          </span>
          <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#C2410C', fontFamily: 'monospace', letterSpacing: '0.08em', marginTop: '0.2rem' }}>
            {bookingData.bookingRef}
          </div>
        </div>

        <div
          style={{
            background: '#FFFFFF',
            padding: '0.625rem',
            borderRadius: '12px',
            border: '1px solid #FED7AA',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&margin=3&data=${encodeURIComponent(bookingData.bookingRef || '')}`}
            alt={`QR Code ${bookingData.bookingRef}`}
            width={120}
            height={120}
            style={{ display: 'block', borderRadius: '6px' }}
          />
          <span style={{ fontSize: '0.65rem', color: '#9A3412', fontWeight: 700, marginTop: '0.35rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Scan for {isRental ? 'Vehicle Pickup' : isHotel ? 'Hotel Check-In' : 'Ferry Boarding'}
          </span>
        </div>
      </div>

      <div className="receipt-card">
        <div className="receipt-row">
          <span className="receipt-label">{isRental ? 'Station & Fleet Hub' : isHotel ? 'Accommodation' : 'Ferry Line'}</span>
          <span className="receipt-value">
            {isRental ? bookingData.stationName || decodeURIComponent(params.stationName || params.name || '') : decodeURIComponent(params.name || '')}
          </span>
        </div>

        {isRental && (
          <>
            <div className="receipt-row">
              <span className="receipt-label">Station Physical Counter</span>
              <span className="receipt-value font-medium" style={{ textAlign: 'right', maxWidth: '60%' }}>
                {bookingData.stationLandmark || decodeURIComponent(params.landmark || 'Govind Nagar Jetty Exit Counter')}
              </span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">Station Helpdesk Phone</span>
              <span className="receipt-value font-mono font-bold" style={{ color: 'var(--accent)' }}>
                {bookingData.stationPhone || decodeURIComponent(params.phone || '+91 94742 82001')}
              </span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">Pickup &amp; Return Route</span>
              <span className="receipt-value">
                {bookingData.pickupStation || decodeURIComponent(params.pickup_hub || 'Havelock Jetty Hub')} &rarr; {bookingData.returnStation || 'Same Hub'}
              </span>
            </div>
          </>
        )}

        {isHotel && params.location && (
          <div className="receipt-row">
            <span className="receipt-label">Location</span>
            <span className="receipt-value">{decodeURIComponent(params.location)}</span>
          </div>
        )}

        {!isHotel && !isRental && params.from && params.to && (
          <div className="receipt-row">
            <span className="receipt-label">Route</span>
            <span className="receipt-value">
              {decodeURIComponent(params.from)} &rarr; {decodeURIComponent(params.to)}
            </span>
          </div>
        )}

        {isRental ? (
          <>
            <div className="receipt-row">
              <span className="receipt-label">Rental Duration</span>
              <span className="receipt-value">
                {formatDisplayDate(bookingData.dates?.checkIn)} &ndash; {formatDisplayDate(bookingData.dates?.checkOut)} ({bookingData.dates?.daysCount || 1} day{(bookingData.dates?.daysCount || 1) > 1 ? 's' : ''})
              </span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">Allocated Vehicles ({bookingData.totalVehicles || bookingData.selectedUnits?.length || 1})</span>
              <span className="receipt-value font-bold">
                {bookingData.vehicleSummary || bookingData.selectedUnits?.join(', ')}
              </span>
            </div>
            {bookingData.dlNumber && (
              <div className="receipt-row">
                <span className="receipt-label">Driving License (DL)</span>
                <span className="receipt-value font-mono">{bookingData.dlNumber}</span>
              </div>
            )}
          </>
        ) : isHotel ? (
          <>
            <div className="receipt-row">
              <span className="receipt-label">Stay Duration</span>
              <span className="receipt-value">
                {formatDisplayDate(bookingData.dates?.checkIn)} &ndash; {formatDisplayDate(bookingData.dates?.checkOut)} ({bookingData.dates?.nightsCount} night{bookingData.dates?.nightsCount > 1 ? 's' : ''})
              </span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">Allocated Rooms ({bookingData.selectedUnits?.length})</span>
              <span className="receipt-value">
                {bookingData.selectedUnits?.map((r) => `Room ${r}`).join(', ')}
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="receipt-row">
              <span className="receipt-label">Journey Date</span>
              <span className="receipt-value">{formatDisplayDate(bookingData.dates?.date)}</span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">Allocated Seats ({bookingData.selectedUnits?.length})</span>
              <span className="receipt-value">
                {bookingData.selectedUnits?.map((s) => `Seat ${s}`).join(', ')}
              </span>
            </div>
          </>
        )}

        <div className="receipt-row">
          <span className="receipt-label">{isRental ? 'Primary Driver' : 'Guest Contact'}</span>
          <span className="receipt-value">
            {bookingData.guestName} ({bookingData.guestEmail})
          </span>
        </div>

        <div className="receipt-total-row">
          <span className="receipt-total-label">Total Amount Paid</span>
          <span className="receipt-total-value">
            {'\u20B9'}{bookingData.totalPrice?.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className="btn-actions-row">
        <button type="button" className="btn-outline" onClick={() => window.print()}>
          Print Receipt
        </button>
        <button type="button" className="btn-outline" onClick={() => window.close()}>
          Close Tab
        </button>
      </div>
    </motion.div>
  );
}
