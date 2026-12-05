import React from 'react';
import { BASE_URL, PORTAL_URL } from '../lib/supabase';

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-content">
        <a href={PORTAL_URL} className="brand-wrapper" title="Return to Nicoman Tourism">
          <div className="brand-icon">
            <img
              src={`${BASE_URL}logo_1.svg`}
              alt="Nicoman Logo"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
          <div className="brand-title">
            Nicoman <span>Bookings</span>
          </div>
        </a>
        <span className="brand-badge">Island Reservation Portal</span>
      </div>
    </header>
  );
}
