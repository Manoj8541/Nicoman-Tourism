import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaTimes,
  FaPassport,
  FaShieldAlt,
  FaExclamationTriangle,
  FaCheckCircle,
  FaLeaf,
  FaCarSide,
  FaPlaneDeparture,
  FaInfoCircle,
  FaUser,
  FaGlobe,
  FaIdCard,
  FaMapMarkerAlt,
  FaChevronDown,
  FaCheck,
  FaBan
} from 'react-icons/fa';
import { GiIsland, GiCoral } from 'react-icons/gi';

const TravelAdvisoryModal = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('permits'); // 'permits' | 'laws'
  const [nationality, setNationality] = useState('indian'); // 'indian' | 'foreigner' | 'oci'
  const [destination, setDestination] = useState('general'); // 'general' | 'baratang' | 'nicobar'
  const [destDropdownOpen, setDestDropdownOpen] = useState(false);
  const destDropdownRef = useRef(null);

  // Lock background body scrolling strictly and support Escape key when modal is open
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [isOpen, onClose]);

  // Close destination dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (destDropdownRef.current && !destDropdownRef.current.contains(e.target)) {
        setDestDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const destinations = [
    {
      id: 'general',
      label: 'Standard Islands (Port Blair, Havelock, Neil, Diglipur)',
      icon: GiIsland,
      iconColor: 'text-teal-500'
    },
    {
      id: 'baratang',
      label: 'Baratang & Middle Andaman (via ATR Convoy)',
      icon: FaCarSide,
      iconColor: 'text-amber-500'
    },
    {
      id: 'nicobar',
      label: 'Nicobar District (Car Nicobar, Campbell Bay)',
      icon: FaShieldAlt,
      iconColor: 'text-rose-500'
    }
  ];

  // Dynamic Permit Advice Calculation
  const getPermitAdvice = () => {
    if (destination === 'nicobar') {
      return {
        badge: 'Strictly Restricted — Tribal Territory',
        badgeColor: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
        title: 'Tribal Pass Mandatory from Deputy Commissioner',
        summary: 'Nicobar District is declared a protected tribal reserve under the Protection of Aboriginal Tribes (PAT) Regulation.',
        points: [
          'Tourism is strictly prohibited across Car Nicobar and Central Nicobar Islands.',
          'Indian nationals require an official Tribal Pass issued by the Office of the Deputy Commissioner, Car Nicobar, for government duty or authorized transit.',
          'Transit access to Campbell Bay (Great Nicobar) is permitted only for authorized commercial vessels or government helicopter bookings with transit verification.',
          'Foreign nationals are not permitted entry under any circumstance without direct prior clearance from the Ministry of Home Affairs (MHA), New Delhi.'
        ]
      };
    }

    if (destination === 'baratang') {
      return {
        badge: nationality === 'foreigner' ? 'RAP Exempt + Convoy Pass' : 'Convoy Clearance Required',
        badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
        title: 'Andaman Trunk Road (ATR) Jarawa Convoy Transit',
        summary: 'Baratang Island is open for tourism, but transit through the Jarawa Tribal Reserve requires strict convoy compliance at the Jirkatang check-post.',
        points: [
          'Convoy departure batches from Jirkatang: 06:00 AM, 09:00 AM, 12:00 PM, and 02:30 PM only.',
          nationality === 'foreigner'
            ? 'Foreign nationals must present valid Passport, Indian Visa, and Port Blair immigration arrival stamp at Jirkatang gate.'
            : 'Indian tourists must present original Government Photo ID (Aadhaar / Voter ID / Passport) at Jirkatang check-post.',
          'Vehicle speed limit is capped at 40 km/h. Windows must remain closed while passing through the reserve.',
          'Zero Photography & Interaction: Interacting, gesturing, photographing, or offering food to Jarawa tribe members is a non-bailable criminal offense with up to 7 years imprisonment.'
        ]
      };
    }

    // General destinations (Port Blair, Havelock, Neil, Diglipur, Baratang)
    if (nationality === 'foreigner') {
      return {
        badge: 'RAP Exempt (Relaxed MHA Guidelines)',
        badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/30',
        title: 'Permit-Free for 30 Designated Islands',
        summary: 'Under Ministry of Home Affairs (MHA) relaxed regulations, foreign tourists do not require a Restricted Area Permit (RAP) for primary tourist islands.',
        points: [
          'Permitted Islands: Port Blair, Havelock (Swaraj Dweep), Neil (Shaheed Dweep), Baratang, Diglipur, Rangat, Long Island, and Ross Island (Netaji Bose Dweep).',
          'Immigration Verification: Mandatory passport stamping upon arrival at Veer Savarkar International Airport (IXZ) or Port Blair Sea Port.',
          'Valid Indian Tourist Visa or e-Visa must be active for the entire stay duration.',
          'Citizens of Afghanistan, China, and Pakistan, as well as foreign diplomatic passport holders, must obtain prior written approval from the Ministry of Home Affairs (MHA), New Delhi.'
        ]
      };
    }

    if (nationality === 'oci') {
      return {
        badge: 'Permit-Free Entry',
        badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30',
        title: 'OCI / NRI Clearance Guidelines',
        summary: 'Overseas Citizens of India (OCI cardholders) enjoy the same tourist travel freedoms as resident Indian citizens across all open islands.',
        points: [
          'Must carry original valid Passport and original OCI booklet during all inter-island ferry boardings.',
          'No Restricted Area Permit (RAP) required for the 30 recognized tourist islands.',
          'Standard environmental green protocols and tribal convoy restrictions apply equally.',
          'Visits for research, journalism, mountaineering, or commercial filming require prior registration with Andaman Administration.'
        ]
      };
    }

    // Default: Indian Citizen
    return {
      badge: 'Unrestricted Indian Entry',
      badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      title: 'No Permit Required for Indian Citizens',
      summary: 'Indian citizens have unrestricted travel access to all standard islands in the Andaman archipelago.',
      points: [
        'No permit, visa, or special clearance needed to enter Port Blair or hop between Havelock, Neil, Baratang, and Diglipur.',
        'Mandatory Document: Carry original Government Photo ID (Aadhaar, Voter ID, Driving License, or Passport). Every passenger must show ID at ferry boarding gates.',
        'Entry into tribal reserves and forest areas still requires check-post gate registration (Jirkatang, Middle Strait).',
        'Tribal areas in Nicobar District remain strictly off-limits without a Deputy Commissioner pass.'
      ]
    };
  };

  const advice = getPermitAdvice();

  // Render via React Portal into document.body to decouple from any parent transform/stacking contexts
  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 overflow-hidden overscroll-none"
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 15 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-4xl max-h-[88vh] bg-white dark:bg-gray-900 border border-teal-500/25 rounded-3xl shadow-2xl overflow-hidden flex flex-col z-10"
          >
          {/* Header - Clean, high contrast in light & dark mode */}
          <div className="relative px-5 sm:px-6 py-4 sm:py-5 bg-gradient-to-r from-teal-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center text-lg sm:text-xl shadow-inner border border-teal-500/30">
                <FaPassport />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-xl font-black text-gray-900 dark:text-white tracking-tight">
                    Island Travel Advisory & Rules
                  </h2>
                  <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-teal-500/10 text-teal-700 dark:text-teal-400 border border-teal-500/30">
                    Official
                  </span>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Andaman & Nicobar Administration regulations, RAP permits & Green Laws
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2.5 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <FaTimes size={18} />
            </button>
          </div>

          {/* Navigation Tabs - Modern Segmented Control with no scrollbars */}
          <div className="px-5 sm:px-6 pt-3 pb-2 bg-gray-50/80 dark:bg-gray-850/90 border-b border-gray-100 dark:border-gray-800 flex-shrink-0">
            <div className="grid grid-cols-2 gap-2 p-1 bg-gray-200/60 dark:bg-gray-800/80 rounded-2xl">
              <button
                onClick={() => setActiveTab('permits')}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'permits'
                    ? 'bg-teal-500 text-white shadow-md shadow-teal-500/25'
                    : 'text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-gray-700/50'
                }`}
              >
                <FaPassport className={activeTab === 'permits' ? 'text-white' : 'text-teal-600 dark:text-teal-400'} />
                <span>Permit & RAP Guidelines</span>
              </button>

              <button
                onClick={() => setActiveTab('laws')}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'laws'
                    ? 'bg-teal-500 text-white shadow-md shadow-teal-500/25'
                    : 'text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-gray-700/50'
                }`}
              >
                <FaShieldAlt className={activeTab === 'laws' ? 'text-white' : 'text-teal-600 dark:text-teal-400'} />
                <span>Environmental Laws & Green Protocol</span>
              </button>
            </div>
          </div>

          {/* Body Content - Subtle slim scrollbar */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-grow [scrollbar-width:thin] [scrollbar-color:#14b8a6_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-teal-500/50 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
            {/* TAB 1: PERMITS & RAP CALCULATOR */}
            {activeTab === 'permits' && (
              <div className="space-y-5">
                {/* Selectors with Clean Vector Icons (Zero Emojis/Stickers) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-800/40 p-4 rounded-2xl border border-gray-200/70 dark:border-gray-800">
                  {/* Nationality selector */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                      1. Traveler Nationality
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'indian', label: 'Indian Citizen', icon: FaUser, iconColor: 'text-teal-500' },
                        { id: 'foreigner', label: 'Foreign National', icon: FaGlobe, iconColor: 'text-blue-500' },
                        { id: 'oci', label: 'OCI / NRI', icon: FaIdCard, iconColor: 'text-purple-500' }
                      ].map((item) => {
                        const Icon = item.icon;
                        const isSelected = nationality === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setNationality(item.id)}
                            className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 border cursor-pointer ${
                              isSelected
                                ? 'bg-teal-500 text-white border-teal-500 shadow-md shadow-teal-500/20'
                                : 'bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:border-teal-400'
                            }`}
                          >
                            <Icon className={isSelected ? 'text-white' : item.iconColor} size={15} />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Destination custom styled dropdown */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                      2. Destination Zone
                    </label>
                    <div className="relative" ref={destDropdownRef}>
                      <button
                        type="button"
                        onClick={() => setDestDropdownOpen(!destDropdownOpen)}
                        className="w-full flex items-center justify-between py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer shadow-sm"
                        aria-haspopup="listbox"
                        aria-expanded={destDropdownOpen}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FaMapMarkerAlt className="text-teal-500 flex-shrink-0" />
                          <span className="truncate">
                            {destinations.find(d => d.id === destination)?.label}
                          </span>
                        </div>
                        <FaChevronDown className={`text-xs text-gray-400 transition-transform duration-200 flex-shrink-0 ${destDropdownOpen ? 'rotate-180 text-teal-500' : ''}`} />
                      </button>

                      <AnimatePresence>
                        {destDropdownOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: -6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.98 }}
                            transition={{ duration: 0.15 }}
                            className="absolute top-full left-0 right-0 mt-1.5 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 p-1.5 z-50 backdrop-blur-xl"
                            role="listbox"
                          >
                            {destinations.map(dest => {
                              const isSelected = destination === dest.id;
                              const DestIcon = dest.icon;
                              return (
                                <button
                                  key={dest.id}
                                  type="button"
                                  onClick={() => {
                                    setDestination(dest.id);
                                    setDestDropdownOpen(false);
                                  }}
                                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-left transition-all cursor-pointer ${
                                    isSelected
                                      ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20'
                                      : 'text-gray-700 dark:text-gray-200 hover:bg-teal-50 dark:hover:bg-gray-700/60 hover:text-teal-600 dark:hover:text-teal-400'
                                  }`}
                                  role="option"
                                  aria-selected={isSelected}
                                >
                                  <div className="flex items-center gap-2 truncate">
                                    <DestIcon className={isSelected ? 'text-white' : dest.iconColor} size={14} />
                                    <span className="truncate">{dest.label}</span>
                                  </div>
                                  {isSelected && <FaCheck className="text-white text-xs flex-shrink-0 ml-2" />}
                                </button>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                {/* Result Card */}
                <div className="bg-gradient-to-br from-teal-500/5 to-cyan-500/5 dark:from-teal-950/20 dark:to-cyan-950/20 border border-teal-500/20 rounded-2xl p-5 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wide border ${advice.badgeColor}`}>
                      {advice.badge}
                    </span>
                    <span className="text-[11px] text-gray-500 dark:text-gray-400 flex items-center gap-1 font-medium">
                      <FaInfoCircle className="text-teal-500" /> Ministry of Home Affairs Protocol
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-black text-gray-900 dark:text-white">
                      {advice.title}
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                      {advice.summary}
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-2 border-t border-gray-100 dark:border-gray-800">
                    {advice.points.map((point, idx) => (
                      <div key={idx} className="flex items-start gap-2.5">
                        <FaCheckCircle className="text-teal-500 text-sm mt-0.5 flex-shrink-0" />
                        <span className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-medium">
                          {point}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sensitive Nationalities Notice */}
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                  <FaExclamationTriangle className="text-amber-500 text-base mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-gray-800 dark:text-gray-200 leading-relaxed">
                    <strong className="text-amber-700 dark:text-amber-400">Important Immigration Proviso:</strong> Citizens of Afghanistan, China, and Pakistan, as well as foreign diplomatic passport holders, must obtain prior written clearance from the Ministry of Home Affairs (MHA), New Delhi, before booking commercial travel to the Andaman archipelago.
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: CRITICAL LAWS & ENVIRONMENTAL REGULATIONS */}
            {activeTab === 'laws' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 1. Sea Shell & Coral Ban */}
                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-800 space-y-2">
                  <div className="flex items-center gap-2 text-rose-500">
                    <GiCoral className="text-xl" />
                    <h4 className="text-sm font-black text-gray-900 dark:text-white">
                      Corals & Sea Shell Export Ban
                    </h4>
                  </div>
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                    Wildlife Protection Act (Sec 39, 40 & 51)
                  </span>
                  <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                    Collecting, carrying, or attempting to export corals (dead or alive) or natural sea shells from beaches is a <strong>punishable criminal offense</strong>. Airport CISF X-ray scanners seize shells, and violators face strict detention and non-bailable fines.
                  </p>
                  <p className="text-[11px] text-teal-600 dark:text-teal-400 font-bold">
                    ✓ Permitted: Processed handicrafts bought from government-approved emporiums accompanied by an authentic tax receipt and forest clearance hologram.
                  </p>
                </div>

                {/* 2. Plastic-Free Islands */}
                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-800 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-500">
                    <FaLeaf className="text-lg" />
                    <h4 className="text-sm font-black text-gray-900 dark:text-white">
                      Zero Single-Use Plastic Mandate
                    </h4>
                  </div>
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    Havelock & Neil Green Protocol
                  </span>
                  <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                    Swaraj Dweep (Havelock) and Shaheed Dweep (Neil) strictly prohibit single-use plastic water bottles and carry bags. Small plastic bottles are confiscated at ferry jetty checkpoints.
                  </p>
                  <p className="text-[11px] text-teal-600 dark:text-teal-400 font-bold">
                    ✓ Permitted: Carry reusable insulated steel or copper bottles. Free and subsidized RO drinking water dispensers are installed across all major jetties and attractions.
                  </p>
                </div>

                {/* 3. Jarawa Reserve Convoy Protocol */}
                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-800 space-y-2">
                  <div className="flex items-center gap-2 text-amber-500">
                    <FaCarSide className="text-lg" />
                    <h4 className="text-sm font-black text-gray-900 dark:text-white">
                      Jarawa Tribal Reserve & ATR Rules
                    </h4>
                  </div>
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    Protection of Aboriginal Tribes (PAT Act)
                  </span>
                  <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                    Transit on the Andaman Trunk Road between Jirkatang and Middle Strait moves exclusively in escorted convoys. Vehicle speed is capped at 40 km/h with windows rolled up.
                  </p>
                  <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1.5">
                    <FaBan size={11} /> Absolute Ban: Interacting, gesturing, photographing, or giving food to Jarawa tribe members carries 3 to 7 years non-bailable imprisonment.
                  </p>
                </div>

                {/* 4. Scuba 18h No-Fly Rule */}
                <div className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-800 space-y-2">
                  <div className="flex items-center gap-2 text-blue-500">
                    <FaPlaneDeparture className="text-lg" />
                    <h4 className="text-sm font-black text-gray-900 dark:text-white">
                      18-Hour Scuba No-Fly Safety Rule
                    </h4>
                  </div>
                  <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                    PADI / SSI Medical Safety Norm
                  </span>
                  <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                    To prevent Decompression Sickness (DCS / "the bends"), you must maintain a minimum <strong>18 to 24-hour surface interval</strong> between your last scuba dive and boarding any commercial flight from Port Blair.
                  </p>
                  <p className="text-[11px] text-teal-600 dark:text-teal-400 font-bold">
                    ✓ Best Practice: Complete all scuba adventures in Havelock at least 1.5 days before your scheduled flight departure.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className="px-5 sm:px-6 py-4 bg-gray-50 dark:bg-gray-850 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between flex-shrink-0">
            <span className="text-[11px] text-gray-500 dark:text-gray-400 flex items-center gap-1.5 font-medium">
              <GiIsland className="text-teal-500 text-sm" /> Andaman & Nicobar Administration • Directorate of Tourism
            </span>

            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md hover:shadow-teal-500/30 transition-all cursor-pointer"
            >
              I Understand & Agree
            </button>
          </div>
        </motion.div>
      </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default TravelAdvisoryModal;
