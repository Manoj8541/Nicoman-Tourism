import React from 'react';
import { motion } from 'framer-motion';
import { IconCheck } from './Icons';

export default function StepIndicator({ currentStep }) {
  const steps = [
    { id: 'availability', label: 'Select Units', num: 1 },
    { id: 'details', label: 'Your Details', num: 2 },
    { id: 'payment', label: 'Payment', num: 3 },
  ];

  const currentIdx = steps.findIndex((s) => s.id === currentStep);

  return (
    <div className="step-indicator-wrapper" role="navigation" aria-label="Booking progress">
      {steps.map((step, idx) => {
        const isCompleted = idx < currentIdx;
        const isActive = idx === currentIdx;

        return (
          <React.Fragment key={step.id}>
            <div className="step-item">
              <motion.div
                className={`step-circle ${isCompleted ? 'completed' : isActive ? 'active' : 'pending'}`}
                initial={false}
                animate={{ scale: isActive ? 1.05 : 1 }}
                transition={{ duration: 0.2 }}
              >
                {isCompleted ? <IconCheck size={16} strokeWidth={3} /> : step.num}
              </motion.div>
              <span className={`step-label ${isActive ? 'active' : isCompleted ? 'completed' : 'pending'}`}>
                {step.label}
              </span>
            </div>

            {idx < steps.length - 1 && (
              <div className="step-connector-line">
                <motion.div
                  className="step-connector-fill"
                  initial={false}
                  animate={{ width: idx < currentIdx ? '100%' : '0%' }}
                  transition={{ duration: 0.4, ease: 'easeInOut' }}
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
