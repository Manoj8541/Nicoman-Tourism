import React, { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, animate, AnimatePresence } from 'framer-motion';
import {
  FaHotel, FaShip, FaMapMarkedAlt, FaStar, FaChevronRight,
  FaPlay, FaMapMarkerAlt, FaArrowRight, FaQuoteLeft, FaQuoteRight,
  FaMotorcycle, FaHeadset, FaUmbrellaBeach
} from 'react-icons/fa';
import { GiIsland, GiWaves } from 'react-icons/gi';

const Counter = ({ value }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  const [displayValue, setDisplayValue] = useState("0");

  useEffect(() => {
    if (!isInView) return;

    const match = value.match(/^([\d.]+)(.*)$/);
    if (!match) {
      setDisplayValue(value);
      return;
    }

    const targetNum = parseFloat(match[1]);
    const suffix = match[2] || '';
    const isFloat = match[1].includes('.');
    const decimals = isFloat ? (match[1].split('.')[1] || '').length : 0;

    const controls = animate(0, targetNum, {
      duration: 2,
      ease: "easeOut",
      onUpdate: (latest) => {
        setDisplayValue(latest.toFixed(decimals) + suffix);
      }
    });

    return () => controls.stop();
  }, [isInView, value]);

  return <span ref={ref}>{displayValue}</span>;
};

const Home = () => {
  const videoRef = useRef(null);
  const sectionARef = useRef(null);
  const reviewsScrollRef = useRef(null);
  const isSectionAInView = useInView(sectionARef, { amount: 0.25 });
  const [activeOrbitIdx, setActiveOrbitIdx] = useState(0);
  const [orbitAutoPlay, setOrbitAutoPlay] = useState(true);
  const [placeOrder, setPlaceOrder] = useState([0, 1, 2]);
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);

  const bringPlaceToFront = (placeIndex) => {
    setPlaceOrder((prev) => {
      const pos = prev.indexOf(placeIndex);
      if (pos <= 0) return prev;
      return [...prev.slice(pos), ...prev.slice(0, pos)];
    });
  };

  const cyclePlaceForward = () => {
    setPlaceOrder((prev) => [...prev.slice(1), prev[0]]);
  };

  const cyclePlaceBackward = () => {
    setPlaceOrder((prev) => [prev[prev.length - 1], ...prev.slice(0, -1)]);
  };

  const orbitFeatures = [
    {
      id: 'places',
      label: 'Places',
      angle: -90,
      icon: FaMapMarkedAlt,
      path: '/tourist-places',
      bgImage: '/place-viz.webp',
      gradient: 'from-blue-500 to-cyan-400',
      headline: 'Every Island Story Awaits',
      copy: 'From serene coral shores to coastal heritage sites across Andaman & Nicobar, explore top destinations with verified timings and visitor highlights.',
    },
    {
      id: 'hotels',
      label: 'Hotels',
      angle: -30,
      icon: FaHotel,
      path: '/hotels',
      bgImage: '/hotel-viz.webp',
      gradient: 'from-violet-500 to-pink-500',
      headline: 'Island Stays for Every Traveler',
      copy: 'From tranquil oceanfront cottages to comfortable town hotels across the archipelago, browse curated stays and lock your dates in seconds.',
    },
    {
      id: 'ferries',
      label: 'Ferries',
      angle: 30,
      icon: FaShip,
      path: '/ferries',
      bgImage: '/ferry-viz.webp',
      gradient: 'from-emerald-500 to-teal-400',
      headline: 'Sail Effortlessly Across the Isles',
      copy: 'Check verified ferry schedules, compare deck classes island-wide and enjoy ocean crossings in just a few clicks.',
    },
    {
      id: 'rentals',
      label: 'Rentals',
      angle: 90,
      icon: FaMotorcycle,
      path: '/rentals',
      bgImage: '/rental-viz.webp',
      gradient: 'from-amber-500 to-orange-500',
      headline: 'Drive the Islands Pacefully',
      copy: 'Explore scenic coastal highways across Andaman & Nicobar with instant scooter, bike and car rentals ready at convenient island hubs.',
    },
    {
      id: 'vlogs',
      label: 'Vlogs',
      angle: 150,
      icon: FaPlay,
      path: '/vlogs',
      bgImage: '/vlog-viz.webp',
      gradient: 'from-rose-500 to-red-500',
      headline: 'Visual Journeys Across Islands',
      copy: 'Explore authentic island reels, local food spots and scenic trails filmed across the archipelago, save favorites to plan your route.',
    },
    {
      id: 'contact',
      label: 'Contact Us',
      angle: 210,
      icon: FaHeadset,
      path: '/contact',
      bgImage: '/contact-viz.webp',
      gradient: 'from-cyan-500 to-blue-600',
      headline: 'Dedicated Support for Your Trip',
      copy: 'Need help planning multi-island schedules, stays or group bookings across Andaman & Nicobar? Get in touch with our team for support.',
    },
  ];

  // Auto-advance highlights every 4s once visible, stopping permanently upon user touch/click/swipe
  useEffect(() => {
    if (!orbitAutoPlay || !isSectionAInView) return undefined;
    const timer = setInterval(() => {
      setActiveOrbitIdx((prev) => (prev + 1) % orbitFeatures.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [orbitAutoPlay, isSectionAInView, orbitFeatures.length]);

  const handleOrbitSelect = (index) => {
    if (orbitAutoPlay) setOrbitAutoPlay(false);
    setActiveOrbitIdx(index);
  };

  // Ensure video plays on load
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(error => {
        console.log('Video autoplay failed:', error);
      });
    }
  }, []);

  const stats = [
    {
      number: '800+',
      label: 'Islands',
      icon: GiIsland,
      iconColor: 'text-emerald-500 dark:text-emerald-400',
      hoverBg: 'hover:bg-emerald-50/70 dark:hover:bg-emerald-950/25',
      barColor: 'bg-emerald-500/75 group-hover:bg-emerald-500',
    },
    {
      number: '50+',
      label: 'Beaches',
      icon: GiWaves,
      iconColor: 'text-blue-500 dark:text-blue-400',
      hoverBg: 'hover:bg-blue-50/70 dark:hover:bg-blue-950/25',
      barColor: 'bg-blue-500/75 group-hover:bg-blue-500',
    },
    {
      number: '80+',
      label: 'Resorts',
      icon: FaUmbrellaBeach,
      iconColor: 'text-orange-500 dark:text-orange-400',
      hoverBg: 'hover:bg-orange-50/70 dark:hover:bg-orange-950/25',
      barColor: 'bg-orange-500/75 group-hover:bg-orange-500',
    },
    {
      number: '4.3',
      label: 'Rating',
      icon: FaStar,
      iconColor: 'text-amber-500 dark:text-yellow-400',
      hoverBg: 'hover:bg-amber-50/70 dark:hover:bg-amber-950/25',
      barColor: 'bg-amber-500/75 group-hover:bg-yellow-500',
    },
  ];

  const places = [
    {
      name: 'Radhanagar Beach',
      location: 'Havelock Island',
      category: 'Beach',
      bestTime: 'Oct – May',
      highlight: 'Famed white-sand crescent framed by coastal forest and calm sunset waters.',
      image: '/radhanagar_beach.jpg',
      rating: 4.3,
    },
    {
      name: 'Cellular Jail',
      location: 'Port Blair',
      category: 'Heritage',
      bestTime: 'Year Round',
      highlight: 'Historic colonial memorial known for evening light-and-sound stories.',
      image: '/cellular.jpg',
      rating: 4.1,
    },
    {
      name: 'Elephant Beach',
      location: 'Havelock Island',
      category: 'Coral Reef',
      bestTime: 'Oct – May',
      highlight: 'Clear shallow reef bay popular for snorkeling, sea walks, and jetty boats.',
      image: '/elephant-beach.jpg',
      rating: 4.4,
    },
  ];

  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'Travel Blogger',
      image: '/user/user1.jpeg',
      rating: 5,
      text: 'Our Havelock beaches and island hopping trip was magical! This website helped us line up ferries, coastal stays, and sunset spots smoothly. Thank you, Nicoman Tourism, for an unforgettable holiday!',
    },
    {
      name: 'Rahul Verma',
      role: 'Photographer',
      image: '/user/user2.jpeg',
      rating: 4,
      text: 'Port Blair to Swaraj Dweep felt effortless to navigate and photograph. Checking ferry schedules, bike rentals, and stays in one portal saved us hours. Thank you, Nicoman Tourism!',
    },
    {
      name: 'Anjali Patel',
      role: 'Adventure Seeker',
      image: '/user/user3.jpeg',
      rating: 5,
      text: 'Scuba mornings, calm lagoons, and stress-free resort stays made our island trip pure joy. Planning everything cleanly on this site took away all guesswork. Thanks, Nicoman Tourism!',
    },
  ];

  return (
    <div className="overflow-hidden">
      {/* Hero Section with Video Background */}
      <section className="relative h-screen flex flex-col">
        {/* Video Background */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          {/* Video Element */}
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/island.jpg"
            className="absolute w-full h-full object-cover scale-105 brightness-110 contrast-105"
          >
            {/* Local video sources from public folder */}
            <source
              src="/island drone view.mp4"
              type="video/mp4"
            />
            {/* Fallback for browsers that don't support video */}
            Your browser does not support the video tag.
          </video>

          {/* Lightened Overlay for text contrast without dimming the video */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/50" />

          {/* Subtle Color Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-teal-900/15 to-cyan-900/15 mix-blend-overlay" />
        </div>

        {/* Main Content — Original Gradient Paradise + Frosted Glass Explore Button */}
        <div className="relative z-10 flex-1 flex items-center justify-center px-4">
          <div className="text-center max-w-6xl mx-auto">
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-5xl md:text-7xl lg:text-8xl font-black text-white mb-6 leading-tight"
            >
              Discover{' '}
              <span className="relative">
                <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  Paradise
                </span>
                <motion.span
                  className="absolute -bottom-2 left-0 w-full h-2 bg-gradient-to-r from-teal-400 to-cyan-400 rounded-full"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 1, duration: 0.8 }}
                />
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-xl md:text-2xl text-white/80 mb-10 max-w-3xl mx-auto leading-relaxed"
            >
              Experience the magic of Andaman &amp; Nicobar Islands... where turquoise waters meet pristine beaches and adventure awaits at every corner
            </motion.p>
          </div>
        </div>

      </section>

      {/* Stats Band — Brought Down Slightly (~25% Overlap on Hero Bottom) */}
      <section className="relative -mt-5 md:-mt-6 z-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-[24px] bg-white/95 dark:bg-[#0B111D]/95 backdrop-blur-xl text-gray-900 dark:text-white border border-gray-200/80 dark:border-white/10 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.55)]"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-gray-200/80 dark:divide-white/10">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className={`group relative px-5 py-4 md:px-7 md:py-5 transition-colors duration-300 ${stat.hoverBg} ${index % 2 === 1 ? 'border-l border-gray-200/80 dark:border-white/10 md:border-l-0' : ''
                    }`}
                >
                  {/* Inline Icon + Number */}
                  <div className="flex items-center gap-3 mb-1.5">
                    <stat.icon
                      className={`text-2xl sm:text-3xl shrink-0 ${stat.iconColor} group-hover:scale-110 transition-transform duration-300`}
                    />
                    <div className="text-3xl sm:text-4xl font-black tracking-tight tabular-nums leading-none text-gray-900 dark:text-white">
                      <Counter value={stat.number} />
                    </div>
                  </div>

                  {/* Accent Bar + Label (slightly offset right) */}
                  <div className="flex items-center gap-2 pl-1">
                    <span className={`w-4 h-[2px] rounded-full group-hover:w-7 transition-all duration-300 ${stat.barColor}`} />
                    <span className="text-xs sm:text-[13px] font-semibold uppercase tracking-[0.14em] text-gray-500 dark:text-slate-400 group-hover:text-gray-900 dark:group-hover:text-slate-100 transition-colors">
                      {stat.label}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section A: Why Nicoman — Tablet/Desktop 30:70 Left-Gradient Orbital + Mobile Swipeable 6-Card Deck */}
      {(() => {
        const activeFeature = orbitFeatures[activeOrbitIdx] || orbitFeatures[0];
        const ActiveFeatureIcon = activeFeature.icon;

        return (
          <section ref={sectionARef} className="py-10 sm:py-12 px-4">
            <div className="max-w-7xl mx-auto">
              {/* Header Stacked Vertically on Left */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-5 sm:mb-7"
              >
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white leading-tight">
                  Everything You Need for a <span className="gradient-text">Perfect Trip</span>
                </h2>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-2 max-w-xl">
                  From booking to exploring, we&apos;ve got every aspect of your journey covered.
                </p>
              </motion.div>

              {/* DESKTOP & TABLET (md+): Smooth Fade From Rightmost Circle Edge + Sketch-Accurate Open Typography */}
              <div className="hidden md:block relative rounded-[28px] overflow-hidden bg-white dark:bg-[#0b1120] border border-gray-200/80 dark:border-gray-800 shadow-2xl">
                {/* Right-hand Background Photo */}
                <div className="absolute inset-0 pointer-events-none">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeFeature.id}
                      src={activeFeature.bgImage}
                      alt={activeFeature.label}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                      className="w-full h-full object-cover object-center"
                    />
                  </AnimatePresence>

                  {/* Light Mode Left-Only Gradient: Solid strictly up to rightmost circle edge (~25%), smooth silky fade across 25%->58% */}
                  <div
                    className="dark:hidden absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(90deg, #ffffff 0%, #ffffff 25%, rgba(255,255,255,0.88) 31%, rgba(255,255,255,0.42) 40%, rgba(255,255,255,0.12) 49%, rgba(255,255,255,0) 58%, rgba(255,255,255,0) 100%)',
                    }}
                  />

                  {/* Dark Mode Left-Only Gradient: Solid strictly up to rightmost circle edge (~25%), smooth silky fade across 25%->58% */}
                  <div
                    className="hidden dark:block absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(90deg, #0b1120 0%, #0b1120 25%, rgba(11,17,32,0.88) 31%, rgba(11,17,32,0.42) 40%, rgba(11,17,32,0.12) 49%, rgba(11,17,32,0) 58%, rgba(11,17,32,0) 100%)',
                    }}
                  />
                </div>

                {/* Desktop Content Grid */}
                <div className="relative z-10 grid md:grid-cols-12 min-h-[380px] lg:min-h-[400px]">
                  {/* LEFT ORBITAL WHEEL ZONE (No inner circle border, larger center title) */}
                  <div
                    className="md:col-span-4 flex flex-col items-start justify-center p-6 lg:pl-9"
                    onTouchStart={() => {
                      if (orbitAutoPlay) setOrbitAutoPlay(false);
                    }}
                  >
                    <div className="relative w-[240px] h-[240px] lg:w-[272px] lg:h-[272px] flex items-center justify-center">
                      {/* Solid Grey Connecting Ring Through All 6 Circle Centers */}
                      <div className="absolute inset-[14%] rounded-full border-2 border-gray-300 dark:border-gray-600 pointer-events-none" />

                      {/* Open Center Text Hub (No border, no inner circle, bold title spanning ring interior) */}
                      <div className="relative z-10 px-2 flex items-center justify-center text-center pointer-events-none">
                        <AnimatePresence mode="wait">
                          <motion.span
                            key={activeFeature.id}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.2 }}
                            className="text-lg lg:text-[22px] font-black tracking-tight text-gray-900 dark:text-white leading-tight whitespace-nowrap"
                          >
                            {activeFeature.label}
                          </motion.span>
                        </AnimatePresence>
                      </div>

                      {/* 6 Clickable Orbital Circles */}
                      {orbitFeatures.map((item, idx) => {
                        const rad = (item.angle * Math.PI) / 180;
                        const radiusPct = 36;
                        const leftPct = 50 + radiusPct * Math.cos(rad);
                        const topPct = 50 + radiusPct * Math.sin(rad);
                        const ItemIcon = item.icon;
                        const isActive = idx === activeOrbitIdx;

                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-label={item.label}
                            title={item.label}
                            onClick={() => handleOrbitSelect(idx)}
                            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                            className={`-translate-x-1/2 -translate-y-1/2 absolute w-11 h-11 lg:w-12 lg:h-12 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer focus:outline-none ${isActive
                              ? 'bg-gradient-to-br from-teal-500 to-cyan-500 text-white scale-115 shadow-[0_6px_20px_rgba(20,184,166,0.45)] ring-4 ring-teal-500/25 z-20'
                              : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-2 border-gray-300 dark:border-gray-600 hover:border-teal-500 hover:text-teal-600 dark:hover:text-teal-400 hover:scale-105 shadow-sm z-10'
                              }`}
                          >
                            <ItemIcon className="text-sm lg:text-base" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* RIGHT BG-IMAGE ZONE — Sketch-Accurate Open Typography & Transparent Buttons */}
                  <div className="md:col-span-8 flex flex-col justify-between p-6 lg:p-10">
                    {/* Transparent Top Pill Badge (Even After Hover) */}
                    <div className="flex justify-end">
                      <span className="px-3.5 py-1 rounded-full bg-transparent hover:bg-transparent backdrop-blur-sm border border-white/60 hover:border-white text-[11px] font-bold uppercase tracking-[0.18em] text-white transition-colors drop-shadow">
                        {activeFeature.label}
                      </span>
                    </div>

                    {/* Open Heading (with Icon Circle) + 2 Crisp Lines Directly on Image */}
                    <div className="my-auto max-w-xl ml-auto pt-4">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeFeature.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.28 }}
                        >
                          <div className="flex items-center gap-4 mb-3">
                            <div className="w-11 h-11 lg:w-12 lg:h-12 shrink-0 rounded-full bg-transparent backdrop-blur-sm border border-white/65 flex items-center justify-center text-white shadow-md">
                              <ActiveFeatureIcon className="text-base lg:text-lg" />
                            </div>
                            <h3 className="text-2xl lg:text-3xl font-black text-white leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                              {activeFeature.headline}
                            </h3>
                          </div>

                          <p className="text-sm lg:text-base text-white/95 leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                            {activeFeature.copy}
                          </p>
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {/* Bottom-Right Transparent CTA Button (Remains Transparent Even After Hover) */}
                    <div className="flex items-center justify-end">
                      <Link
                        to={activeFeature.path}
                        className="group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-transparent hover:bg-transparent backdrop-blur-sm border border-white/65 hover:border-white text-white font-bold text-xs sm:text-sm transition-all shadow-md"
                      >
                        <span>Explore {activeFeature.label}</span>
                        <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* MOBILE ONLY (< md): Swipeable 6-Card Deck (Dots Only, No Hint Text) */}
              <div
                className="md:hidden"
                onTouchStart={() => {
                  if (orbitAutoPlay) setOrbitAutoPlay(false);
                }}
              >
                <motion.div
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    if (orbitAutoPlay) setOrbitAutoPlay(false);
                    if (info.offset.x < -40) {
                      setActiveOrbitIdx((prev) => (prev + 1) % orbitFeatures.length);
                    } else if (info.offset.x > 40) {
                      setActiveOrbitIdx((prev) => (prev - 1 + orbitFeatures.length) % orbitFeatures.length);
                    }
                  }}
                  className="cursor-grab active:cursor-grabbing touch-pan-y select-none"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeFeature.id}
                      initial={{ opacity: 0, x: 32 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -32 }}
                      transition={{ duration: 0.3, ease: 'easeOut' }}
                      className="rounded-3xl bg-white dark:bg-gray-800/95 border border-gray-200/80 dark:border-gray-700/80 shadow-xl p-6 text-center"
                    >
                      <div
                        className={`w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br ${activeFeature.gradient} flex items-center justify-center shadow-lg`}
                      >
                        <ActiveFeatureIcon className="text-2xl text-white" />
                      </div>
                      <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">
                        {activeFeature.headline}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-5">
                        {activeFeature.copy}
                      </p>
                      <Link
                        to={activeFeature.path}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 font-bold text-xs border border-teal-200 dark:border-teal-700/50"
                      >
                        <span>Open {activeFeature.label}</span>
                        <FaArrowRight className="text-[11px]" />
                      </Link>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>

                {/* Dots Only */}
                <div className="mt-4 flex justify-center">
                  <div className="flex items-center gap-2">
                    {orbitFeatures.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={`View ${item.label}`}
                        onClick={() => handleOrbitSelect(idx)}
                        className={`h-2 rounded-full transition-all duration-300 ${idx === activeOrbitIdx
                          ? 'w-7 bg-gradient-to-r from-teal-500 to-cyan-500'
                          : 'w-2 bg-gray-300 dark:bg-gray-700'
                          }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Section B: Must-Visit Places — Desktop Circular Queue Spotlight & Mobile Instagram-Style Reorderable Stack */}
      {(() => {
        const frontPlaceIdx = placeOrder[0] ?? 0;
        const activePlace = places[frontPlaceIdx] || places[0];

        return (
          <section className="py-10 sm:py-14 px-4 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
            <div className="max-w-7xl mx-auto">
              {/* Section Header: Heading + Subheading + Right Outline View All */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 sm:mb-8 gap-4"
              >
                <div>
                  <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white leading-tight">
                    Must-Visit <span className="gradient-text">Places</span>
                  </h2>
                  <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-2 max-w-xl">
                    Discover turquoise bays, vibrant coral islands, and living cultural heritage that define Andaman &amp; Nicoman island tourism.
                  </p>
                </div>
                <Link
                  to="/tourist-places"
                  className="hidden md:inline-flex btn-secondary items-center gap-2 shrink-0"
                >
                  <span>View All Places</span>
                  <FaChevronRight className="text-xs" />
                </Link>
              </motion.div>

              {/* DESKTOP & TABLET (md+): Full-Card Blurred Photo Backdrop + Circular Queue */}
              <div className="hidden md:block relative rounded-[30px] overflow-hidden border border-white/20 shadow-2xl">
                {/* Full-Bleed Blurred Destination Image Backdrop (No Black/White Solid Override) */}
                <div className="absolute inset-0 pointer-events-none">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activePlace.name}
                      src={activePlace.image}
                      alt={activePlace.name}
                      initial={{ opacity: 0.4, scale: 1.12 }}
                      animate={{ opacity: 1, scale: 1.08 }}
                      exit={{ opacity: 0.4 }}
                      transition={{ duration: 0.55 }}
                      className="w-full h-full object-cover blur-md brightness-[0.62]"
                    />
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/30 to-black/15" />
                </div>

                <div className="relative z-10 grid md:grid-cols-12 items-center gap-6 px-8 py-10 lg:px-12 lg:py-12 min-h-[430px]">
                  {/* LEFT SIDE: Crisp White Dynamic Copy + Yellow Star Pill + Transparent Explore Button */}
                  <div className="md:col-span-5 pr-2">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activePlace.name}
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="flex flex-wrap items-center gap-2.5 mb-3">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-bold">
                            <FaMapMarkerAlt className="text-[11px] text-teal-300" />
                            <span>{activePlace.location}</span>
                          </span>
                          {/* Yellow Star Pill */}
                          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow">
                            <FaStar className="text-[11px]" />
                            <span>{activePlace.rating}</span>
                          </span>
                        </div>

                        <h3 className="text-3xl lg:text-4xl font-black text-white leading-tight mb-3 drop-shadow">
                          {activePlace.name}
                        </h3>

                        <p className="text-sm lg:text-base text-white/90 leading-relaxed mb-3 drop-shadow">
                          {activePlace.highlight}
                        </p>

                        <p className="text-xs font-semibold uppercase tracking-wider text-white/75 mb-6">
                          {activePlace.category} · Best Time: {activePlace.bestTime}
                        </p>
                      </motion.div>
                    </AnimatePresence>

                    {/* Transparent Explore CTA Even on Hover */}
                    <Link
                      to="/tourist-places"
                      className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-transparent hover:bg-transparent backdrop-blur-sm border border-white/65 hover:border-white text-white font-bold text-sm transition-all shadow-lg"
                    >
                      <span>Explore</span>
                      <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>

                  {/* RIGHT SIDE: 3 Overlapping Circular-Queue Cards (No 1-2-3 Track Line) */}
                  <div className="md:col-span-7 flex items-center">
                    <div className="relative w-full h-[320px] lg:h-[340px] flex items-center">
                      {places.map((place, origIdx) => {
                        const slot = placeOrder.indexOf(origIdx);
                        const slotConfig = [
                          { x: '0%', scale: 1, zIndex: 30, opacity: 1, rotate: 0 },
                          { x: '46%', scale: 0.84, zIndex: 20, opacity: 0.94, rotate: 2 },
                          { x: '84%', scale: 0.7, zIndex: 10, opacity: 0.82, rotate: 4 },
                        ][slot] || { x: '84%', scale: 0.7, zIndex: 10, opacity: 0.8, rotate: 0 };

                        const isFront = slot === 0;

                        return (
                          <motion.button
                            key={place.name}
                            type="button"
                            onClick={() => !isFront && bringPlaceToFront(origIdx)}
                            aria-label={isFront ? place.name : `Bring ${place.name} to front`}
                            initial={false}
                            animate={{
                              x: slotConfig.x,
                              scale: slotConfig.scale,
                              zIndex: slotConfig.zIndex,
                              opacity: slotConfig.opacity,
                              rotate: slotConfig.rotate,
                            }}
                            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                            className={`absolute left-0 w-[235px] lg:w-[270px] h-[300px] lg:h-[325px] rounded-2xl overflow-hidden border-[5px] border-white/95 shadow-2xl text-left focus:outline-none ${isFront
                              ? 'cursor-default shadow-[0_24px_48px_rgba(0,0,0,0.38)]'
                              : 'cursor-pointer hover:brightness-105'
                              }`}
                          >
                            <img
                              src={place.image}
                              alt={place.name}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15" />
                            <div className="absolute bottom-3.5 left-3.5 right-3.5">
                              <div className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                                {place.location}
                              </div>
                              <div className="text-sm lg:text-base font-black text-white truncate">
                                {place.name}
                              </div>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* MOBILE ONLY (< md): Visibly Fanned Swipeable Card Stack (No Story Bars, No Helper Text) */}
              <div className="md:hidden">
                <div className="relative h-[410px] w-full max-w-[360px] mx-auto pt-1">
                  {places.map((place, origIdx) => {
                    const slot = placeOrder.indexOf(origIdx);
                    const isFront = slot === 0;
                    const stackState = [
                      { x: 0, y: 0, scale: 1, rotate: 0, zIndex: 30, opacity: 1 },
                      { x: 18, y: 12, scale: 0.94, rotate: 3, zIndex: 20, opacity: 0.94 },
                      { x: 34, y: 24, scale: 0.88, rotate: 6, zIndex: 10, opacity: 0.86 },
                    ][slot] || { x: 34, y: 24, scale: 0.88, rotate: 6, zIndex: 10, opacity: 0.86 };

                    return (
                      <motion.div
                        key={place.name}
                        drag={isFront ? 'x' : false}
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.45}
                        whileDrag={isFront ? { scale: 0.97, rotate: -3 } : undefined}
                        onDragEnd={
                          isFront
                            ? (_, info) => {
                              if (info.offset.x < -45) cyclePlaceForward();
                              else if (info.offset.x > 45) cyclePlaceBackward();
                            }
                            : undefined
                        }
                        initial={false}
                        animate={{
                          x: stackState.x,
                          y: stackState.y,
                          scale: stackState.scale,
                          rotate: stackState.rotate,
                          zIndex: stackState.zIndex,
                          opacity: stackState.opacity,
                        }}
                        transition={{ type: 'spring', stiffness: 250, damping: 24 }}
                        onClick={() => !isFront && bringPlaceToFront(origIdx)}
                        className={`absolute left-0 top-0 w-[calc(100%-34px)] h-[375px] rounded-[28px] overflow-hidden shadow-2xl border-2 border-white/95 dark:border-gray-700 select-none ${isFront ? 'cursor-grab active:cursor-grabbing touch-pan-y' : 'cursor-pointer brightness-90'
                          }`}
                      >
                        <img
                          src={place.image}
                          alt={place.name}
                          draggable={false}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/20 to-black/25" />

                        {/* Top Category + Yellow Star Pill (Clean, Zero Story Bars) */}
                        <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2">
                          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-black/45 text-white backdrop-blur-md border border-white/25">
                            {place.category} · {place.bestTime}
                          </span>
                          <div className="flex items-center gap-1 px-2.5 py-1 bg-amber-400 text-slate-950 rounded-full shadow">
                            <FaStar className="text-[11px]" />
                            <span className="font-black text-xs">{place.rating}</span>
                          </div>
                        </div>

                        {/* Bottom Dynamic Place Details + Transparent Explore Button */}
                        <div className="absolute bottom-4 inset-x-4 p-4 rounded-2xl bg-black/40 backdrop-blur-md border border-white/20">
                          <div className="inline-flex items-center gap-1 text-teal-300 text-[11px] font-bold uppercase tracking-wider mb-1">
                            <FaMapMarkerAlt className="text-[10px]" />
                            <span>{place.location}</span>
                          </div>
                          <h3 className="text-xl font-black text-white leading-snug mb-1">
                            {place.name}
                          </h3>
                          <p className="text-xs text-white/85 line-clamp-2 mb-3">
                            {place.highlight}
                          </p>
                          <Link
                            to="/tourist-places"
                            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-transparent hover:bg-transparent border border-white/60 hover:border-white text-xs font-bold text-white transition-colors"
                          >
                            <span>Explore</span>
                            <FaArrowRight className="text-[10px]" />
                          </Link>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Clear Swipe Dots + View All Places */}
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {places.map((p, idx) => (
                      <button
                        key={p.name}
                        type="button"
                        aria-label={`Show ${p.name}`}
                        onClick={() => bringPlaceToFront(idx)}
                        className={`h-2 rounded-full transition-all duration-300 ${frontPlaceIdx === idx
                          ? 'w-7 bg-gradient-to-r from-teal-500 to-cyan-500'
                          : 'w-2 bg-gray-300 dark:bg-gray-700'
                          }`}
                      />
                    ))}
                  </div>
                  <Link
                    to="/tourist-places"
                    className="btn-secondary inline-flex items-center gap-2 text-xs px-4 py-2.5 min-h-[44px]"
                  >
                    <span>View All Places</span>
                    <FaChevronRight className="text-[11px]" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* Section C: Testimonials — Overlapping Portrait Dome Cards (Light/Dark Adaptive) */}
      <section className="py-10 sm:py-14 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header Stacked Vertically on Left */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-6 sm:mb-8"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white leading-tight">
              What Travelers <span className="gradient-text">Remember</span>
            </h2>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mt-2 max-w-xl">
              Real stories from travelers who planned and completed their Andaman journey using Nicoman Tourism.
            </p>
          </motion.div>

          {/* Cards Grid on Desktop / Horizontal Swipe Row on Mobile */}
          <div
            ref={reviewsScrollRef}
            onScroll={(e) => {
              const el = e.currentTarget;
              if (!el || el.clientWidth <= 0) return;
              const approxIdx = Math.round(el.scrollLeft / (el.firstElementChild?.clientWidth || el.clientWidth));
              setActiveReviewIdx(Math.min(testimonials.length - 1, Math.max(0, approxIdx)));
            }}
            className="flex overflow-x-auto snap-x snap-mandatory md:grid md:grid-cols-3 gap-6 sm:gap-8 pt-14 pb-4 -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 scrollbar-hide"
          >
            {testimonials.map((t, index) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="w-[82vw] max-w-[340px] shrink-0 snap-center md:w-auto md:max-w-none relative rounded-3xl bg-white dark:bg-gray-800/95 border border-gray-200/90 dark:border-gray-700/80 shadow-xl px-6 pb-8 pt-16 text-center flex flex-col justify-between"
              >
                {/* Overlapping Top Circular Real Profile Photo Dome */}
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 rounded-full p-1 bg-gradient-to-br from-teal-500 to-cyan-500 shadow-lg">
                  <div className="w-full h-full rounded-full overflow-hidden bg-slate-50 dark:bg-gray-900 border-2 border-white dark:border-gray-800">
                    <img
                      src={t.image}
                      alt={t.name}
                      draggable={false}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>

                <div>
                  <h4 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white">
                    {t.name}
                  </h4>
                  <p className="text-xs sm:text-sm font-medium text-teal-600 dark:text-teal-400 mb-3">
                    ({t.role})
                  </p>

                  {/* Realistic 5-4-5 Star Rating */}
                  <div className="inline-flex items-center justify-center gap-1 mb-5">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <FaStar
                        key={starIdx}
                        className={`text-sm ${starIdx < t.rating
                          ? 'text-amber-400'
                          : 'text-gray-300 dark:text-gray-600'
                          }`}
                      />
                    ))}
                  </div>

                  {/* Quoted Copy Block (Matching Flanking Quotation Marks) */}
                  <div className="relative px-3">
                    <FaQuoteLeft className="inline-block text-lg text-teal-500/30 dark:text-teal-400/25 mr-2 -mt-2 align-top" />
                    <span className="text-sm sm:text-base text-gray-600 dark:text-gray-300 leading-relaxed">
                      {t.text}
                    </span>
                    <div className="flex justify-end mt-1">
                      <FaQuoteRight className="text-lg text-teal-500/30 dark:text-teal-400/25" />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Mobile Dots Matching Section A */}
          <div className="md:hidden mt-3 flex justify-center">
            <div className="flex items-center gap-2">
              {testimonials.map((t, idx) => (
                <button
                  key={t.name}
                  type="button"
                  aria-label={`View review by ${t.name}`}
                  onClick={() => {
                    setActiveReviewIdx(idx);
                    const container = reviewsScrollRef.current;
                    const card = container?.children?.[idx];
                    if (container && card) {
                      container.scrollTo({
                        left: card.offsetLeft - (container.clientWidth - card.clientWidth) / 2,
                        behavior: 'smooth',
                      });
                    }
                  }}
                  className={`h-2 rounded-full transition-all duration-300 ${idx === activeReviewIdx
                    ? 'w-7 bg-gradient-to-r from-teal-500 to-cyan-500'
                    : 'w-2 bg-gray-300 dark:bg-gray-700'
                    }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-10 sm:py-14 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-teal-600 to-cyan-600" />
            <div className="absolute inset-0 bg-[url('/home.webp')] bg-cover bg-center mix-blend-overlay opacity-30" />

            <div className="relative p-8 sm:p-10 md:p-12 text-center">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-3xl sm:text-4xl md:text-5xl font-black text-white mb-4"
              >
                Ready for Your Adventure?
              </motion.h2>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="text-base sm:text-lg md:text-xl text-white/85 mb-6 max-w-2xl mx-auto"
              >
                Start planning your dream vacation to the Andaman &amp; Nicobar Islands today. Unforgettable experiences await for you!
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="flex flex-col sm:flex-row gap-4 justify-center"
              >
                <Link to="/hotels">
                  <button className="px-10 py-4 bg-white text-teal-600 rounded-xl font-bold text-lg hover:bg-gray-100 transition-colors shadow-xl">
                    Book Now
                  </button>
                </Link>
                <Link to="/contact">
                  <button className="px-10 py-4 bg-white/20 text-white rounded-xl font-bold text-lg border-2 border-white/40 hover:bg-white/30 transition-colors">
                    Contact Us
                  </button>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;