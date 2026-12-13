import React, { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

const HeroSection = () => {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // Ensure poster/video recovers cleanly after client-side route transitions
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
          className="absolute w-full h-full object-cover scale-105 brightness-110 contrast-105"
        >
          <source src="/island drone view.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>

        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/50" />
        <div className="absolute inset-0 bg-gradient-to-r from-teal-900/15 to-cyan-900/15 mix-blend-overlay" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-6xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl lg:text-8xl font-black text-white mb-6 leading-tight"
          >
            Discover{' '}
            <span className="relative inline-block">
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
            className="text-xl md:text-2xl text-white/85 mb-10 max-w-3xl mx-auto leading-relaxed"
          >
            Experience the magic of Andaman &amp; Nicobar Islands... where turquoise waters meet pristine beaches and adventure awaits at every corner
          </motion.p>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
