import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const HeroSection = () => {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.readyState === 0) {
      video.load();
    }
    video.play().catch((error) => {
      console.log('Video autoplay failed:', error);
    });
  }, []);

  return (
    <section className="relative h-screen min-h-[580px] flex flex-col">
      {/* Video Background */}
      <div
        className="absolute inset-0 z-0 overflow-hidden bg-cover bg-center"
        style={{ backgroundImage: 'url(/island.jpg)' }}
      >
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/island.jpg"
          className="absolute w-full h-full object-cover scale-105 brightness-105 contrast-105"
        >
          <source src="/island drone view.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-950/40 to-slate-950/70" />
        <div className="absolute inset-0 bg-gradient-to-r from-teal-950/25 to-cyan-950/25 mix-blend-overlay" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 pt-16">
        <div className="text-center max-w-6xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl lg:text-8xl font-black text-white mb-6 leading-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]"
          >
            Discover{' '}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-teal-300 via-cyan-200 to-white bg-clip-text text-transparent">
                Paradise
              </span>
              <motion.span
                className="absolute -bottom-2 left-0 w-full h-2 bg-gradient-to-r from-teal-300 to-cyan-300 rounded-full"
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
            className="text-lg sm:text-xl md:text-2xl text-white/95 mb-8 max-w-3xl mx-auto leading-relaxed drop-shadow-[0_2px_14px_rgba(0,0,0,0.75)]"
          >
            Experience the magic of Andaman &amp; Nicobar Islands... where turquoise waters meet pristine beaches and adventure awaits at every corner
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
          >
            <Link
              to="/tourist-places"
              className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-white font-bold text-sm sm:text-base shadow-xl shadow-teal-500/30 transition-all hover:-translate-y-0.5"
            >
              Explore Places
            </Link>
            <Link
              to="/hotels"
              className="px-7 py-3.5 rounded-xl bg-slate-950/45 hover:bg-slate-950/65 backdrop-blur-md border border-white/50 text-white font-bold text-sm sm:text-base shadow-lg transition-all hover:-translate-y-0.5"
            >
              Browse Hotels
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
