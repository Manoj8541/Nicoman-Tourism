import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaStar, FaMapMarkerAlt, FaRupeeSign, FaCheck, FaHotel, FaWrench, FaExclamationTriangle, FaBan } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { SkeletonGrid } from '../components/SkeletonCard';

const formatIndianDate = (iso) => {
  const parts = String(iso || '').trim().split('-');
  return parts.length === 3 && parts[0].length === 4 ? `${parts[2]}-${parts[1]}-${parts[0]}` : iso;
};

const formatIndianBlackoutEntry = (cd) => {
  const str = String(cd || '').trim();
  if (str.includes(':') || str.includes(' to ') || str.includes('→')) {
    const [s, e] = str.split(/[:→]|\s+to\s+/).map(p => p.trim());
    return `${formatIndianDate(s)} to ${formatIndianDate(e)}`;
  }
  return formatIndianDate(str);
};

// ── URL construction — never hardcoded, always from env ───────────────────────
const BOOKING_BASE = import.meta.env.VITE_BOOKING_DEMO_URL;

const Hotels = () => {
  const [hotels, setHotels] = useState([]);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const catDropdownRef = useRef(null);

  const categories = ['All', 'Budget', 'Premium', 'Luxury', 'Ultra Luxury'];
  const { user, profile } = useAuth();

  // Close category dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (catDropdownRef.current && !catDropdownRef.current.contains(e.target)) {
        setCatDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    fetchHotels();
  }, []);

  // Supabase uses price_per_night and image_url; legacy fallback data uses price and image.
  // Normalise once here so the rest of the component always reads .price and .image.
  const normalizeHotel = (h) => ({
    ...h,
    price: h.price ?? h.price_per_night ?? 0,
    image: h.image ?? h.image_url ?? '',
  });

  const fetchHotels = async () => {
    try {
      const response = await axios.get('/api/hotels');
      setHotels(response.data.map(normalizeHotel));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching hotels:', error);
      // Fallback data
      setHotels([
        { id: 1, name: 'SeaShell Resort', location: 'Havelock Island', image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800', price: 5500, rating: 4.5, amenities: ['WiFi', 'Pool', 'Beach Access', 'Restaurant'], category: 'Luxury' },
        { id: 2, name: 'Peerless Resort', location: 'Port Blair', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', price: 4200, rating: 4.3, amenities: ['WiFi', 'Pool', 'Gym', 'Spa'], category: 'Premium' },
        { id: 3, name: 'Symphony Palms', location: 'Havelock Island', image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800', price: 6800, rating: 4.7, amenities: ['WiFi', 'Beach Access', 'Restaurant', 'Water Sports'], category: 'Luxury' },
        { id: 4, name: 'Coral Reef Resort', location: 'Neil Island', image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800', price: 3500, rating: 4.2, amenities: ['WiFi', 'Restaurant', 'Garden'], category: 'Budget' },
        { id: 5, name: 'TSG Aura', location: 'Port Blair', image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800', price: 3800, rating: 4.1, amenities: ['WiFi', 'Restaurant', 'Room Service'], category: 'Budget' },
        { id: 6, name: 'Taj Exotica Resort', location: 'Havelock Island', image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800', price: 15000, rating: 4.9, amenities: ['WiFi', 'Pool', 'Spa', 'Beach Access', 'Fine Dining'], category: 'Ultra Luxury' },
      ]);
      setLoading(false);
    }
  };

  const filteredHotels = hotels.filter(hotel => {
    const matchesCategory = filter === 'All' || hotel.category === filter;
    const q = search.trim().toLowerCase();
    const matchesSearch = !q ||
      hotel.name?.toLowerCase().includes(q) ||
      hotel.location?.toLowerCase().includes(q) ||
      hotel.category?.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  // Auth-gated handoff: signed-in users are sent to the demo booking site.
  // Name and email are auto-fetched from their account and pre-filled in the wizard.
  const handleCheckAvailability = (hotel) => {
    if (!user) {
      toast.error('Please sign in to book a hotel', {
        icon: (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        ),
      });
      setTimeout(() => { window.location.href = '/auth'; }, 800);
      return;
    }
    const params = new URLSearchParams({
      type: 'hotel',
      id: hotel.id,
      name: hotel.name,
      location: hotel.location || '',
      price: hotel.price || hotel.price_per_night || 0,
    });
    if (hotel.description) params.set('description', hotel.description);
    if (hotel.amenities && Array.isArray(hotel.amenities)) params.set('amenities', hotel.amenities.join(', '));
    // Auto-fetch name & email & phone & userId from signed-in user
    if (profile?.full_name) params.set('guestName', profile.full_name);
    if (user.email) params.set('guestEmail', user.email);
    if (profile?.phone) params.set('guestPhone', profile.phone);
    if (user.id) params.set('userId', user.id);
    const base = (BOOKING_BASE || '').replace(/\/+$/, '');
    const bookingUrl = base
      ? `${base}/book/?${params.toString()}`
      : `/book/?${params.toString()}`;
    window.open(bookingUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="flex items-center justify-center gap-3.5 sm:gap-5 mb-4 flex-wrap">
            <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 md:w-[5.25rem] md:h-[5.25rem] rounded-2xl md:rounded-3xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white shadow-lg shadow-teal-500/30 shrink-0">
              <FaHotel className="text-3xl sm:text-4xl md:text-5xl" />
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white">
              Find Your <span className="gradient-text">Perfect Stay</span>
            </h1>
          </div>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            From beachfront resorts to budget-friendly hotels, find the perfect accommodation for your island adventure
          </p>
        </motion.div>

        {/* Search + Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12 relative z-30"
        >
          {/* Glassmorphism card wrapping the search bar */}
          <div className="relative z-30 max-w-3xl mx-auto bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/60 dark:border-gray-700/60 p-2 flex flex-col sm:flex-row gap-2">


            {/* Search input */}
            <div className="relative flex-1 sm:pl-3">
              <div className="absolute left-5 sm:left-7 top-1/2 -translate-y-1/2 w-5 h-5 text-teal-400">
                <svg fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
                </svg>
              </div>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search hotel name or location..."
                className="w-full pl-12 pr-10 py-3.5 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm font-medium focus:outline-none"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-300 hover:bg-teal-100 dark:hover:bg-teal-800 hover:text-teal-600 flex items-center justify-center transition-all"
                  aria-label="Clear search"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            {/* Divider */}
            <div className="hidden sm:block w-px bg-gray-200 dark:bg-gray-600 my-2" />

            {/* Category Custom Dropdown with Full CSS */}
            <div className="relative z-40 sm:w-56" ref={catDropdownRef}>
              <button
                type="button"
                onClick={() => setCatDropdownOpen(!catDropdownOpen)}
                className="w-full flex items-center justify-between pl-3 pr-3 py-3.5 bg-transparent text-gray-900 dark:text-white text-sm font-semibold focus:outline-none cursor-pointer"
                id="hotel-category-dropdown-btn"
                aria-haspopup="listbox"
                aria-expanded={catDropdownOpen}
              >
                <div className="flex items-center gap-2 truncate">
                  <svg className="w-4 h-4 text-teal-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18M7 8h10M11 12h4" />
                  </svg>
                  <span className="truncate">{filter === 'All' ? 'All Categories' : filter}</span>
                </div>
                <svg className={`w-4 h-4 text-gray-400 transition-transform duration-200 flex-shrink-0 ${catDropdownOpen ? 'rotate-180 text-teal-500' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Glassmorphism custom dropdown menu */}
              <AnimatePresence>
                {catDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 right-0 sm:w-56 mt-2 bg-white/95 dark:bg-gray-800/95 rounded-2xl shadow-2xl border border-gray-200/80 dark:border-gray-700/80 p-1.5 z-50 backdrop-blur-2xl"
                    role="listbox"
                  >
                    {categories.map((cat) => {
                      const isSelected = filter === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setFilter(cat);
                            setCatDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${isSelected
                            ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20'
                            : 'text-gray-700 dark:text-gray-200 hover:bg-teal-50 dark:hover:bg-gray-700/60 hover:text-teal-600 dark:hover:text-teal-400'
                            }`}
                          role="option"
                          aria-selected={isSelected}
                        >
                          <span>{cat === 'All' ? 'All Categories' : cat}</span>
                          {isSelected && <FaCheck className="text-white text-xs" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Search button */}
            <button
              onClick={() => { }}
              className="sm:self-center px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-sm font-bold shadow-lg shadow-teal-500/30 hover:shadow-teal-500/50 hover:scale-105 active:scale-95 transition-all duration-200 whitespace-nowrap"
            >
              Search
            </button>
          </div>

          {/* Result count badge */}
          {(search || filter !== 'All') && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-center mt-4"
            >
              <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium shadow-sm border ${filteredHotels.length === 0
                ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400'
                : 'bg-teal-50 dark:bg-teal-900/20 border-teal-200 dark:border-teal-800 text-teal-700 dark:text-teal-300'
                }`}>
                <span className={`w-2 h-2 rounded-full ${filteredHotels.length === 0 ? 'bg-red-400' : 'bg-teal-400'}`} />
                {filteredHotels.length === 0
                  ? 'No hotels match your search'
                  : `${filteredHotels.length} hotel${filteredHotels.length !== 1 ? 's' : ''} found${filter !== 'All' ? ` · ${filter}` : ''}${search ? ` · "${search}"` : ''}`
                }
              </span>
            </motion.div>
          )}
        </motion.div>

        {/* Hotels Grid */}
        {loading ? (
          <SkeletonGrid count={6} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredHotels.map((hotel, index) => (
              <motion.div
                key={hotel.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.2) }}
                className="group h-full"
              >
                <div className="card overflow-hidden h-full flex flex-col">
                  {/* Image */}
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={hotel.image}
                      alt={hotel.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                    {/* Price Badge */}
                    <div className="absolute top-3 right-3">
                      <div className="px-2.5 py-1.5 bg-white/95 backdrop-blur-sm rounded-xl shadow-md">
                        <div className="flex items-center gap-0.5">
                          <FaRupeeSign className="text-teal-600 text-xs" />
                          <span className="text-lg font-black text-gray-900">{hotel.price.toLocaleString()}</span>
                        </div>
                        <p className="text-[10px] text-gray-500 text-right leading-none">per night</p>
                      </div>
                    </div>

                    {/* Category Badge & Maintenance Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap max-w-[58%]">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${hotel.category === 'Ultra Luxury' ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white' :
                        hotel.category === 'Luxury' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' :
                          hotel.category === 'Premium' ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white' :
                            'bg-gray-200 text-gray-700'
                        }`}>
                        {hotel.category}
                      </span>
                      {hotel.is_under_maintenance && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-black bg-amber-500 text-white shadow-md flex items-center gap-1 uppercase">
                          <FaWrench size={10} /> Under Renovation
                        </span>
                      )}
                    </div>

                    {/* Rating */}
                    <div className="absolute bottom-4 left-4 flex items-center gap-2">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <FaStar
                            key={i}
                            className={i < Math.floor(hotel.rating) ? 'text-yellow-400' : 'text-white/40'}
                          />
                        ))}
                      </div>
                      <span className="text-white font-bold">{hotel.rating}</span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-teal-600 transition-colors">
                      {hotel.name}
                    </h3>

                    <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm mb-4">
                      <FaMapMarkerAlt className="mr-2 text-teal-500" />
                      {hotel.location}
                    </div>

                    {/* Amenities */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {hotel.amenities.slice(0, 4).map((amenity, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1.5 bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 rounded-lg text-sm font-medium"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>

                    {!hotel.is_under_maintenance && Array.isArray(hotel.closed_dates) && hotel.closed_dates.length > 0 && (
                      <div className="mb-4 px-3 py-1.5 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-800/60 text-xs text-rose-700 dark:text-rose-300 font-medium flex items-center gap-1.5">
                        <FaBan size={10} className="shrink-0" />
                        <span className="truncate">
                          Blackout dates: {hotel.closed_dates.map(formatIndianBlackoutEntry).join(', ')}
                        </span>
                      </div>
                    )}

                    {/* Check Availability button — auth-gated & maintenance-aware */}
                    <button
                      id={`hotel-book-${hotel.id}`}
                      onClick={() => !hotel.is_under_maintenance && handleCheckAvailability(hotel)}
                      disabled={Boolean(hotel.is_under_maintenance)}
                      className={`mt-auto w-full inline-flex items-center justify-center gap-2 text-base ${hotel.is_under_maintenance
                          ? 'py-3 px-4 rounded-xl bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-bold opacity-75 cursor-not-allowed'
                          : 'btn-primary'
                        }`}
                    >
                      {hotel.is_under_maintenance ? (
                        <>
                          <FaWrench size={14} className="text-amber-500" />
                          <span>Under Renovation / Closed</span>
                        </>
                      ) : user ? (
                        <span>Check Availability &amp; Book</span>
                      ) : (
                        <>
                          <svg className="w-4 h-4 flex-shrink-0" fill="none"
                            stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7 11V7a5 5 0 0 1 10 0v4" />
                          </svg>
                          Sign in to Book
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Hotels;