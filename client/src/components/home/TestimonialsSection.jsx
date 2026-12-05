import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FaStar, FaQuoteLeft, FaQuoteRight } from 'react-icons/fa';
import { HOME_TESTIMONIALS } from './homeData';

const TestimonialsSection = () => {
  const reviewsScrollRef = useRef(null);
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);

  return (
    <section className="py-10 sm:py-14 px-4">
      <div className="max-w-7xl mx-auto">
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

        <div
          ref={reviewsScrollRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            if (!el || el.clientWidth <= 0) return;
            const approxIdx = Math.round(el.scrollLeft / (el.firstElementChild?.clientWidth || el.clientWidth));
            setActiveReviewIdx(Math.min(HOME_TESTIMONIALS.length - 1, Math.max(0, approxIdx)));
          }}
          className="flex overflow-x-auto snap-x snap-mandatory md:grid md:grid-cols-3 gap-6 sm:gap-8 pt-14 pb-4 -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 scrollbar-hide"
        >
          {HOME_TESTIMONIALS.map((t, index) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="w-[82vw] max-w-[340px] shrink-0 snap-center md:w-auto md:max-w-none relative rounded-3xl bg-white dark:bg-gray-800/95 border border-gray-200/90 dark:border-gray-700/80 shadow-xl px-6 pb-8 pt-16 text-center flex flex-col justify-between"
            >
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

                <div className="inline-flex items-center justify-center gap-1 mb-5">
                  {Array.from({ length: 5 }).map((_, starIdx) => (
                    <FaStar
                      key={starIdx}
                      className={`text-sm ${
                        starIdx < t.rating
                          ? 'text-amber-400'
                          : 'text-gray-300 dark:text-gray-600'
                      }`}
                    />
                  ))}
                </div>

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

        <div className="md:hidden mt-3 flex justify-center">
          <div className="flex items-center gap-2">
            {HOME_TESTIMONIALS.map((t, idx) => (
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
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === activeReviewIdx
                    ? 'w-7 bg-gradient-to-r from-teal-500 to-cyan-500'
                    : 'w-2 bg-gray-300 dark:bg-gray-700'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
