import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { parseQueryParams } from './constants/bookingConstants';
import SiteHeader from './components/SiteHeader';
import StepIndicator from './components/StepIndicator';
import AvailabilityStep from './components/AvailabilityStep';
import DetailsStep from './components/DetailsStep';
import PaymentStep from './components/PaymentStep';
import ConfirmationStep from './components/ConfirmationStep';
import ErrorState from './components/ErrorState';

const STEP_TITLES = {
  availability: 'Select & Check Live Availability',
  details: 'Primary Guest Information',
  payment: 'Complete Payment & Confirmation',
  confirmation: 'Reservation Confirmation',
};

export default function App() {
  const [params, setParams] = useState(parseQueryParams);
  const isValidEntry =
    ['hotel', 'ferry', 'rental'].includes(params.type) &&
    Boolean(params.name || params.id || params.stationId);

  const [step, setStep] = useState('availability');
  const [bookingData, setBookingData] = useState({});
  const [conflictNotice, setConflictNotice] = useState(null);

  if (!isValidEntry) {
    return (
      <div className="app-container">
        <SiteHeader />
        <main className="main-content">
          <div className="wizard-container">
            <div className="main-card">
              <ErrorState
                onSelectPreset={(preset) => {
                  setParams(preset);
                  setStep('availability');
                }}
              />
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-container">
      <SiteHeader />

      <main className="main-content">
        <div className="wizard-container">
          <div className="wizard-header">
            <h1 className="wizard-title">{STEP_TITLES[step]}</h1>
            <p className="wizard-subtitle">{decodeURIComponent(params.name || '')}</p>
          </div>

          {step !== 'confirmation' && <StepIndicator currentStep={step} />}

          <div className="main-card">
            <AnimatePresence mode="wait">
              {step === 'availability' && (
                <AvailabilityStep
                  key="step-avail"
                  params={params}
                  conflictNotice={conflictNotice}
                  onNext={(data) => {
                    setConflictNotice(null);
                    setBookingData((prev) => ({ ...prev, ...data }));
                    setStep('details');
                  }}
                />
              )}

              {step === 'details' && (
                <DetailsStep
                  key="step-det"
                  params={params}
                  initialData={bookingData}
                  onBack={() => setStep('availability')}
                  onNext={(data) => {
                    setBookingData((prev) => ({ ...prev, ...data }));
                    setStep('payment');
                  }}
                />
              )}

              {step === 'payment' && (
                <PaymentStep
                  key="step-pay"
                  params={params}
                  bookingData={bookingData}
                  onBack={() => setStep('details')}
                  onConflict={(msg) => {
                    setConflictNotice(msg);
                    setStep('availability');
                  }}
                  onConfirmed={(confirmedData) => {
                    setBookingData(confirmedData);
                    setStep('confirmation');
                  }}
                />
              )}

              {step === 'confirmation' && (
                <ConfirmationStep
                  key="step-conf"
                  params={params}
                  bookingData={bookingData}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
