import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEK_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function FerryCalendar({ selectedDate, onSelectDate, onClose }) {
  const today = useMemo(() => new Date(), []);
  const initialDate = useMemo(() => {
    if (selectedDate) {
      const parts = selectedDate.split('-').map(Number);
      if (parts.length === 3) return new Date(parts[0], parts[1] - 1, parts[2]);
    }
    return today;
  }, [selectedDate, today]);

  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const prevMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  const handleDateClick = (dayNum) => {
    const formatted = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    onSelectDate(formatted);
    onClose();
  };

  const isToday = (dayNum) =>
    today.getFullYear() === viewYear && today.getMonth() === viewMonth && today.getDate() === dayNum;

  const isSelected = (dayNum) => {
    if (!selectedDate) return false;
    const parts = selectedDate.split('-').map(Number);
    return parts[0] === viewYear && parts[1] === viewMonth + 1 && parts[2] === dayNum;
  };

  const isPast = (dayNum) => {
    const d = new Date(viewYear, viewMonth, dayNum, 23, 59, 59);
    return d < new Date(today.getFullYear(), today.getMonth(), today.getDate());
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      transition={{ duration: 0.15 }}
      onClick={(e) => e.stopPropagation()}
      className="absolute top-full left-0 sm:left-auto sm:right-0 mt-2 bg-white/95 dark:bg-gray-800/95 rounded-2xl shadow-2xl border border-gray-200/80 dark:border-gray-700/80 p-3.5 z-50 backdrop-blur-2xl w-[285px] sm:w-[300px]"
    >
      <div className="flex items-center justify-between mb-3 px-1">
        <h4 className="text-sm font-bold text-gray-900 dark:text-white">
          {MONTH_NAMES[viewMonth]} {viewYear}
        </h4>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevMonth}
            className="w-7 h-7 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center transition-colors cursor-pointer"
            title="Previous month"
          >
            <FaChevronLeft className="text-[10px]" />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            className="w-7 h-7 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center transition-colors cursor-pointer"
            title="Next month"
          >
            <FaChevronRight className="text-[10px]" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
        {WEEK_DAYS.map((w) => (
          <span key={w} className="text-[11px] font-bold text-gray-400 dark:text-gray-500">
            {w}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {[...Array(firstDayOfWeek)].map((_, i) => (
          <div key={`empty-${i}`} className="w-8 h-8" />
        ))}
        {[...Array(daysInMonth)].map((_, i) => {
          const dayNum = i + 1;
          const past = isPast(dayNum);
          const active = isSelected(dayNum);
          const currentDay = isToday(dayNum);

          return (
            <button
              key={dayNum}
              type="button"
              disabled={past}
              onClick={() => handleDateClick(dayNum)}
              className={`w-8 h-8 rounded-xl text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-md shadow-teal-500/30 font-bold scale-105'
                  : past
                    ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed opacity-40'
                    : currentDay
                      ? 'border border-teal-500 text-teal-600 dark:text-teal-400 font-bold hover:bg-teal-50 dark:hover:bg-teal-900/30'
                      : 'text-gray-700 dark:text-gray-200 hover:bg-teal-50 dark:hover:bg-gray-700 hover:text-teal-600 dark:hover:text-teal-400'
              }`}
            >
              {dayNum}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-gray-100 dark:border-gray-700 text-xs font-semibold">
        <button
          type="button"
          onClick={() => {
            onSelectDate('');
            onClose();
          }}
          className="text-gray-500 hover:text-red-500 transition-colors cursor-pointer"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={() => {
            const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
            onSelectDate(todayStr);
            onClose();
          }}
          className="text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
        >
          Today
        </button>
      </div>
    </motion.div>
  );
}
