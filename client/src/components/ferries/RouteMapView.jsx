import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FaClock, FaRuler } from 'react-icons/fa';
import { getStatus, isValidCoord } from './ferryConstants';

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const portIcon = (isIsland = false) =>
  L.divIcon({
    className: '',
    html: `<div style="
      width:14px;height:14px;border-radius:50%;
      background:${isIsland ? '#0d9488' : '#2563eb'};
      border:2.5px solid white;
      box-shadow:0 2px 6px rgba(0,0,0,0.35);
    "></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -10],
  });

const TILE_URL =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const TILE_ATTR =
  'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community';

const MapBoundsFitter = ({ routes }) => {
  const map = useMap();

  useEffect(() => {
    if (!routes || !routes.length) return;
    const pts = routes.flatMap((r) =>
      [
        isValidCoord(r.departure_lat, r.departure_lng) && [
          parseFloat(r.departure_lat),
          parseFloat(r.departure_lng),
        ],
        isValidCoord(r.arrival_lat, r.arrival_lng) && [
          parseFloat(r.arrival_lat),
          parseFloat(r.arrival_lng),
        ],
        ...(Array.isArray(r.waypoints)
          ? r.waypoints.filter((wp) => Array.isArray(wp) && isValidCoord(wp[0], wp[1]))
          : []),
      ].filter(Boolean)
    );

    if (pts.length < 2) return;
    try {
      map.fitBounds(pts, { padding: [48, 48], maxZoom: 11 });
    } catch (_) {
      /* ignore if map not ready */
    }
  }, [routes, map]);

  return null;
};

export default function RouteMapView({ routes }) {
  const [activeRoute, setActiveRoute] = useState(null);

  const ports = useMemo(() => {
    const seen = {};
    (routes || []).forEach((r) => {
      if (isValidCoord(r.departure_lat, r.departure_lng)) {
        seen[r.from] = {
          name: r.from,
          lat: parseFloat(r.departure_lat),
          lng: parseFloat(r.departure_lng),
          type: r.route_type,
        };
      }
      if (isValidCoord(r.arrival_lat, r.arrival_lng)) {
        seen[r.to] = {
          name: r.to,
          lat: parseFloat(r.arrival_lat),
          lng: parseFloat(r.arrival_lng),
          type: r.route_type,
        };
      }
    });
    return Object.values(seen);
  }, [routes]);

  return (
    <div className="space-y-4">
      <div
        className="relative rounded-2xl overflow-hidden shadow-2xl border border-gray-200/50 dark:border-gray-700/50"
        style={{ height: 'clamp(340px, 60vh, 600px)' }}
      >
        <MapContainer center={[13.5, 86.5]} zoom={5} style={{ height: '100%', width: '100%' }} scrollWheelZoom zoomControl>
          <TileLayer url={TILE_URL} attribution={TILE_ATTR} maxZoom={19} />

          {ports.map((p) => (
            <Marker key={p.name} position={[p.lat, p.lng]} icon={portIcon(p.type === 'inter_island')}>
              <Popup className="ferry-popup">
                <strong className="block text-gray-900 text-sm">{p.name}</strong>
                <span className="text-xs text-gray-500 capitalize">
                  {p.type === 'inter_island' ? 'Island port' : 'Mainland port'}
                </span>
              </Popup>
            </Marker>
          ))}

          {routes.map((route) => {
            if (!isValidCoord(route.departure_lat, route.departure_lng) || !isValidCoord(route.arrival_lat, route.arrival_lng)) {
              return null;
            }
            const positions = [
              [parseFloat(route.departure_lat), parseFloat(route.departure_lng)],
              ...(Array.isArray(route.waypoints) ? route.waypoints : []),
              [parseFloat(route.arrival_lat), parseFloat(route.arrival_lng)],
            ];
            const { lineColor } = getStatus(route.status);
            return (
              <Polyline
                key={route.id}
                positions={positions}
                color={lineColor}
                weight={route.id === activeRoute?.id ? 5 : 3}
                opacity={route.id === activeRoute?.id ? 1 : 0.7}
                dashArray="9, 7"
                eventHandlers={{
                  click: () => setActiveRoute((r) => (r?.id === route.id ? null : route)),
                }}
              >
                <Popup>
                  <strong className="text-gray-900 block mb-1">{route.ship_name}</strong>
                  <span className="text-xs text-gray-600 block">
                    {route.from} → {route.to}
                  </span>
                  {route.distance_nm && (
                    <span className="text-xs text-gray-500 block">
                      {route.distance_nm} nm · {route.duration_estimate}
                    </span>
                  )}
                </Popup>
              </Polyline>
            );
          })}

          <MapBoundsFitter routes={routes} />
        </MapContainer>

        <div className="absolute bottom-3 left-3 z-[500] bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-xl px-3 py-2 shadow-lg border border-gray-200/50 dark:border-gray-700/50 space-y-1">
          {[
            { color: '#14b8a6', label: 'On Time' },
            { color: '#f59e0b', label: 'Delayed' },
            { color: '#ef4444', label: 'Cancelled' },
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-1.5">
              <div
                className="w-5 h-0.5 rounded"
                style={{
                  background: color,
                  backgroundImage: `repeating-linear-gradient(to right,${color} 0,${color} 5px,transparent 5px,transparent 9px)`,
                }}
              />
              <span className="text-[10px] font-semibold text-gray-600 dark:text-gray-300">{label}</span>
            </div>
          ))}
          <hr className="border-gray-200 dark:border-gray-700 my-1" />
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-teal-600 border border-white/80" />
            <span className="text-[10px] font-semibold text-gray-600 dark:text-gray-300">Island port</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-blue-600 border border-white/80" />
            <span className="text-[10px] font-semibold text-gray-600 dark:text-gray-300">Mainland port</span>
          </div>
        </div>
      </div>

      {activeRoute && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="card p-5 border-l-4"
          style={{ borderLeftColor: getStatus(activeRoute.status).lineColor }}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="font-bold text-gray-900 dark:text-white">{activeRoute.ship_name}</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {activeRoute.from} → {activeRoute.to}
              </p>
            </div>
            <button onClick={() => setActiveRoute(null)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1">
              ✕
            </button>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            {activeRoute.distance_nm && (
              <span className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                <FaRuler className="text-teal-500" /> {activeRoute.distance_nm} nm
              </span>
            )}
            {activeRoute.duration_estimate && (
              <span className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                <FaClock className="text-teal-500" /> {activeRoute.duration_estimate}
              </span>
            )}
            <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${getStatus(activeRoute.status).bg} ${getStatus(activeRoute.status).text}`}>
              {getStatus(activeRoute.status).label}
            </span>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {routes.map((route) => {
          const { bg, text, label, lineColor } = getStatus(route.status);
          const isActive = activeRoute?.id === route.id;
          return (
            <button
              key={route.id}
              onClick={() => setActiveRoute((r) => (r?.id === route.id ? null : route))}
              className={`text-left p-4 rounded-2xl border-2 transition-all duration-200 ${
                isActive ? 'shadow-lg scale-[1.02]' : 'border-transparent bg-white dark:bg-gray-800 hover:shadow-md hover:scale-[1.01]'
              }`}
              style={isActive ? { borderColor: lineColor } : {}}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-sm text-gray-900 dark:text-white truncate">{route.ship_name}</span>
                <span className={`flex-shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${bg} ${text}`}>{label}</span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {route.from} → {route.to}
              </p>
              {route.distance_nm && (
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  {route.distance_nm} nm · {route.duration_estimate}
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
