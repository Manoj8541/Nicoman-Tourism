import React from 'react';
import { PORTAL_URL } from '../lib/supabase';
import { IconAlertCircle } from './Icons';

const PRESET_FLOWS = [
  {
    key: 'hotel',
    tag: 'HOTEL',
    tagBg: '#CCFBF1',
    tagColor: '#0F766E',
    title: 'SeaShell Resort & Spa',
    subtitle: 'Havelock Island • Deluxe Rooms • Live Availability',
    buttonLabel: 'Book Hotel',
    preset: {
      type: 'hotel',
      id: '1',
      name: 'SeaShell Resort & Spa',
      location: 'Havelock Island',
      price: 4500,
      guestName: 'Guest Traveler',
      guestEmail: 'traveler@andaman.nic.in',
    },
  },
  {
    key: 'ferry',
    tag: 'FERRY',
    tagBg: '#E0E7FF',
    tagColor: '#4338CA',
    title: 'Makruzz Express Ferry',
    subtitle: 'Port Blair → Havelock Island • Deck Seat Selection',
    buttonLabel: 'Book Ferry',
    getPreset: () => ({
      type: 'ferry',
      id: '1',
      name: 'Makruzz Express Ferry',
      from: 'Port Blair',
      to: 'Havelock Island',
      departure_time: '08:00 AM',
      price: 1250,
      date: new Date().toISOString().split('T')[0],
      guestName: 'Guest Traveler',
      guestEmail: 'traveler@andaman.nic.in',
    }),
  },
  {
    key: 'rental',
    tag: 'RENTAL',
    tagBg: '#FEF3C7',
    tagColor: '#B45309',
    title: 'Havelock Jetty Main Hub',
    subtitle: 'Havelock Island • Scooters, Royal Enfield & Thar 4x4',
    buttonLabel: 'Book Rental',
    preset: {
      type: 'rental',
      name: 'Havelock Jetty Main Hub',
      stationId: 'stn-havelock-jetty',
      stationName: 'Havelock Jetty Main Hub',
      island: 'Havelock Island',
      landmark: 'Govind Nagar Jetty Exit Counter',
      phone: '+91 94742 82001',
      deposit: 1000,
      guestName: 'Guest Traveler',
      guestEmail: 'traveler@andaman.nic.in',
    },
  },
];

export default function ErrorState({ onSelectPreset }) {
  return (
    <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
      <div style={{ color: '#0D9488', display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
        <IconAlertCircle size={48} />
      </div>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
        Direct Portal Access
      </h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', maxWidth: '26rem', margin: '0 auto 1.25rem', lineHeight: '1.4' }}>
        No journey or stay was selected from the main portal. Select a demo flow below to test the booking wizard immediately, or return to explore all listings:
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem', textAlign: 'left' }}>
        {PRESET_FLOWS.map((flow) => (
          <div
            key={flow.key}
            onClick={() => onSelectPreset && onSelectPreset(flow.getPreset ? flow.getPreset() : flow.preset)}
            style={{
              border: '1.5px solid #E2E8F0',
              borderRadius: '12px',
              padding: '0.85rem 1rem',
              background: '#F8FAFC',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#0D9488';
              e.currentTarget.style.background = '#F0FDFA';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#E2E8F0';
              e.currentTarget.style.background = '#F8FAFC';
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '4px', background: flow.tagBg, color: flow.tagColor }}>
                  {flow.tag}
                </span>
                <strong style={{ fontSize: '0.925rem', color: '#1E293B' }}>{flow.title}</strong>
              </div>
              <p style={{ margin: 0, fontSize: '0.775rem', color: '#64748B' }}>{flow.subtitle}</p>
            </div>
            <button type="button" className="btn-primary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
              {flow.buttonLabel} &rarr;
            </button>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
        <a
          href={PORTAL_URL}
          className="btn-outline"
          style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.5rem 1rem', fontSize: '0.85rem' }}
        >
          &larr; Explore Full Portal
        </a>
        <button type="button" className="btn-outline" onClick={() => window.close()} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
          Close Tab
        </button>
      </div>
    </div>
  );
}
