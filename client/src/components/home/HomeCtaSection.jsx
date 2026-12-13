import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const HomeCtaSection = () => (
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

        <div className="relative p-7 pb-10 sm:p-10 md:p-12 text-center">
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
            className="text-base sm:text-lg md:text-xl text-white/90 mb-7 max-w-2xl mx-auto"
          >
            Start planning your dream vacation to the Andaman &amp; Nicobar Islands today. Unforgettable experiences await you!
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link to="/hotels">
              <button className="w-full sm:w-auto px-10 py-4 bg-white text-teal-600 rounded-xl font-bold text-lg hover:bg-gray-100 transition-colors shadow-xl">
                Book Now
              </button>
            </Link>
            <Link to="/contact">
              <button className="w-full sm:w-auto px-10 py-4 bg-slate-950/40 hover:bg-slate-950/60 backdrop-blur-sm text-white rounded-xl font-bold text-lg border-2 border-white/75 transition-colors shadow-lg">
                Contact Us
              </button>
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </div>
  </section>
);

export default HomeCtaSection;
