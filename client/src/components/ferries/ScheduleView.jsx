import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaShip,
  FaAnchor,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaSearch,
  FaTimes,
  FaCalendarAlt,
  FaExchangeAlt,
  FaCheck,
} from 'react-icons/fa';
import RouteCard from './RouteCard';
import FerryCalendar from './FerryCalendar';

function PortCombobox({
  value,
  onChange,
  ports,
  open,
  onOpen,
  onClose,
  placeholder,
  clearTitle,
  allOptionLabel,
  Icon,
  iconClassName,
}) {
  return (
    <div className="relative flex-1">
      <Icon className={`absolute left-3 top-1/2 -translate-y-1/2 ${iconClassName} text-xs pointer-events-none`} />
      <input
        type="text"
        value={value}
        onFocus={onOpen}
        onChange={(e) => {
          onChange(e.target.value);
          onOpen();
        }}
        placeholder={placeholder}
        className="w-full pl-8 pr-7 py-2.5 bg-transparent text-gray-900 dark:text-white text-xs sm:text-sm font-medium focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange('');
            onClose();
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-0.5 cursor-pointer"
          title={clearTitle}
        >
          <FaTimes className="text-[10px]" />
        </button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white/95 dark:bg-gray-800/95 rounded-2xl shadow-2xl border border-gray-200/80 dark:border-gray-700/80 p-1.5 z-50 backdrop-blur-2xl max-h-56 overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => {
                onChange('');
                onClose();
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-gray-500 dark:text-gray-400 hover:bg-teal-50 dark:hover:bg-gray-700/60 hover:text-teal-600 dark:hover:text-teal-400 transition-colors cursor-pointer"
            >
              <span>{allOptionLabel}</span>
              {!value && <FaCheck className="text-teal-500 text-xs" />}
            </button>

            {ports.length === 0 ? (
              <div className="px-3 py-3 text-center text-xs text-gray-400 dark:text-gray-500 font-medium">
                No matching ports found
              </div>
            ) : (
              ports.map((port) => {
                const isSelected = value.toLowerCase() === port.toLowerCase();
                return (
                  <button
                    key={port}
                    type="button"
                    onClick={() => {
                      onChange(port);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-teal-500 text-white shadow-md shadow-teal-500/20'
                        : 'text-gray-700 dark:text-gray-200 hover:bg-teal-50 dark:hover:bg-gray-700/60 hover:text-teal-600 dark:hover:text-teal-400'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Icon className={`text-xs flex-shrink-0 ${isSelected ? 'text-white' : iconClassName}`} />
                      <span className="truncate">{port}</span>
                    </div>
                    {isSelected && <FaCheck className="text-white text-xs flex-shrink-0" />}
                  </button>
                );
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ScheduleView({ routes }) {
  const [searchMode, setSearchMode] = useState('ship');
  const [shipQuery, setShipQuery] = useState('');
  const [fromQuery, setFromQuery] = useState('');
  const [toQuery, setToQuery] = useState('');
  const [fromDropdownOpen, setFromDropdownOpen] = useState(false);
  const [toDropdownOpen, setToDropdownOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const [swapRotation, setSwapRotation] = useState(0);

  const searchCardRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (searchCardRef.current && !searchCardRef.current.contains(e.target)) {
        setFromDropdownOpen(false);
        setToDropdownOpen(false);
        setDateDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const allPorts = useMemo(() => {
    const set = new Set();
    (routes || []).forEach((r) => {
      if (r.from && r.from.trim()) set.add(r.from.trim());
      if (r.to && r.to.trim()) set.add(r.to.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [routes]);

  const filteredFromPorts = useMemo(() => {
    if (!fromQuery.trim()) return allPorts;
    const q = fromQuery.toLowerCase().trim();
    return allPorts.filter((p) => p.toLowerCase().includes(q));
  }, [allPorts, fromQuery]);

  const filteredToPorts = useMemo(() => {
    if (!toQuery.trim()) return allPorts;
    const q = toQuery.toLowerCase().trim();
    return allPorts.filter((p) => p.toLowerCase().includes(q));
  }, [allPorts, toQuery]);

  const handleSwapPorts = (e) => {
    e.stopPropagation();
    const prevFrom = fromQuery;
    setFromQuery(toQuery);
    setToQuery(prevFrom);
    setFromDropdownOpen(false);
    setToDropdownOpen(false);
    setSwapRotation((prev) => prev + 180);
  };

  const handleToggleMode = () => {
    setSearchMode((prev) => (prev === 'ship' ? 'route' : 'ship'));
    setFromDropdownOpen(false);
    setToDropdownOpen(false);
    setDateDropdownOpen(false);
  };

  const formattedDate = useMemo(() => {
    if (!selectedDate) return '';
    const parts = selectedDate.split('-').map(Number);
    if (parts.length !== 3) return selectedDate;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }, [selectedDate]);

  const visible = useMemo(() => {
    let list = routes || [];

    if (searchMode === 'ship') {
      if (shipQuery.trim()) {
        const q = shipQuery.toLowerCase().trim();
        list = list.filter(
          (r) =>
            (r.ship_name || '').toLowerCase().includes(q) ||
            (r.from || '').toLowerCase().includes(q) ||
            (r.to || '').toLowerCase().includes(q)
        );
      }
    } else {
      if (fromQuery.trim()) {
        const q = fromQuery.toLowerCase().trim();
        list = list.filter((r) => (r.from || '').toLowerCase().includes(q));
      }
      if (toQuery.trim()) {
        const q = toQuery.toLowerCase().trim();
        list = list.filter((r) => (r.to || '').toLowerCase().includes(q));
      }
    }

    if (selectedDate) {
      const parts = selectedDate.split('-');
      if (parts.length === 3) {
        const dObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        if (!isNaN(dObj.getTime())) {
          const daysArr = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
          const dayName = daysArr[dObj.getDay()];
          list = [...list].sort((a, b) => {
            const aRuns = (a.days || []).includes('Daily') || (a.days || []).includes(dayName);
            const bRuns = (b.days || []).includes('Daily') || (b.days || []).includes(dayName);
            return (bRuns ? 1 : 0) - (aRuns ? 1 : 0);
          });
        }
      }
    }

    return list;
  }, [routes, searchMode, shipQuery, fromQuery, toQuery, selectedDate]);

  const resetAllFilters = () => {
    setShipQuery('');
    setFromQuery('');
    setToQuery('');
    setSelectedDate('');
  };

  return (
    <div>
      <div className="relative z-30 max-w-4xl mx-auto mb-8" ref={searchCardRef}>
        <div className="relative bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/60 dark:border-gray-700/60 p-2 sm:p-2.5 flex flex-col md:flex-row items-stretch md:items-center gap-2">
          {searchMode === 'ship' ? (
            <div className="relative flex-1 sm:pl-3 min-w-[220px]">
              <div className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-teal-500 pointer-events-none">
                <FaShip />
              </div>
              <input
                type="text"
                value={shipQuery}
                onChange={(e) => setShipQuery(e.target.value)}
                placeholder="Search ship name (e.g. Makruzz, Nautika)..."
                className="w-full pl-9 sm:pl-10 pr-8 py-3 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 text-sm font-medium focus:outline-none"
              />
              {shipQuery && (
                <button
                  type="button"
                  onClick={() => setShipQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600 text-gray-500 dark:text-gray-300 hover:bg-teal-100 dark:hover:bg-teal-800 hover:text-teal-600 flex items-center justify-center transition-all cursor-pointer"
                  aria-label="Clear ship search"
                >
                  <FaTimes className="text-xs" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex-1 flex items-center gap-1.5 sm:pl-3 min-w-[280px]">
              <PortCombobox
                value={fromQuery}
                onChange={setFromQuery}
                ports={filteredFromPorts}
                open={fromDropdownOpen}
                onOpen={() => {
                  setFromDropdownOpen(true);
                  setToDropdownOpen(false);
                  setDateDropdownOpen(false);
                }}
                onClose={() => setFromDropdownOpen(false)}
                placeholder="From: Port / Island..."
                clearTitle="Clear from port"
                allOptionLabel="All Departure Ports"
                Icon={FaAnchor}
                iconClassName="text-teal-500"
              />

              <button
                type="button"
                onClick={handleSwapPorts}
                title="Swap From and To ports"
                className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700/80 hover:bg-teal-100 dark:hover:bg-teal-900/50 text-gray-500 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 flex items-center justify-center flex-shrink-0 cursor-pointer"
              >
                <motion.div
                  animate={{ rotate: swapRotation }}
                  transition={{ duration: 0.35, ease: 'easeInOut' }}
                  className="flex items-center justify-center"
                >
                  <FaExchangeAlt className="text-xs" />
                </motion.div>
              </button>

              <PortCombobox
                value={toQuery}
                onChange={setToQuery}
                ports={filteredToPorts}
                open={toDropdownOpen}
                onOpen={() => {
                  setToDropdownOpen(true);
                  setFromDropdownOpen(false);
                  setDateDropdownOpen(false);
                }}
                onClose={() => setToDropdownOpen(false)}
                placeholder="To: Port / Destination..."
                clearTitle="Clear to port"
                allOptionLabel="All Destination Ports"
                Icon={FaMapMarkerAlt}
                iconClassName="text-cyan-500"
              />
            </div>
          )}

          <div className="hidden md:block w-px bg-gray-200 dark:bg-gray-700 my-1 self-stretch" />

          <div className="relative min-w-[170px]">
            <button
              type="button"
              onClick={() => {
                setDateDropdownOpen(!dateDropdownOpen);
                setFromDropdownOpen(false);
                setToDropdownOpen(false);
              }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-gray-50/80 dark:bg-gray-800/60 border border-gray-200/50 dark:border-gray-700/50 text-gray-900 dark:text-white text-xs sm:text-sm font-semibold hover:border-teal-500/50 transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2 truncate">
                <FaCalendarAlt className="text-teal-500 text-xs flex-shrink-0" />
                <span className="truncate">{formattedDate || 'Choose Date'}</span>
              </div>
              {selectedDate && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedDate('');
                  }}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 cursor-pointer"
                  title="Clear date"
                >
                  <FaTimes className="text-[10px]" />
                </span>
              )}
            </button>

            <AnimatePresence>
              {dateDropdownOpen && (
                <FerryCalendar
                  selectedDate={selectedDate}
                  onSelectDate={(d) => setSelectedDate(d)}
                  onClose={() => setDateDropdownOpen(false)}
                />
              )}
            </AnimatePresence>
          </div>

          <div className="hidden md:block w-px bg-gray-200 dark:bg-gray-700 my-1 self-stretch" />

          <button
            type="button"
            onClick={handleToggleMode}
            title={searchMode === 'ship' ? 'Switch to Route Search (From → To)' : 'Switch to Ship Name Search'}
            className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700/80 hover:bg-teal-50 dark:hover:bg-teal-900/30 text-gray-700 dark:text-gray-200 hover:text-teal-600 dark:hover:text-teal-400 text-xs font-bold transition-all flex-shrink-0 cursor-pointer"
          >
            <FaExchangeAlt className="text-teal-500 text-xs" />
            <span>{searchMode === 'ship' ? 'By Route' : 'By Ship'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('ferry-schedules-grid');
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white font-bold text-sm shadow-md shadow-teal-500/25 hover:shadow-teal-500/40 hover:scale-[1.02] active:scale-95 transition-all flex-shrink-0 cursor-pointer"
          >
            <FaSearch className="text-xs" />
            <span>Search</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between mt-2.5 px-2 text-xs text-gray-500 dark:text-gray-400 gap-2">
          <div className="flex items-center gap-2">
            <span>
              Showing <strong className="text-teal-600 dark:text-teal-400">{visible.length}</strong> scheduled sailings
            </span>
            {selectedDate && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 font-semibold border border-teal-200/50 dark:border-teal-700/50">
                <FaCalendarAlt className="text-[10px]" />
                {formattedDate}
              </span>
            )}
          </div>
          {(shipQuery || fromQuery || toQuery || selectedDate) && (
            <button onClick={resetAllFilters} className="text-teal-600 dark:text-teal-400 hover:underline font-semibold cursor-pointer">
              Reset all filters
            </button>
          )}
        </div>
      </div>

      <div id="ferry-schedules-grid">
        {visible.length === 0 ? (
          <div className="text-center py-16 card p-8 max-w-md mx-auto">
            <FaShip className="mx-auto text-5xl mb-4 text-gray-300 dark:text-gray-600" />
            <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-1">No ferries found</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">
              {searchMode === 'ship' && shipQuery
                ? `No ships matching "${shipQuery}".`
                : fromQuery || toQuery
                  ? `No ferries on route ${fromQuery || 'Any'} → ${toQuery || 'Any'}.`
                  : 'No ferries matching your search criteria.'}
            </p>
            <button
              onClick={resetAllFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-sm font-semibold shadow-md shadow-teal-500/25 hover:shadow-teal-500/40 hover:scale-105 transition-all cursor-pointer"
            >
              Clear Search &amp; Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visible.map((route, i) => (
              <RouteCard key={route.id} route={route} index={i} selectedDate={selectedDate} />
            ))}
          </div>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mt-14 card p-6 bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20"
      >
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Important Information</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            'Arrive at the port 30 minutes before departure',
            'Carry valid ID proof and booking confirmation',
            'Schedule may change due to weather conditions',
            'Online booking recommended during peak season',
          ].map((info) => (
            <div key={info} className="flex items-start gap-2.5">
              <FaCheckCircle className="text-teal-500 mt-0.5 flex-shrink-0 text-sm" />
              <span className="text-sm text-gray-700 dark:text-gray-300">{info}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
