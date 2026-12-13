import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  FaBell,
  FaInfoCircle,
  FaExclamationTriangle,
  FaTimesCircle,
  FaCheckCircle,
  FaClock,
} from 'react-icons/fa';
import { supabase } from '../../lib/supabase';

const PRIORITY_ORDER = {
  danger: 0,
  warning: 1,
  info: 2,
  success: 3,
};

const NOTICE_STYLES = {
  danger: {
    priorityLabel: 'Urgent',
    icon: FaTimesCircle,
    card: 'bg-red-50/85 dark:bg-red-950/40 border-red-200/80 dark:border-red-800/60 border-l-4 border-l-red-500',
    iconColor: 'text-red-600 dark:text-red-400',
    badge: 'bg-red-600 text-white',
    title: 'text-red-950 dark:text-red-100',
    message: 'text-red-900/90 dark:text-red-200/90',
    meta: 'text-red-700/75 dark:text-red-300/75',
    dot: 'bg-red-500',
  },
  warning: {
    priorityLabel: 'Advisory',
    icon: FaExclamationTriangle,
    card: 'bg-amber-50/85 dark:bg-amber-950/35 border-amber-200/80 dark:border-amber-800/60 border-l-4 border-l-amber-500',
    iconColor: 'text-amber-600 dark:text-amber-400',
    badge: 'bg-amber-500 text-white',
    title: 'text-amber-950 dark:text-amber-100',
    message: 'text-amber-900/90 dark:text-amber-200/90',
    meta: 'text-amber-700/75 dark:text-amber-300/75',
    dot: 'bg-amber-500',
  },
  info: {
    priorityLabel: 'Info',
    icon: FaInfoCircle,
    card: 'bg-blue-50/85 dark:bg-blue-950/35 border-blue-200/80 dark:border-blue-800/60 border-l-4 border-l-blue-500',
    iconColor: 'text-blue-600 dark:text-blue-400',
    badge: 'bg-blue-500 text-white',
    title: 'text-blue-950 dark:text-blue-100',
    message: 'text-blue-900/90 dark:text-blue-200/90',
    meta: 'text-blue-700/75 dark:text-blue-300/75',
    dot: 'bg-blue-500',
  },
  success: {
    priorityLabel: 'Update',
    icon: FaCheckCircle,
    card: 'bg-emerald-50/85 dark:bg-emerald-950/35 border-emerald-200/80 dark:border-emerald-800/60 border-l-4 border-l-emerald-500',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    badge: 'bg-emerald-500 text-white',
    title: 'text-emerald-950 dark:text-emerald-100',
    message: 'text-emerald-900/90 dark:text-emerald-200/90',
    meta: 'text-emerald-700/75 dark:text-emerald-300/75',
    dot: 'bg-emerald-500',
  },
};

const isAlertActiveNow = (alert) =>
  Boolean(alert?.active) && (!alert.expires_at || new Date(alert.expires_at) > new Date());

const sortNoticesByPriority = (list) =>
  [...list].sort((a, b) => {
    const pA = PRIORITY_ORDER[a.type] ?? 99;
    const pB = PRIORITY_ORDER[b.type] ?? 99;
    if (pA !== pB) return pA - pB;
    return new Date(b.created_at || 0) - new Date(a.created_at || 0);
  });

const formatNoticeTimestamp = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const NoticePanel = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');

  const fetchNotices = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('alerts')
        .select('id, title, message, type, active, expires_at, created_at')
        .eq('active', true)
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data)) {
        setNotices(sortNoticesByPriority(data.filter(isAlertActiveNow)));
      }
    } catch {
      // Keep UI resilient if public alerts query is offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotices();

    const channel = supabase
      .channel('public:home_notices')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'alerts' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const incoming = payload.new;
            if (isAlertActiveNow(incoming)) {
              setNotices((prev) =>
                sortNoticesByPriority([incoming, ...prev.filter((item) => item.id !== incoming.id)])
              );
            }
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new;
            setNotices((prev) => {
              const remaining = prev.filter((item) => item.id !== updated.id);
              return isAlertActiveNow(updated)
                ? sortNoticesByPriority([updated, ...remaining])
                : remaining;
            });
          } else if (payload.eventType === 'DELETE') {
            setNotices((prev) => prev.filter((item) => item.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchNotices]);

  const filteredNotices = useMemo(() => {
    if (filterType === 'all') return notices;
    return notices.filter((n) => n.type === filterType);
  }, [notices, filterType]);

  const filterChips = [
    { id: 'all', label: `All (${notices.length})` },
    { id: 'danger', label: 'Urgent', dot: 'bg-red-500' },
    { id: 'warning', label: 'Advisory', dot: 'bg-amber-500' },
    { id: 'info', label: 'Info', dot: 'bg-blue-500' },
    { id: 'success', label: 'Updates', dot: 'bg-emerald-500' },
  ];

  return (
    <section className="py-10 sm:py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-[24px] bg-white/95 dark:bg-[#0B111D]/95 backdrop-blur-xl border border-gray-200/80 dark:border-white/10 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.55)]"
        >
          {/* Top gradient accent bar matching portal theme */}
          <div className="h-1 w-full bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500" />

          {/* Header Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-5 sm:px-7 py-4 sm:py-5 border-b border-gray-200/70 dark:border-white/10">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-teal-500/25 flex-shrink-0">
                <FaBell className="text-lg" />
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white leading-tight">
                    Island <span className="gradient-text">Notice Board</span>
                  </h2>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border border-teal-200/70 dark:border-teal-700/50">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
                    Live
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  Harbour bulletins, weather advisories &amp; priority notices from island operations
                </p>
              </div>
            </div>

            {/* Priority Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap pb-1 sm:pb-0 scrollbar-hide">
              {filterChips.map((chip) => {
                const isActive = filterType === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setFilterType(chip.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex-shrink-0 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-sm shadow-teal-500/25'
                        : 'bg-gray-100 dark:bg-gray-800/80 text-gray-600 dark:text-gray-300 hover:bg-gray-200/80 dark:hover:bg-gray-700/80'
                    }`}
                  >
                    {chip.dot && (
                      <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-white' : chip.dot}`} />
                    )}
                    <span>{chip.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="relative min-h-[210px]">
            {/* Scrollable Notices List */}
            <div className="relative z-10 max-h-[300px] sm:max-h-[340px] overflow-y-auto p-4 sm:p-6 space-y-3 [scrollbar-width:thin]">
              {loading ? (
                <div className="space-y-3">
                  {[0, 1].map((idx) => (
                    <div
                      key={idx}
                      className="h-20 rounded-2xl bg-gray-100/80 dark:bg-gray-800/60 animate-pulse border border-gray-200/60 dark:border-gray-700/50"
                    />
                  ))}
                </div>
              ) : filteredNotices.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-10 px-4">
                  <FaCheckCircle className="text-3xl text-teal-500/80 mb-2.5" />
                  <p className="text-sm sm:text-base font-bold text-gray-800 dark:text-gray-100">
                    {notices.length === 0
                      ? 'All Island Operations Running Normally'
                      : 'No notices in this priority category'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-md">
                    {notices.length === 0
                      ? 'New weather advisories, ferry schedule updates, or urgent harbour bulletins posted by administrators will appear here.'
                      : 'Switch filter tabs above to view notices across other priority levels.'}
                  </p>
                </div>
              ) : (
                filteredNotices.map((notice) => {
                  const style = NOTICE_STYLES[notice.type] || NOTICE_STYLES.info;
                  const Icon = style.icon;
                  const dateText = formatNoticeTimestamp(notice.created_at);
                  const expiresText = formatNoticeTimestamp(notice.expires_at);

                  return (
                    <div
                      key={notice.id}
                      role="article"
                      className={`rounded-2xl border px-4 py-3.5 sm:px-5 sm:py-4 shadow-sm backdrop-blur-sm transition-shadow hover:shadow-md ${style.card}`}
                    >
                      <div className="flex items-start gap-3">
                        <Icon className={`text-lg sm:text-xl flex-shrink-0 mt-0.5 ${style.iconColor}`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${style.badge}`}>
                                {style.priorityLabel}
                              </span>
                              {notice.title && (
                                <h3 className={`text-sm sm:text-base font-extrabold leading-snug ${style.title}`}>
                                  {notice.title}
                                </h3>
                              )}
                            </div>

                            {dateText && (
                              <span className={`text-[11px] font-semibold flex-shrink-0 ${style.meta}`}>
                                {dateText}
                              </span>
                            )}
                          </div>

                          <p className={`text-xs sm:text-sm leading-relaxed ${style.message}`}>
                            {notice.message}
                          </p>

                          {expiresText && (
                            <p className={`inline-flex items-center gap-1 text-[11px] font-medium mt-1.5 ${style.meta}`}>
                              <FaClock className="text-[10px]" />
                              Valid until {expiresText}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default NoticePanel;
