import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  supabase,
  isUUID,
  sumRentalBookedItems,
  extractBookedUnitsFromRecords,
  persistBookingWithFallback,
} from '../lib/supabase';
import { SPRING_TRANSITION, stepVariants } from '../constants/bookingConstants';
import { IconCard, IconLock, IconSpinner, IconAlertCircle } from './Icons';

export default function PaymentStep({ params, bookingData, onConflict, onConfirmed, onBack }) {
  const isHotel = params.type === 'hotel';
  const isRental = params.type === 'rental';
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [touched, setTouched] = useState({});

  const rawCard = cardNumber.replace(/\s/g, '');
  const cardValid = /^\d{16}$/.test(rawCard);
  const expiryValid = /^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry);
  const cvvValid = /^\d{3,4}$/.test(cvv);

  const errors = {
    card: !cardValid ? 'Enter a 16-digit card number' : '',
    expiry: !expiryValid ? 'Format must be MM/YY' : '',
    cvv: !cvvValid ? '3 or 4 digits' : '',
  };

  const isFormValid = cardValid && expiryValid && cvvValid;
  const markTouched = (field) => setTouched((prev) => ({ ...prev, [field]: true }));

  const formatCardInput = (val) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 16);
    return cleaned.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiryInput = (val) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 4);
    if (cleaned.length >= 3) return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    return cleaned;
  };

  const handlePay = async (e) => {
    e.preventDefault();
    if (!isFormValid || isProcessing) return;
    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const userSelected = bookingData.selectedUnits || [];

      if (isRental) {
        const rentalItems = bookingData.selectedRentalItems || [];
        const targetStnId = bookingData.stationId || params.stationId || params.id;
        const targetStnName = bookingData.stationName || params.stationName || params.name;

        let query = supabase
          .from('rental_bookings')
          .select('booking_ref, status, pickup_date, return_date, items, vehicles, station_id, station_name')
          .neq('status', 'cancelled')
          .neq('status', 'cancelled_maintenance')
          .lte('pickup_date', bookingData.dates.checkOut)
          .gte('return_date', bookingData.dates.checkIn);

        if (targetStnId && targetStnName) {
          query = query.or(`station_id.eq.${targetStnId},station_name.ilike.%${targetStnName}%`);
        } else if (targetStnId) {
          query = query.eq('station_id', targetStnId);
        }

        const { data: activeBookings, error: checkErr } = await query;
        if (!checkErr && Array.isArray(activeBookings)) {
          const bookedMap = sumRentalBookedItems(activeBookings);
          const fleetMap = {};
          (bookingData.stationFleet || []).forEach((m) => {
            fleetMap[m.model_id] = m.total_stock - (m.under_maintenance || 0);
          });

          for (const item of rentalItems) {
            const alreadyBooked = bookedMap[item.model_id] || 0;
            const maxCap = fleetMap[item.model_id] || 999;
            if (alreadyBooked + item.qty > maxCap) {
              const remainingAvail = Math.max(0, maxCap - alreadyBooked);
              setIsProcessing(false);
              onConflict(`${item.name} only has ${remainingAvail} unit(s) left for these dates. Another user booked ahead of you. Please select fewer units or another model.`);
              return;
            }
          }
        }
      } else if (isHotel) {
        const { data: activeBookings, error: checkErr } = await supabase
          .from('bookings')
          .select('booking_ref, status, check_in, check_out')
          .neq('status', 'cancelled')
          .eq('hotel_name', decodeURIComponent(params.name || ''))
          .lt('check_in', bookingData.dates.checkOut)
          .gt('check_out', bookingData.dates.checkIn);

        if (!checkErr && activeBookings) {
          const currentlyBooked = extractBookedUnitsFromRecords(activeBookings);
          const conflicts = userSelected.filter((u) => currentlyBooked.has(u.toUpperCase()));
          if (conflicts.length > 0) {
            setIsProcessing(false);
            onConflict(`Room(s) ${conflicts.join(', ')} was just booked by another user who finished payment first. Please select another available room.`);
            return;
          }
        }
      } else {
        const { data: activeBookings, error: checkErr } = await supabase
          .from('ferry_bookings')
          .select('booking_ref, status, travel_date')
          .neq('status', 'cancelled')
          .eq('ship_name', decodeURIComponent(params.name || ''))
          .eq('travel_date', bookingData.dates.date);

        if (!checkErr && activeBookings) {
          const currentlyBooked = extractBookedUnitsFromRecords(activeBookings);
          const conflicts = userSelected.filter((u) => currentlyBooked.has(u.toUpperCase()));
          if (conflicts.length > 0) {
            setIsProcessing(false);
            onConflict(`Seat(s) ${conflicts.join(', ')} was just booked by another traveler who finished payment first. Please select another available seat.`);
            return;
          }
        }
      }

      const randHex = Math.random().toString(36).substring(2, 7).toUpperCase();
      const unitsTag = userSelected.join('-');
      const stnTag = (bookingData.stationId || 'HLJ').replace('stn-', '').toUpperCase();
      const modelsTag = isRental
        ? (bookingData.selectedRentalItems || []).map((i) => `${i.qty}${i.model_id.slice(0, 3).toUpperCase()}`).join('-') || 'FLEET'
        : unitsTag;

      const generatedRef = isRental
        ? `RNT-${stnTag}-${modelsTag}-ANI${randHex}`
        : isHotel
          ? `HTL-${unitsTag}-ANI${randHex}`
          : `FRY-${unitsTag}-ANI${randHex}`;

      const persistSpec = isRental
        ? {
            table: 'rental_bookings',
            apiEndpoint: '/api/rental-bookings',
            idPrefix: 'rnt',
            payload: {
              user_id: isUUID(params.userId) ? params.userId : null,
              station_id: bookingData.stationId || params.stationId || 'stn-havelock-jetty',
              station_name: bookingData.stationName || decodeURIComponent(params.stationName || params.name || 'Havelock Jetty Main Hub'),
              pickup_hub: bookingData.pickupStation || decodeURIComponent(params.pickup_hub || 'Havelock Jetty Main Hub'),
              return_hub: bookingData.returnStation || bookingData.pickupStation || 'Same Hub',
              landmark: bookingData.stationLandmark || decodeURIComponent(params.landmark || 'Govind Nagar Jetty Exit Counter'),
              phone: bookingData.stationPhone || decodeURIComponent(params.phone || '+91 94742 82001'),
              booking_ref: generatedRef,
              island: decodeURIComponent(params.island || 'Havelock Island'),
              pickup_date: bookingData.dates.checkIn,
              return_date: bookingData.dates.checkOut,
              total_days: bookingData.dates.daysCount || 1,
              vehicles: bookingData.totalVehicles || userSelected.length || 1,
              vehicle_name: bookingData.vehicleSummary || decodeURIComponent(params.name || 'Island Rental Fleet'),
              items: bookingData.selectedRentalItems || [],
              driver_name: bookingData.guestName,
              driver_email: bookingData.guestEmail,
              driver_phone: bookingData.guestPhone || null,
              dl_number: bookingData.dlNumber || 'DL-PENDING',
              total_amount: bookingData.totalPrice,
              status: 'confirmed',
            },
          }
        : isHotel
          ? {
              table: 'bookings',
              apiEndpoint: '/api/bookings',
              idPrefix: 'htl',
              payload: {
                user_id: isUUID(params.userId) ? params.userId : null,
                hotel_id: isUUID(params.id) ? params.id : null,
                hotel_name: decodeURIComponent(params.name || 'Hotel Accommodation'),
                booking_ref: generatedRef,
                guest_name: bookingData.guestName,
                guest_email: bookingData.guestEmail,
                guest_phone: bookingData.guestPhone || null,
                check_in: bookingData.dates.checkIn,
                check_out: bookingData.dates.checkOut,
                guests: Number(params.guests) || userSelected.length || 1,
                rooms: userSelected.length,
                total_amount: bookingData.totalPrice,
                status: 'confirmed',
              },
            }
          : {
              table: 'ferry_bookings',
              apiEndpoint: '/api/ferry-bookings',
              idPrefix: 'fry',
              payload: {
                user_id: isUUID(params.userId) ? params.userId : null,
                schedule_id: isUUID(params.id) ? params.id : null,
                booking_ref: generatedRef,
                ship_name: decodeURIComponent(params.name || 'Express Ferry'),
                from: decodeURIComponent(params.from || 'Port Blair'),
                to: decodeURIComponent(params.to || 'Havelock Island'),
                travel_date: bookingData.dates.date,
                departure_time: params.departure_time || '08:00 AM',
                seats: userSelected.length,
                passenger_name: bookingData.guestName,
                passenger_email: bookingData.guestEmail,
                passenger_phone: bookingData.guestPhone || null,
                total_amount: bookingData.totalPrice,
                status: 'confirmed',
              },
            };

      const savedRecord = await persistBookingWithFallback(persistSpec);

      onConfirmed({
        ...bookingData,
        bookingRef: savedRecord.booking_ref,
        dbId: savedRecord.id,
      });
    } catch (err) {
      console.error('[Payment] Booking insertion failed:', err);
      setIsProcessing(false);
      setErrorMessage(err.message || 'Booking could not be saved. Please check your selected dates or try again.');
    }
  };

  return (
    <motion.form
      key="step-payment"
      variants={stepVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={SPRING_TRANSITION}
      onSubmit={handlePay}
    >
      <div className="demo-payment-alert" role="alert" style={{ background: '#F0FDF4', borderColor: '#BBF7D0', color: '#166534' }}>
        <IconLock size={15} color="#16A34A" />
        <span>256-Bit SSL Encrypted Checkout — Instant Reservation Guarantee</span>
      </div>

      {errorMessage && (
        <div className="demo-payment-alert" style={{ background: '#FEF2F2', borderColor: '#FCA5A5', color: '#B91C1C', marginBottom: '1rem' }}>
          <IconAlertCircle size={16} />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="form-group">
        <div>
          <label className="input-label">
            <span style={{ color: 'var(--accent)' }}><IconCard /></span>
            Card Number
          </label>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="cc-number"
            className={`custom-input ${touched.card && errors.card ? 'error' : ''}`}
            placeholder="4242 4242 4242 4242"
            value={cardNumber}
            onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
            onBlur={() => markTouched('card')}
            maxLength={19}
            style={{ fontFamily: 'monospace', letterSpacing: '0.08em' }}
            required
          />
          {touched.card && errors.card && <p className="error-text">{errors.card}</p>}
        </div>

        <div className="responsive-grid-2">
          <div>
            <label className="input-label">Expiry (MM/YY)</label>
            <input
              type="text"
              inputMode="numeric"
              autoComplete="cc-exp"
              className={`custom-input ${touched.expiry && errors.expiry ? 'error' : ''}`}
              placeholder="MM/YY"
              value={expiry}
              onChange={(e) => setExpiry(formatExpiryInput(e.target.value))}
              onBlur={() => markTouched('expiry')}
              maxLength={5}
              required
            />
            {touched.expiry && errors.expiry && <p className="error-text">{errors.expiry}</p>}
          </div>

          <div>
            <label className="input-label">CVV / CVC</label>
            <input
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              className={`custom-input ${touched.cvv && errors.cvv ? 'error' : ''}`}
              placeholder="123"
              value={cvv}
              onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
              onBlur={() => markTouched('cvv')}
              maxLength={4}
              style={{ fontFamily: 'monospace' }}
              required
            />
            {touched.cvv && errors.cvv && <p className="error-text">{errors.cvv}</p>}
          </div>
        </div>

        <div className="wizard-action-bar">
          <div className="wizard-action-row">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                disabled={isProcessing}
                className="btn-outline btn-back"
                style={{ cursor: isProcessing ? 'not-allowed' : 'pointer' }}
              >
                ← Previous
              </button>
            )}
            <button type="submit" className="btn-primary btn-next" disabled={!isFormValid || isProcessing}>
              {isProcessing ? (
                <>
                  <IconSpinner size={18} />
                  <span>Verifying &amp; Securing Booking...</span>
                </>
              ) : (
                <span>Pay &amp; Confirm {'\u20B9'}{bookingData.totalPrice?.toLocaleString('en-IN')}</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </motion.form>
  );
}
