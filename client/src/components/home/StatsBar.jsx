import React, { useRef, useEffect, useState } from 'react';
import { motion, useInView, animate } from 'framer-motion';
import { HOME_STATS } from './homeData';

const Counter = ({ value }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const [displayValue, setDisplayValue] = useState('0');

  useEffect(() => {
    if (!isInView) return undefined;

    const match = value.match(/^([\d.]+)(.*)$/);
    if (!match) {
      setDisplayValue(value);
      return undefined;
    }

    const targetNum = parseFloat(match[1]);
    const suffix = match[2] || '';
    const isFloat = match[1].includes('.');
    const decimals = isFloat ? (match[1].split('.')[1] || '').length : 0;

    const controls = animate(0, targetNum, {
      duration: 2,
      ease: 'easeOut',
      onUpdate: (latest) => {
        setDisplayValue(latest.toFixed(decimals) + suffix);
      },
    });

    return () => controls.stop();
  }, [isInView, value]);

  return <span ref={ref}>{displayValue}</span>;
};

const StatsBar = () => (
  <section className="relative -mt-5 md:-mt-6 z-20 px-4">
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="relative overflow-hidden rounded-[24px] bg-white/95 dark:bg-[#0B111D]/95 backdrop-blur-xl text-gray-900 dark:text-white border border-gray-200/80 dark:border-white/10 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.55)]"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-gray-200/80 dark:divide-white/10">
          {HOME_STATS.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`group relative px-5 py-4 md:px-7 md:py-5 transition-colors duration-300 ${stat.hoverBg} ${
                index % 2 === 1 ? 'border-l border-gray-200/80 dark:border-white/10 md:border-l-0' : ''
              }`}
            >
              <div className="flex items-center gap-3 mb-1.5">
                <stat.icon
                  className={`text-2xl sm:text-3xl shrink-0 ${stat.iconColor} group-hover:scale-110 transition-transform duration-300`}
                />
                <div className="text-3xl sm:text-4xl font-black tracking-tight tabular-nums leading-none text-gray-900 dark:text-white">
                  <Counter value={stat.number} />
                </div>
              </div>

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
);

export default StatsBar;
