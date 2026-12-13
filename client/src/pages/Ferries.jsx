// client/src/pages/Ferries.jsx
// Merged "Ferries" page — one fetch, two views (Schedule / Map), shared filter.

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { FaShip, FaListAlt, FaMapMarkedAlt } from 'react-icons/fa';
import { MdFilterList } from 'react-icons/md';
import axios from 'axios';
import { supabase } from '../lib/supabase';
import { FALLBACK_FERRY_ROUTES, FERRY_FILTERS } from '../components/ferries/ferryConstants';
import ScheduleView from '../components/ferries/ScheduleView';
import RouteMapView from '../components/ferries/RouteMapView';

const Ferries = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toggle, setToggle] = useState('schedule');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    let cancelled = false;
    const fetchRoutes = async () => {
      try {
        const { data: rows } = await axios.get('/api/ship-schedule');
        if (!cancelled) setData(rows);
      } catch {
        if (!cancelled) setData(FALLBACK_FERRY_ROUTES);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchRoutes();

    const channel = supabase
      .channel('public:ship_schedule_client')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ship_schedule' }, () => {
        fetchRoutes();
      })
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredData = useMemo(() => {
    if (filter === 'all') return data;
    return data.filter((r) => (r.route_type ?? 'inter_island') === filter);
  }, [data, filter]);

  return (
    <div className="min-h-screen pt-24 md:pt-28 pb-14 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <div className="flex items-center justify-center gap-3.5 sm:gap-5 mb-4 flex-wrap">
            <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 md:w-[5.25rem] md:h-[5.25rem] rounded-2xl md:rounded-3xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white shadow-lg shadow-teal-500/30 shrink-0">
              <FaShip className="text-3xl sm:text-4xl md:text-5xl" />
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white">
              Sail the <span className="gradient-text"> Emerald Isles</span>
            </h1>
          </div>
          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            From catamarans to jetty crossings, plan every sea leg of your Andaman &amp; Nicobar journey in one place.
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex justify-center mb-6">
          <div className="relative flex bg-gray-100 dark:bg-gray-800 rounded-2xl p-1 gap-1 shadow-inner">
            {[
              { key: 'schedule', Icon: FaListAlt, label: 'Schedule' },
              { key: 'map', Icon: FaMapMarkedAlt, label: 'Map' },
            ].map(({ key, Icon, label }) => {
              const isActive = toggle === key;
              return (
                <button
                  key={key}
                  id={`ferries-tab-${key}`}
                  onClick={() => setToggle(key)}
                  className={`relative z-10 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-colors duration-200 min-h-[44px] min-w-[120px] ${
                    isActive ? 'text-white' : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeFerryViewPill"
                      className="absolute inset-0 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-xl shadow-md shadow-teal-500/30 -z-10"
                      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                    />
                  )}
                  <Icon className="text-base" />
                  {label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {toggle === 'map' && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="flex items-center justify-center flex-wrap gap-2 mb-8">
            <div className="inline-flex items-center gap-1.5 text-gray-400 text-xs font-semibold mr-1">
              <MdFilterList className="text-base" />
              <span className="sm:hidden">Filter:</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {FERRY_FILTERS.map(({ key, label }) => {
                const isActive = filter === key;
                return (
                  <button
                    key={key}
                    onClick={() => setFilter(key)}
                    className={`relative z-10 px-4 py-2 rounded-xl text-sm font-semibold transition-colors duration-200 min-h-[40px] ${
                      isActive ? 'text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:shadow-md'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeFerryFilterPill"
                        className="absolute inset-0 bg-teal-500 rounded-xl shadow-md shadow-teal-500/20 -z-10"
                        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                      />
                    )}
                    {label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="flex gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-gray-700" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-xl mb-4" />
                <div className="flex gap-2">
                  {[...Array(3)].map((_, j) => (
                    <div key={j} className="h-7 w-12 bg-gray-200 dark:bg-gray-700 rounded-lg" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : toggle === 'schedule' ? (
          <ScheduleView routes={data} />
        ) : (
          <RouteMapView routes={filteredData} />
        )}
      </div>
    </div>
  );
};

export default Ferries;
