// client/src/pages/Vlogs.jsx
// YouTube-style dynamic video vlogs & travel guide hub for Andaman & Nicobar Islands.
// Real YouTube Data API v3 integration with genuine creator avatars and strict Andaman tourism filtering.

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaPlay, FaSearch, FaTimes, FaCheckCircle, FaHeart, FaShareAlt,
  FaYoutube, FaEye, FaCompass, FaLock
} from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

// ── Built-in verified Andaman travel vlogs catalog ──
const FALLBACK_VLOGS = [
  {
    id: 1,
    youtube_id: "nfO_jn7bCFs",
    title: "Port Blair Complete City Guide: Cellular Jail, Chidiya Tapu & Ross Island",
    channel: "visa2explore",
    channel_avatar: "",
    subscribers: "1.7M subscribers",
    category: "Culture & Heritage",
    island: "Port Blair",
    duration: "28:15",
    views: "1.4M views",
    uploaded: "2 months ago",
    likes: 65000,
    tags: ["cellular jail", "port blair", "ross island", "chidiya tapu", "history", "guide"],
    description: "Harish Bali from visa2explore takes you through Port Blair's iconic historical landmarks: the Cellular Jail freedom struggle memorial, Ross Island ruins, and sunset at Chidiya Tapu."
  },
  {
    id: 2,
    youtube_id: "ZqkGQaKn5fc",
    title: "Havelock Island Tour Guide: Radhanagar Beach, Kalapathar & Scuba Diving",
    channel: "Yatra Vats",
    channel_avatar: "",
    subscribers: "450K subscribers",
    category: "Places & Beaches",
    island: "Havelock Island",
    duration: "15:20",
    views: "890K views",
    uploaded: "3 months ago",
    likes: 36000,
    tags: ["havelock", "radhanagar beach", "kalapathar", "scuba", "beach", "sunset"],
    description: "Full walkthrough of Havelock Island (Swaraj Dweep). Visiting world-famous Radhanagar Beach, witnessing sunset, scooter rental tips, and Kalapathar sunrise."
  },
  {
    id: 3,
    youtube_id: "HY1ECCYefWc",
    title: "I Love My India: Reaching Havelock Island, Best Cafes & Food | Curly Tales",
    channel: "Curly Tales",
    channel_avatar: "",
    subscribers: "3.2M subscribers",
    category: "Food & Cafes",
    island: "Havelock Island",
    duration: "11:50",
    views: "610K views",
    uploaded: "4 weeks ago",
    likes: 29000,
    tags: ["food", "cafes", "seafood", "fish curry", "havelock", "curly tales"],
    description: "Join Curly Tales exploring Havelock Island in Andaman! Trying local fresh coastal fish curries, coconut water, seafood delicacies, and beachfront bamboo cafes."
  },
  {
    id: 4,
    youtube_id: "i8nrp3UsraI",
    title: "A Day in Havelock Island: Water Sports, Elephant Beach & Island Life",
    channel: "visa2explore",
    channel_avatar: "",
    subscribers: "1.7M subscribers",
    category: "Places & Beaches",
    island: "Havelock Island",
    duration: "22:40",
    views: "920K views",
    uploaded: "3 months ago",
    likes: 44000,
    tags: ["elephant beach", "water sports", "snorkeling", "sea walk", "havelock"],
    description: "Experience the turquoise waters of Havelock Island. Speed boat ride to Elephant Beach, live coral reef snorkeling, underwater sea walk, and local island food."
  },
  {
    id: 5,
    youtube_id: "Xh0Y9ZfX_sY",
    title: "Deep Sea Scuba Diving & Seasons Guide: Andaman Islands Travel",
    channel: "Tanya Khanijow",
    channel_avatar: "",
    subscribers: "1.4M subscribers",
    category: "Seasons & Weather",
    island: "All Islands",
    duration: "16:40",
    views: "1.2M views",
    uploaded: "1 month ago",
    likes: 58000,
    tags: ["scuba diving", "seasons", "weather", "best time", "tanya khanijow", "corals"],
    description: "Tanya Khanijow shares her deep sea scuba diving certification journey in Andaman, optimal weather seasons (October to May), underwater currents, and marine life safety."
  },
  {
    id: 6,
    youtube_id: "KeXRXndXyWo",
    title: "Explore Andamans: Havelock, Oh Havelock | Budget & Scooter Guide",
    channel: "Soul and Fuel",
    channel_avatar: "",
    subscribers: "190K subscribers",
    category: "Travel Guides",
    island: "Havelock Island",
    duration: "14:10",
    views: "330K views",
    uploaded: "3 weeks ago",
    likes: 21000,
    tags: ["budget", "scooter rental", "bike", "hacks", "havelock", "backpacking"],
    description: "Honest travel tips for Havelock Island: renting scooters at the jetty, budgeting for beachside bamboo huts, avoiding tourist traps, and best swimming spots."
  },
  {
    id: 7,
    youtube_id: "JfLYV3NDTiQ",
    title: "Andaman : The perfect beach destination | Andaman Tourism |",
    channel: "Soul and Fuel",
    channel_avatar: "",
    subscribers: "190K subscribers",
    category: "Places & Beaches",
    island: "Neil Island",
    duration: "03:46",
    views: "5.1K views",
    uploaded: "3 years ago",
    likes: 95,
    tags: ["neil island", "andaman", "beach", "soul and fuel", "tour"],
    description: "Soul and Fuel explores the perfect beach destination in Andaman Islands. Pristine white sands, calm turquoise waters, and coastal island life."
  },
  {
    id: 8,
    youtube_id: "-D7GJkotgD4",
    title: "Andaman 7 Days Complete Tour Plan: Port Blair to Havelock Ferry Guide",
    channel: "Jinal Inamdar",
    channel_avatar: "",
    subscribers: "340K subscribers",
    category: "Tours & Packages",
    island: "All Islands",
    duration: "18:42",
    views: "510K views",
    uploaded: "1 month ago",
    likes: 32000,
    tags: ["itinerary", "tour plan", "makruzz", "ferry booking", "7 days", "guide"],
    description: "Comprehensive 7-day travel guide covering flights to Port Blair, booking Makruzz catamaran tickets, packing essentials, and planning an island hopping itinerary."
  }
];

const ChannelAvatar = ({ channel = 'Traveler', avatarUrl, size = 'w-9 h-9', textSize = 'text-xs' }) => {
  const [imgError, setImgError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(avatarUrl || '');
  const initial = (channel || 'T').charAt(0).toUpperCase();

  // Reset error & source whenever avatarUrl changes
  useEffect(() => {
    setImgError(false);
    setCurrentSrc(avatarUrl || '');
  }, [avatarUrl]);

  const handleImageError = () => {
    // If direct Google CDN load failed (hotlink/cross-site block), transparently retry via backend proxy
    if (avatarUrl && currentSrc === avatarUrl) {
      setCurrentSrc(`/api/avatar-proxy?url=${encodeURIComponent(avatarUrl)}`);
    } else {
      setImgError(true);
    }
  };

  // If a live YouTube channel avatar URL is available and hasn't failed, render it
  if (currentSrc && !imgError) {
    return (
      <img
        src={currentSrc}
        alt={channel}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={handleImageError}
        className={`${size} rounded-full object-cover flex-shrink-0 border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800`}
      />
    );
  }

  // Authentic YouTube-style channel initial badge
  return (
    <div
      className={`${size} rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 text-white font-bold flex items-center justify-center flex-shrink-0 ${textSize} shadow-sm select-none`}
      title={channel}
    >
      {initial}
    </div>
  );
};

const BASE_VLOG_SUGGESTIONS = [
  'Andaman Islands complete travel guide',
  'Radhanagar Beach Havelock sunset',
  'Cellular Jail Port Blair light and sound show',
  'Elephant Beach Havelock snorkeling & sea walk',
  'Port Blair to Havelock Makruzz ferry guide',
  'Neil Island Bharatpur & Laxmanpur Beach',
  'Baratang Island limestone caves & mud volcano',
  'Ross Island Port Blair colonial ruins',
  'Havelock Island scuba diving experience',
  'Andaman 5 days budget tour itinerary',
  'Andaman 7 days complete trip plan',
  'Best seafood & cafes in Havelock Island',
  'Havelock scooter & bike rental tips',
  'Best time to visit Andaman & Nicobar',
  'North Bay Island coral reef & glass bottom boat',
  'Chidiya Tapu sunset point Port Blair',
  'Kalapathar Beach Havelock sunrise',
  'Diglipur Ross and Smith Island',
  'Wandoor Beach & Jolly Buoy Island permit',
  'Andaman honeymoon resorts & beach stays',
  'Andaman family vacation travel vlog',
  'Andaman water sports prices & packages',
  'Port Blair local street food tour',
  'Neil Island cycling & scooty ride',
  'Andaman ferry booking tips Green Ocean Nautika',
  'Andaman solo backpacking budget guide',
  'Corbyn Cove Beach Port Blair',
  'Mount Harriet National Park trek',
  'Andaman monsoon vs winter season guide',
  'Andaman airport to jetty transfer guide',
];

const ISLAND_PAIRINGS = [
  { key: 'havelock', label: 'Havelock Island' },
  { key: 'swaraj', label: 'Swaraj Dweep (Havelock)' },
  { key: 'neil', label: 'Neil Island' },
  { key: 'shaheed', label: 'Shaheed Dweep (Neil)' },
  { key: 'port blair', label: 'Port Blair' },
  { key: 'baratang', label: 'Baratang Island' },
  { key: 'ross', label: 'Ross Island' },
  { key: 'diglipur', label: 'Diglipur' },
  { key: 'radhanagar', label: 'Radhanagar Beach' },
  { key: 'elephant', label: 'Elephant Beach' },
  { key: 'cellular', label: 'Cellular Jail' },
  { key: 'andaman', label: 'Andaman' },
];

const PAIRING_TEMPLATES = [
  'travel vlog',
  'best beaches & spots',
  'scuba diving & snorkeling',
  'ferry & transport guide',
  'food & budget tips',
];

// ── Browser Session Cache (Prevents Quota Burn & Accelerates Page Switches) ──
const CACHE_KEY_PREFIX = 'nicoman_vlogs_v3_';
const CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

const getCachedVlogs = (key) => {
  try {
    const raw = sessionStorage.getItem(`${CACHE_KEY_PREFIX}${key}`);
    if (!raw) return null;
    const { data, timestamp } = JSON.parse(raw);
    if (Date.now() - timestamp < CACHE_TTL_MS && Array.isArray(data) && data.length > 0) {
      return data;
    }
  } catch { }
  return null;
};

const setCachedVlogs = (key, data) => {
  try {
    if (Array.isArray(data) && data.length > 0) {
      sessionStorage.setItem(`${CACHE_KEY_PREFIX}${key}`, JSON.stringify({ data, timestamp: Date.now() }));
    }
  } catch { }
};

const Vlogs = () => {
  const { user } = useAuth();
  const [vlogs, setVlogs] = useState(() => (user ? getCachedVlogs('default') || [] : []));
  const [loading, setLoading] = useState(false);
  const [isSearchingLive, setIsSearchingLive] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);
  const searchBoxRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'liked'
  const [activeVlog, setActiveVlog] = useState(null);
  const [likedVlogsMap, setLikedVlogsMap] = useState({});
  const [showDescription, setShowDescription] = useState(false);

  // Cross-device cloud sync: Hydrate from Supabase user_metadata when user logs in
  useEffect(() => {
    if (!user) {
      setLikedVlogsMap({});
      return;
    }

    // 1. Get from Supabase user_metadata (cloud sync across devices)
    const cloudLiked = user.user_metadata?.liked_vlogs || {};

    // 2. Fallback / merge with local device cache
    let localLiked = {};
    try {
      const raw = localStorage.getItem(`nicoman_liked_vlogs_${user.id}`);
      if (raw) localLiked = JSON.parse(raw);
    } catch { }

    const merged = { ...localLiked, ...cloudLiked };
    setLikedVlogsMap(merged);

    // Keep local cache up to date
    try {
      localStorage.setItem(`nicoman_liked_vlogs_${user.id}`, JSON.stringify(merged));
    } catch { }
  }, [user]);

  // Central fetcher for search query or default live feed
  const fetchVlogs = async (q = '') => {
    const trimmed = (q || '').trim();
    const cacheKey = trimmed ? `q_${trimmed.toLowerCase()}` : 'default';
    const cached = getCachedVlogs(cacheKey);
    if (cached) {
      setVlogs(cached);
      setLoading(false);
      setIsSearchingLive(false);
      return;
    }

    setLoading(true);
    try {
      const url = trimmed
        ? `/api/vlogs?q=${encodeURIComponent(trimmed)}&_t=${Date.now()}`
        : '/api/vlogs';
      const { data } = await axios.get(url);
      if (Array.isArray(data)) {
        setVlogs(data);
        if (data.length > 0) {
          setCachedVlogs(cacheKey, data);
        }
      } else {
        setVlogs([]);
      }
    } catch (err) {
      console.warn('[Vlogs] Fetch error:', err.message);
      if (!trimmed) {
        setVlogs(FALLBACK_VLOGS);
      } else {
        setVlogs([]);
      }
    } finally {
      setLoading(false);
      setIsSearchingLive(false);
    }
  };

  // Initial mount & auth check: load live Andaman vlogs ONLY when logged in to save API quota
  useEffect(() => {
    if (!user) return; // Prevent unnecessary API calls when locked / logged out
    try {
      Object.keys(sessionStorage).forEach((k) => {
        if (k.startsWith('nicoman_vlogs_') && !k.startsWith(CACHE_KEY_PREFIX)) {
          sessionStorage.removeItem(k);
        }
      });
    } catch { }

    fetchVlogs('');
  }, [user]);

  // Explicit Search submission (Search button click or Enter key ONLY — no auto-search on typing)
  const executeSearch = async (queryText) => {
    const trimmed = (queryText || '').trim();
    if (!trimmed) return;
    setShowSuggestions(false);
    setActiveSuggestionIdx(-1);
    setActiveFilter('all');
    setAppliedQuery(trimmed);
    setIsSearchingLive(true);
    try {
      await fetchVlogs(trimmed);
    } finally {
      setIsSearchingLive(false);
    }
  };

  const handleSearchSubmit = async (e) => {
    if (e) e.preventDefault();
    if (activeSuggestionIdx >= 0 && suggestions[activeSuggestionIdx]) {
      const picked = suggestions[activeSuggestionIdx];
      setSearchInput(picked);
      await executeSearch(picked);
      return;
    }
    await executeSearch(searchInput);
  };

  // Clear search input and restore default live feed
  const handleClearSearch = () => {
    setSearchInput('');
    setAppliedQuery('');
    setShowSuggestions(false);
    setActiveSuggestionIdx(-1);
    setIsSearchingLive(false);
    fetchVlogs('');
  };

  // Close suggestions dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowSuggestions(false);
        setActiveSuggestionIdx(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Build up to 5 YouTube-style Andaman search suggestions locally (0 API quota, 0 maintenance)
  const suggestions = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    if (!q) return [];

    const pool = new Set(BASE_VLOG_SUGGESTIONS);
    [...vlogs, ...FALLBACK_VLOGS].forEach((v) => {
      if (v.title) pool.add(v.title.split('|')[0].trim());
      if (v.island && v.island !== 'All Islands') pool.add(`${v.island} travel guide`);
      if (v.channel) pool.add(`${v.channel} Andaman`);
      if (Array.isArray(v.tags)) v.tags.forEach((t) => pool.add(`${t} Andaman`));
    });

    ISLAND_PAIRINGS.forEach(({ key, label }) => {
      if (key.includes(q) || q.includes(key)) {
        PAIRING_TEMPLATES.forEach((tpl) => pool.add(`${label} ${tpl}`));
      }
    });

    const tokens = q.split(/\s+/).filter(Boolean);
    const scored = [];
    for (const item of pool) {
      const lower = item.toLowerCase();
      if (lower === q) continue;
      const matchesAll = tokens.every((tk) => lower.includes(tk));
      if (!matchesAll) continue;

      let score = 3;
      if (lower.startsWith(q)) score = 0;
      else if (lower.split(/\s+/).some((w) => w.startsWith(q))) score = 1;
      else if (lower.includes(q)) score = 2;

      scored.push({ text: item, score, len: item.length });
    }

    scored.sort((a, b) => a.score - b.score || a.len - b.len);
    const unique = [];
    const seen = new Set();
    for (const s of scored) {
      const k = s.text.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        unique.push(s.text);
        if (unique.length >= 5) break;
      }
    }
    return unique;
  }, [searchInput, vlogs]);

  // Saved liked vlogs list
  const likedList = useMemo(() => Object.values(likedVlogsMap), [likedVlogsMap]);

  // Dynamic feed filtered by active tab ('all' or 'liked')
  const displayedVlogs = useMemo(() => {
    if (activeFilter === 'liked') {
      return likedList;
    }
    return vlogs;
  }, [activeFilter, likedList, vlogs]);

  // Recommended "Up Next" queue (excluding the currently playing vlog)
  const upNextList = useMemo(() => {
    if (!activeVlog) return [];
    return (activeFilter === 'liked' ? likedList : vlogs).filter((v) => v.id !== activeVlog.id);
  }, [activeFilter, likedList, vlogs, activeVlog]);

  // Handle Like Button — optimistic instant local update + Supabase cloud sync across devices
  const toggleLike = async (vlog) => {
    if (!vlog?.id || !user) return;
    const isCurrentlyLiked = Boolean(likedVlogsMap[vlog.id]);
    const next = { ...likedVlogsMap };

    if (isCurrentlyLiked) {
      delete next[vlog.id];
      toast.success('Removed from liked vlogs', { id: 'vlog-like-toast' });
    } else {
      next[vlog.id] = vlog;
      toast.success('Added to your liked vlogs', { id: 'vlog-like-toast' });
    }

    setLikedVlogsMap(next);

    // 1. Instant local persistence for this device
    try {
      localStorage.setItem(`nicoman_liked_vlogs_${user.id}`, JSON.stringify(next));
    } catch { }

    // 2. Cross-Device Cloud Sync: Save directly into Supabase auth account
    try {
      await supabase.auth.updateUser({
        data: { liked_vlogs: next }
      });
    } catch (err) {
      console.warn('[Vlogs] Supabase cross-device sync notice:', err.message);
    }
  };

  // Handle Share Button
  const handleShare = (vlog) => {
    const url = `https://www.youtube.com/watch?v=${vlog.youtube_id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      toast.success('YouTube video link copied to clipboard!');
    } else {
      window.open(url, '_blank');
    }
  };

  // Keyboard shortcut: close modal on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setActiveVlog(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-16 px-4">
      <div className="max-w-7xl mx-auto">

        {/* ── Page Header (Matching exact Ferries / Hotels / Places format) ── */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-3.5 sm:gap-5 mb-4 flex-wrap">
            <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 md:w-[5.25rem] md:h-[5.25rem] rounded-2xl md:rounded-3xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white shadow-lg shadow-teal-500/30 shrink-0">
              <FaPlay className="text-2xl sm:text-3xl md:text-4xl ml-1 text-white" />
            </div>
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-gray-900 dark:text-white">
              Stories from <span className="gradient-text whitespace-nowrap">the Isles</span>
            </h1>
          </div>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            From reef dives to culture vibes, experience Andaman &amp; Nicobar life straight from real traveler stories.
          </p>
        </motion.div>

        {!user ? (
          /* ── Auth Gate: Lock search bar & feed to save API quota and require login ── */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-xl mx-auto card p-8 sm:p-12 text-center rounded-3xl shadow-2xl border border-gray-200/80 dark:border-gray-800"
          >
            <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center text-white mb-6 shadow-xl shadow-teal-500/30">
              <FaLock className="text-3xl" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white mb-3">
              Sign In to Unlock Island Vlogs
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto text-sm sm:text-base leading-relaxed">
              Sign in or create a free account to search travel vlogs, watch authentic creator guides, and build your saved favorites playlist.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/auth"
                state={{ from: '/vlogs' }}
                className="btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 text-sm font-bold shadow-lg shadow-teal-500/30 hover:scale-105 transition-all"
              >
                <FaLock className="text-xs" />
                <span>Sign In / Create Account</span>
              </Link>
            </div>
          </motion.div>
        ) : (
          <>
            {/* ── YouTube-Style Live Search Bar with Auto-Suggestions & Search Button ── */}
            <div className="max-w-3xl mx-auto mb-6 relative z-30" ref={searchBoxRef}>
              <form
                onSubmit={handleSearchSubmit}
                className="relative bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/60 dark:border-gray-700/60 p-1.5 flex items-center gap-2"
              >
                <div className="pl-3.5 text-teal-500 pointer-events-none">
                  <FaSearch className="text-sm" />
                </div>
                <input
                  type="text"
                  value={searchInput}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    setShowSuggestions(true);
                    setActiveSuggestionIdx(-1);
                  }}
                  onKeyDown={(e) => {
                    if (!showSuggestions || suggestions.length === 0) return;
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setActiveSuggestionIdx((prev) => (prev + 1) % suggestions.length);
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setActiveSuggestionIdx((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
                    } else if (e.key === 'Escape') {
                      setShowSuggestions(false);
                      setActiveSuggestionIdx(-1);
                    }
                  }}
                  placeholder="Search Andaman vlogs by topic, creator, beach, food, or scuba..."
                  className="w-full py-2 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm font-medium focus:outline-none"
                  aria-autocomplete="list"
                  aria-expanded={showSuggestions && suggestions.length > 0}
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                    title="Clear search"
                  >
                    <FaTimes className="text-xs" />
                  </button>
                )}
                <button
                  type="submit"
                  disabled={!searchInput.trim() || isSearchingLive}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-teal-500/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                >
                  {isSearchingLive ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <FaSearch className="text-xs" />
                  )}
                  <span>Search</span>
                </button>
              </form>

              <AnimatePresence>
                {showSuggestions && suggestions.length > 0 && (
                  <motion.ul
                    initial={{ opacity: 0, y: -6, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.99 }}
                    transition={{ duration: 0.15 }}
                    role="listbox"
                    className="absolute left-0 right-0 top-full mt-2 bg-white/95 dark:bg-gray-800/95 rounded-2xl shadow-2xl border border-gray-200/80 dark:border-gray-700/80 p-1.5 z-50 backdrop-blur-2xl overflow-hidden"
                  >
                    {suggestions.map((item, idx) => {
                      const isActive = idx === activeSuggestionIdx;
                      return (
                        <li key={item} role="option" aria-selected={isActive}>
                          <button
                            type="button"
                            onMouseEnter={() => setActiveSuggestionIdx(idx)}
                            onClick={() => {
                              setSearchInput(item);
                              executeSearch(item);
                            }}
                            className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                              isActive
                                ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-500/20'
                                : 'text-gray-700 dark:text-gray-200 hover:bg-teal-50 dark:hover:bg-gray-700/60 hover:text-teal-600 dark:hover:text-teal-400'
                            }`}
                          >
                            <span className="flex items-center gap-3 min-w-0">
                              <FaSearch
                                className={`text-xs flex-shrink-0 ${
                                  isActive ? 'text-white' : 'text-teal-500 dark:text-teal-400'
                                }`}
                              />
                              <span className="truncate">{item}</span>
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase tracking-wider flex-shrink-0 ${
                                isActive ? 'text-white/90' : 'text-gray-400 dark:text-gray-500'
                              }`}
                            >
                              Search
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            {/* ── Filter Tabs: All Vlogs & Liked Vlogs ── */}
            <div className="flex items-center gap-3 mb-8">
              <button
                type="button"
                onClick={() => setActiveFilter('all')}
                className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer flex items-center gap-2 ${activeFilter === 'all'
                  ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-500/25 scale-105'
                  : 'bg-white/80 dark:bg-gray-800/80 hover:bg-teal-50 dark:hover:bg-gray-700/80 text-gray-700 dark:text-gray-300 border border-gray-200/50 dark:border-gray-700/50'
                  }`}
              >
                <span>All Vlogs</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFilter('liked')}
                className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer flex items-center gap-2 ${activeFilter === 'liked'
                  ? 'bg-gradient-to-r from-rose-500 to-red-500 text-white shadow-md shadow-red-500/25 scale-105'
                  : 'bg-white/80 dark:bg-gray-800/80 hover:bg-red-50 dark:hover:bg-gray-700/80 text-gray-700 dark:text-gray-300 border border-gray-200/50 dark:border-gray-700/50'
                  }`}
              >
                <FaHeart className={activeFilter === 'liked' ? 'text-white' : 'text-red-500'} />
                <span>Liked Vlogs</span>
                {likedList.length > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${activeFilter === 'liked' ? 'bg-white text-red-600' : 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400'
                    }`}>
                    {likedList.length}
                  </span>
                )}
              </button>
            </div>

            {/* ── Video Feed Grid (Exact YouTube 16:9 Card Structure) ── */}
            {loading && activeFilter === 'all' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="card p-3 animate-pulse rounded-2xl">
                    <div className="aspect-video bg-gray-200 dark:bg-gray-700 rounded-xl mb-3" />
                    <div className="flex gap-3">
                      <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6" />
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : displayedVlogs.length === 0 ? (
              activeFilter === 'liked' ? (
                <div className="text-center py-16 card p-8 max-w-xl mx-auto rounded-3xl shadow-xl border border-gray-200/60 dark:border-gray-800">
                  <FaHeart className="mx-auto text-5xl mb-4 text-red-500 animate-pulse" />
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    No Liked Vlogs Yet
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto leading-relaxed">
                    Click the heart icon on any travel vlog to save your favorite Andaman videos here for quick viewing anytime.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveFilter('all')}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-sm font-semibold shadow-md shadow-teal-500/25 hover:scale-105 transition-all cursor-pointer"
                  >
                    Browse All Vlogs
                  </button>
                </div>
              ) : (
                <div className="text-center py-16 card p-8 max-w-xl mx-auto rounded-3xl shadow-xl border border-gray-200/60 dark:border-gray-800">
                  <FaYoutube className="mx-auto text-5xl mb-4 text-red-600" />
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    {appliedQuery
                      ? `No Andaman travel vlogs found for "${appliedQuery}"`
                      : 'No Andaman travel vlogs found'}
                  </h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto leading-relaxed">
                    Nicoman Vlogs is strictly restricted to Andaman &amp; Nicobar Islands tourism, beaches, ferries, resorts, and island adventures. Mainland or non-Andaman queries are blocked.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchInput('');
                        setAppliedQuery('');
                        fetchVlogs('');
                      }}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-sm font-semibold shadow-md shadow-teal-500/25 hover:scale-105 transition-all cursor-pointer"
                    >
                      Reset to All Andaman Vlogs
                    </button>
                  </div>
                </div>
              )
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {displayedVlogs.map((vlog, index) => {
                  const isLiked = Boolean(likedVlogsMap[vlog.id]);
                  const videoThumb = vlog.thumbnail || `https://i.ytimg.com/vi/${vlog.youtube_id}/hqdefault.jpg`;

                  return (
                    <motion.div
                      key={vlog.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(index * 0.05, 0.4) }}
                      onClick={() => {
                        setActiveVlog(vlog);
                        setShowDescription(false);
                      }}
                      className="group cursor-pointer flex flex-col transition-transform duration-200"
                    >
                      {/* Clean 16:9 Thumbnail Container (Authentic YouTube thumbnail) */}
                      <div className="relative aspect-video rounded-2xl overflow-hidden mb-3 bg-gray-900 shadow-sm group-hover:shadow-xl transition-all duration-300">
                        <img
                          src={videoThumb}
                          alt={vlog.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />

                        {/* Subtle Dark gradient overlay on hover */}
                        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full bg-red-600/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-200 shadow-xl">
                            <FaPlay className="text-sm ml-0.5" />
                          </div>
                        </div>

                        {/* Duration badge ONLY (Bottom Right — Exact YouTube) */}
                        <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/85 text-white text-[11px] font-bold tracking-tight backdrop-blur-sm">
                          {vlog.duration}
                        </span>
                      </div>

                      {/* Video Meta Info (Genuine Avatar on Left, Title + Details on Right) */}
                      <div className="flex gap-3 items-start px-0.5">
                        <ChannelAvatar channel={vlog.channel} avatarUrl={vlog.channel_avatar} size="w-9 h-9" />

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-1">
                            <h3 className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-2 leading-snug group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                              {vlog.title}
                            </h3>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleLike(vlog);
                              }}
                              className={`p-1 rounded-full transition-colors flex-shrink-0 ${isLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
                                }`}
                              title={isLiked ? 'Liked' : 'Like'}
                            >
                              <FaHeart className="text-xs" />
                            </button>
                          </div>

                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1 truncate">
                            <span>{vlog.channel}</span>
                            <FaCheckCircle className="text-[10px] text-gray-400 flex-shrink-0" title="Verified Creator" />
                          </p>

                          <div className="flex items-center gap-2 text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">
                            <span className="flex items-center gap-0.5">
                              <FaEye className="text-[10px]" /> {vlog.views}
                            </span>
                            <span>•</span>
                            <span>{vlog.uploaded}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </>
        )}

      </div>

      {/* ══════════════════════════════════════════════════════════════════════════
          🎬 THEATER WATCH EXPERIENCE (YouTube-Style In-Website Modal)
         ══════════════════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {activeVlog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[800] bg-black/90 backdrop-blur-2xl flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto"
            onClick={() => setActiveVlog(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              className="relative w-full max-w-6xl bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-200/50 dark:border-gray-800 overflow-hidden my-auto max-h-[92vh] flex flex-col touch-manipulation"
            >
              {/* Close Button (Top Right) */}
              <button
                type="button"
                onClick={() => setActiveVlog(null)}
                className="absolute top-4 right-4 z-50 w-9 h-9 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center backdrop-blur-md transition-all cursor-pointer shadow-lg"
                title="Close watch theater (Esc)"
              >
                <FaTimes className="text-sm" />
              </button>

              <div className="overflow-y-auto flex-1 p-4 sm:p-6 lg:p-7">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                  {/* ── Left Column: Primary Video Player & Interaction Bar (~68%) ── */}
                  <div className="lg:col-span-8 space-y-4">
                    {/* Embedded 16:9 YouTube Player with PlaysInline & Mobile Touch Controls */}
                    <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-2xl border border-gray-800 touch-manipulation">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${activeVlog.youtube_id}?autoplay=1&playsinline=1&controls=1&rel=0&enablejsapi=1&fs=1`}
                        title={activeVlog.title}
                        playsInline
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        className="w-full h-full border-0 pointer-events-auto touch-manipulation"
                      />
                    </div>

                    {/* Video Title */}
                    <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white leading-snug">
                      {activeVlog.title}
                    </h2>

                    {/* Creator Bar & Interactive Action Buttons */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-1 pb-4 border-b border-gray-100 dark:border-gray-800">
                      {/* Creator Channel (Genuine YouTube Avatar) */}
                      <div className="flex items-center gap-3">
                        <ChannelAvatar channel={activeVlog.channel} avatarUrl={activeVlog.channel_avatar} size="w-11 h-11" textSize="text-base" />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-gray-900 dark:text-white text-sm sm:text-base">
                              {activeVlog.channel}
                            </span>
                            <FaCheckCircle className="text-xs text-teal-500" title="Verified Creator" />
                          </div>
                          <span className="text-xs text-gray-400">
                            {activeVlog.subscribers || 'Verified Creator'}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons (Like, Share & Direct Comments to YouTube) */}
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Like Button */}
                        <button
                          type="button"
                          onClick={() => toggleLike(activeVlog)}
                          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${likedVlogsMap[activeVlog.id]
                            ? 'bg-red-50 dark:bg-red-950/40 text-red-600 border border-red-200 dark:border-red-800'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                            }`}
                        >
                          <FaHeart className={likedVlogsMap[activeVlog.id] ? 'text-red-500' : 'text-gray-400'} />
                          <span>
                            {activeVlog.likes > 0
                              ? (likedVlogsMap[activeVlog.id] ? activeVlog.likes + 1 : activeVlog.likes).toLocaleString()
                              : (likedVlogsMap[activeVlog.id] ? 'Liked' : 'Like')}
                          </span>
                        </button>

                        {/* Share Button */}
                        <button
                          type="button"
                          onClick={() => handleShare(activeVlog)}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs sm:text-sm font-semibold transition-all cursor-pointer"
                          title="Share video link"
                        >
                          <FaShareAlt className="text-xs" />
                          <span>Share</span>
                        </button>

                        {/* Direct Comments on YouTube */}
                        <a
                          href={`https://www.youtube.com/watch?v=${activeVlog.youtube_id}#comments`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-red-600/30 hover:scale-[1.02] active:scale-95 transition-all"
                          title="Open YouTube to view and post comments"
                        >
                          <FaYoutube className="text-base" />
                          <span>Read &amp; Join Comments</span>
                          <span className="text-[10px] opacity-80">↗</span>
                        </a>
                      </div>
                    </div>

                    {/* Expandable Description */}
                    <div className="bg-gray-50 dark:bg-gray-800/60 rounded-2xl p-4 border border-gray-100 dark:border-gray-800 text-xs sm:text-sm">
                      <div className="flex items-center justify-between font-bold text-gray-700 dark:text-gray-300 mb-2">
                        <div className="flex items-center gap-3">
                          <span>{activeVlog.views}</span>
                          <span>•</span>
                          <span>{activeVlog.uploaded}</span>
                          <span>•</span>
                          <span className="text-teal-600 dark:text-teal-400 font-bold">{activeVlog.island}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowDescription(!showDescription)}
                          className="text-teal-600 dark:text-teal-400 hover:underline font-semibold cursor-pointer"
                        >
                          {showDescription ? 'Show less' : 'More info'}
                        </button>
                      </div>

                      <p className={`text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line ${!showDescription && 'line-clamp-2'}`}>
                        {activeVlog.description}
                      </p>
                    </div>

                    {/* Notice */}
                    <div className="flex items-center justify-between text-[11px] text-gray-400 dark:text-gray-500 px-1">
                      <span>Video hosted via official YouTube streaming</span>
                      <a
                        href={`https://www.youtube.com/watch?v=${activeVlog.youtube_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline flex items-center gap-1"
                      >
                        Playback issue? Open directly on YouTube ↗
                      </a>
                    </div>
                  </div>

                  {/* ── Right Column: YouTube-Style "Up Next / Related Vlogs" (~32%) ── */}
                  <div className="lg:col-span-4 space-y-3">
                    <h3 className="font-bold text-gray-900 dark:text-white text-sm flex items-center gap-2 pb-1">
                      <FaCompass className="text-teal-500 text-xs" />
                      <span>Up Next • Island Stories</span>
                    </h3>

                    <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
                      {upNextList.map((rec) => {
                        const recThumb = `https://i.ytimg.com/vi/${rec.youtube_id}/hqdefault.jpg`;
                        return (
                          <div
                            key={rec.id}
                            onClick={() => {
                              setActiveVlog(rec);
                              setShowDescription(false);
                            }}
                            className="flex gap-2.5 p-2 rounded-2xl bg-gray-50/80 dark:bg-gray-800/40 hover:bg-teal-50/60 dark:hover:bg-gray-800 border border-transparent hover:border-teal-500/30 transition-all cursor-pointer group"
                          >
                            {/* Horizontal Thumbnail */}
                            <div className="relative w-32 aspect-video rounded-xl overflow-hidden bg-gray-900 flex-shrink-0">
                              <img
                                src={recThumb}
                                alt={rec.title}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              <span className="absolute bottom-1 right-1 px-1.5 py-0.2 rounded bg-black/80 text-white text-[10px] font-bold">
                                {rec.duration}
                              </span>
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                              <h4 className="font-bold text-xs text-gray-900 dark:text-white line-clamp-2 leading-snug group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                                {rec.title}
                              </h4>
                              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                                {rec.channel}
                              </p>
                              <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                                <span>{rec.views}</span>
                                <span>•</span>
                                <span>{rec.uploaded}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Vlogs;
