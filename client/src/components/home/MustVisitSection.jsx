import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaStar, FaChevronRight, FaMapMarkerAlt, FaArrowRight } from 'react-icons/fa';
import { MUST_VISIT_PLACES } from './homeData';

const MustVisitSection = () => {
  const [placeOrder, setPlaceOrder] = useState([0, 1, 2]);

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

  const frontPlaceIdx = placeOrder[0] ?? 0;
  const activePlace = MUST_VISIT_PLACES[frontPlaceIdx] || MUST_VISIT_PLACES[0];

  return (
    <section className="py-10 sm:py-14 px-4 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-7xl mx-auto">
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
              Discover turquoise bays, vibrant coral islands, and living coastal heritage that define Andaman island tourism.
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

        {/* DESKTOP & TABLET (md+) */}
        <div className="hidden md:block relative rounded-[30px] overflow-hidden border border-white/20 shadow-2xl">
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

              <Link
                to="/tourist-places"
                className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-transparent hover:bg-transparent backdrop-blur-sm border border-white/65 hover:border-white text-white font-bold text-sm transition-all shadow-lg"
              >
                <span>Explore</span>
                <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="md:col-span-7 flex items-center justify-end">
              <div className="relative w-full h-[320px] lg:h-[340px] flex items-center justify-end">
                {MUST_VISIT_PLACES.map((place, origIdx) => {
                  const slot = placeOrder.indexOf(origIdx);
                  const slotConfig = [
                    { x: '-72%', scale: 1, zIndex: 30, opacity: 1, rotate: 0 },
                    { x: '-32%', scale: 0.86, zIndex: 20, opacity: 0.95, rotate: 2 },
                    { x: '0%', scale: 0.72, zIndex: 10, opacity: 0.85, rotate: 4 },
                  ][slot] || { x: '0%', scale: 0.72, zIndex: 10, opacity: 0.85, rotate: 0 };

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
                      className={`absolute right-0 w-[230px] lg:w-[265px] h-[300px] lg:h-[325px] rounded-2xl overflow-hidden border-[5px] border-white/95 shadow-2xl text-left focus:outline-none ${
                        isFront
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

        {/* MOBILE ONLY (< md) */}
        <div className="md:hidden">
          <div className="relative h-[410px] w-full max-w-[360px] mx-auto pt-1">
            {MUST_VISIT_PLACES.map((place, origIdx) => {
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
                  className={`absolute left-0 top-0 w-[calc(100%-34px)] h-[375px] rounded-[28px] overflow-hidden shadow-2xl border-2 border-white/95 dark:border-gray-700 select-none ${
                    isFront ? 'cursor-grab active:cursor-grabbing touch-pan-y' : 'cursor-pointer brightness-90'
                  }`}
                >
                  <img
                    src={place.image}
                    alt={place.name}
                    draggable={false}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/20 to-black/25" />

                  <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-black/45 text-white backdrop-blur-md border border-white/25">
                      {place.category} · {place.bestTime}
                    </span>
                    <div className="flex items-center gap-1 px-2.5 py-1 bg-amber-400 text-slate-950 rounded-full shadow">
                      <FaStar className="text-[11px]" />
                      <span className="font-black text-xs">{place.rating}</span>
                    </div>
                  </div>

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

          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {MUST_VISIT_PLACES.map((p, idx) => (
                <button
                  key={p.name}
                  type="button"
                  aria-label={`Show ${p.name}`}
                  onClick={() => bringPlaceToFront(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    frontPlaceIdx === idx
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
};

export default MustVisitSection;
