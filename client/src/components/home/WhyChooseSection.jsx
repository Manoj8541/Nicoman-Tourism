import React, { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { FaArrowRight } from 'react-icons/fa';
import { ORBIT_FEATURES } from './homeData';

const WhyChooseSection = () => {
  const sectionARef = useRef(null);
  const isSectionAInView = useInView(sectionARef, { amount: 0.25 });
  const [activeOrbitIdx, setActiveOrbitIdx] = useState(0);
  const [orbitAutoPlay, setOrbitAutoPlay] = useState(true);

  useEffect(() => {
    if (!orbitAutoPlay || !isSectionAInView) return undefined;
    const timer = setInterval(() => {
      setActiveOrbitIdx((prev) => (prev + 1) % ORBIT_FEATURES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [orbitAutoPlay, isSectionAInView]);

  const handleOrbitSelect = (index) => {
    if (orbitAutoPlay) setOrbitAutoPlay(false);
    setActiveOrbitIdx(index);
  };

  const activeFeature = ORBIT_FEATURES[activeOrbitIdx] || ORBIT_FEATURES[0];
  const ActiveFeatureIcon = activeFeature.icon;

  return (
    <section ref={sectionARef} className="py-10 sm:py-12 px-4">
      <div className="max-w-7xl mx-auto">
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

        {/* DESKTOP & TABLET (md+) */}
        <div className="hidden md:block relative rounded-[28px] overflow-hidden bg-white dark:bg-[#0b1120] border border-gray-200/80 dark:border-gray-800 shadow-2xl">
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

            <div
              className="dark:hidden absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, #ffffff 0%, #ffffff 25%, rgba(255,255,255,0.88) 31%, rgba(255,255,255,0.42) 40%, rgba(255,255,255,0.12) 49%, rgba(255,255,255,0) 58%, rgba(255,255,255,0) 100%)',
              }}
            />

            <div
              className="hidden dark:block absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, #0b1120 0%, #0b1120 25%, rgba(11,17,32,0.88) 31%, rgba(11,17,32,0.42) 40%, rgba(11,17,32,0.12) 49%, rgba(11,17,32,0) 58%, rgba(11,17,32,0) 100%)',
              }}
            />
          </div>

          <div className="relative z-10 grid md:grid-cols-12 min-h-[380px] lg:min-h-[400px]">
            <div
              className="md:col-span-4 flex flex-col items-start justify-center p-6 lg:pl-9"
              onTouchStart={() => {
                if (orbitAutoPlay) setOrbitAutoPlay(false);
              }}
            >
              <div className="relative w-[240px] h-[240px] lg:w-[272px] lg:h-[272px] flex items-center justify-center">
                <div className="absolute inset-[14%] rounded-full border-2 border-gray-300 dark:border-gray-600 pointer-events-none" />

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

                {ORBIT_FEATURES.map((item, idx) => {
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
                      className={`-translate-x-1/2 -translate-y-1/2 absolute w-11 h-11 lg:w-12 lg:h-12 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer focus:outline-none ${
                        isActive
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

            <div className="md:col-span-8 flex flex-col justify-between p-6 lg:p-10">
              <div className="flex justify-end">
                <span className="px-3.5 py-1 rounded-full bg-transparent hover:bg-transparent backdrop-blur-sm border border-white/60 hover:border-white text-[11px] font-bold uppercase tracking-[0.18em] text-white transition-colors drop-shadow">
                  {activeFeature.label}
                </span>
              </div>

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

              <div className="flex items-center justify-end">
                <Link
                  to={activeFeature.path}
                  className="group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-slate-950/50 hover:bg-slate-950/70 backdrop-blur-md border border-white/75 hover:border-white text-white font-bold text-xs sm:text-sm transition-all shadow-lg"
                >
                  <span>Explore {activeFeature.label}</span>
                  <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* MOBILE ONLY (< md) */}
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
                setActiveOrbitIdx((prev) => (prev + 1) % ORBIT_FEATURES.length);
              } else if (info.offset.x > 40) {
                setActiveOrbitIdx((prev) => (prev - 1 + ORBIT_FEATURES.length) % ORBIT_FEATURES.length);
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

          <div className="mt-4 flex justify-center">
            <div className="flex items-center gap-2">
              {ORBIT_FEATURES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`View ${item.label}`}
                  onClick={() => handleOrbitSelect(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === activeOrbitIdx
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
};

export default WhyChooseSection;
