import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { SPRING_TRANSITION, stepVariants } from '../constants/bookingConstants';
import { IconUser, IconMail, IconPhone, IconLock } from './Icons';

export default function DetailsStep({ params, initialData, onNext, onBack }) {
  const isRental = params.type === 'rental';
  const [name, setName] = useState(initialData?.guestName || (params.guestName ? decodeURIComponent(params.guestName) : ''));
  const [email, setEmail] = useState(initialData?.guestEmail || (params.guestEmail ? decodeURIComponent(params.guestEmail) : ''));
  const [phone, setPhone] = useState(initialData?.guestPhone || (params.guestPhone ? decodeURIComponent(params.guestPhone) : ''));
  const [dlNumber, setDlNumber] = useState(initialData?.dlNumber || (params.dlNumber ? decodeURIComponent(params.dlNumber) : ''));
  const [touched, setTouched] = useState({});

  const nameValid = name.trim().length >= 2;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const phoneValid = /^\d{7,15}$/.test(phone.replace(/[\s\-().+]/g, ''));
  const dlValid = !isRental || dlNumber.trim().length >= 5;

  const errors = {
    name: !nameValid ? 'Full name is required (at least 2 characters)' : '',
    email: !emailValid ? 'Please enter a valid email address' : '',
    phone: !phoneValid ? 'Please enter a valid phone number (e.g. +91 9876543210 or +1 1234567890)' : '',
    dlNumber: !dlValid ? 'Valid Driving License (DL) number is required (min 5 characters)' : '',
  };

  const isFormValid = nameValid && emailValid && phoneValid && dlValid;
  const markTouched = (field) => setTouched((prev) => ({ ...prev, [field]: true }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isFormValid) return;
    onNext({
      guestName: name.trim(),
      guestEmail: email.trim(),
      guestPhone: phone.trim(),
      dlNumber: isRental ? dlNumber.trim().toUpperCase() : null,
    });
  };

  return (
    <motion.form
      key="step-details"
      variants={stepVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={SPRING_TRANSITION}
      onSubmit={handleSubmit}
      className="form-group"
    >
      {initialData?.totalPrice > 0 && (
        <div
          style={{
            background: '#F0FDFA',
            border: '1px solid #99F6E4',
            borderRadius: '12px',
            padding: '0.65rem 0.85rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.4rem 0.75rem',
            fontSize: '0.8rem',
            color: '#0F766E',
          }}
        >
          <span style={{ fontWeight: 700 }}>
            {isRental
              ? initialData.vehicleSummary || 'Selected Fleet'
              : (initialData.selectedUnits || []).map((u) => (params.type === 'hotel' ? `Room ${u}` : `Seat ${u}`)).join(', ')}
          </span>
          <span style={{ fontWeight: 900 }}>
            Total: {'\u20B9'}{initialData.totalPrice.toLocaleString('en-IN')}
          </span>
        </div>
      )}

      <div>
        <label className="input-label">
          <span style={{ color: 'var(--accent)' }}><IconUser /></span>
          {isRental ? 'Primary Driver / Rider Full Name' : 'Primary Guest / Passenger Full Name'}
        </label>
        <input
          type="text"
          className={`custom-input ${touched.name && errors.name ? 'error' : ''}`}
          placeholder="e.g. Johnathan Doe"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => markTouched('name')}
          autoComplete="name"
          required
        />
        {touched.name && errors.name && <p className="error-text">{errors.name}</p>}
      </div>

      <div>
        <label className="input-label">
          <span style={{ color: 'var(--accent)' }}><IconMail /></span>
          Confirmation Email Address
        </label>
        <input
          type="email"
          className={`custom-input ${touched.email && errors.email ? 'error' : ''}`}
          placeholder="e.g. john.doe@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => markTouched('email')}
          autoComplete="email"
          required
        />
        {touched.email && errors.email && <p className="error-text">{errors.email}</p>}
      </div>

      <div>
        <label className="input-label">
          <span style={{ color: 'var(--accent)' }}><IconPhone /></span>
          Contact Mobile Number
        </label>
        <input
          type="tel"
          className={`custom-input ${touched.phone && errors.phone ? 'error' : ''}`}
          placeholder="e.g. +91 98765 43210"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          onBlur={() => markTouched('phone')}
          autoComplete="tel"
          required
        />
        {touched.phone && errors.phone && <p className="error-text">{errors.phone}</p>}
      </div>

      {isRental && (
        <div>
          <label className="input-label">
            <span style={{ color: 'var(--accent)' }}><IconLock /></span>
            Driving License (DL) Number
          </label>
          <input
            type="text"
            className={`custom-input ${touched.dlNumber && errors.dlNumber ? 'error' : ''}`}
            placeholder="e.g. DL-0420110012345"
            value={dlNumber}
            onChange={(e) => setDlNumber(e.target.value.toUpperCase())}
            onBlur={() => markTouched('dlNumber')}
            required
          />
          {touched.dlNumber && errors.dlNumber && <p className="error-text">{errors.dlNumber}</p>}
        </div>
      )}

      {!isFormValid && (
        <p style={{ fontSize: '0.75rem', color: '#64748B', textAlign: 'center', marginTop: '0.15rem' }}>
          Complete all required fields above to enable payment.
        </p>
      )}

      <div className="wizard-action-bar">
        <div className="wizard-action-row">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="btn-outline btn-back"
            >
              Previous
            </button>
          )}
          <button type="submit" className="btn-primary btn-next" disabled={!isFormValid}>
            <span>Proceed to Payment</span>
          </button>
        </div>
      </div>
    </motion.form>
  );
}
