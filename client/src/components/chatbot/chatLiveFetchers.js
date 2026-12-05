import axios from 'axios';
import { supabase } from '../../lib/supabase';
import { FALLBACK_HOTELS, FALLBACK_PLACES, FALLBACK_FERRIES } from './chatKnowledgeBase';

export const asyncWithTimeout = (promise, ms = 500) => {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('timeout')), ms);
  });
  return Promise.race([promise.finally(() => clearTimeout(timer)), timeoutPromise]);
};

export async function fetchAllLivePlaces() {
  try {
    return await asyncWithTimeout(
      (async () => {
        if (supabase) {
          const { data, error } = await supabase
            .from('tourist_places')
            .select('name, rating, category, location, description, best_time');
          if (!error && data && data.length > 0) return data;
        }
        const res = await axios.get('/api/tourist-places', { timeout: 400 });
        return res.data?.length > 0 ? res.data : FALLBACK_PLACES;
      })(),
      500
    );
  } catch {
    return FALLBACK_PLACES;
  }
}

export async function fetchAllLiveHotels() {
  try {
    return await asyncWithTimeout(
      (async () => {
        if (supabase) {
          const { data, error } = await supabase
            .from('hotels')
            .select('name, price_per_night, price, rating, location, category, amenities, description');
          if (!error && data && data.length > 0) {
            return data.map((h) => ({ ...h, price: h.price ?? h.price_per_night ?? 4500 }));
          }
        }
        const res = await axios.get('/api/hotels', { timeout: 400 });
        if (res.data?.length > 0) {
          return res.data.map((h) => ({ ...h, price: h.price ?? h.price_per_night ?? 4500 }));
        }
        return FALLBACK_HOTELS;
      })(),
      500
    );
  } catch {
    return FALLBACK_HOTELS;
  }
}

export async function fetchAllLiveFerries() {
  try {
    return await asyncWithTimeout(
      (async () => {
        if (supabase) {
          const { data, error } = await supabase
            .from('ship_schedule')
            .select('ship_name, from, to, from_port, to_port, departure_time, arrival_time, travel_time, price, seats_available, status');
          if (!error && data && data.length > 0) return data;
        }
        const res = await axios.get('/api/ship-schedule', { timeout: 400 });
        return res.data?.length > 0 ? res.data : FALLBACK_FERRIES;
      })(),
      500
    );
  } catch {
    return FALLBACK_FERRIES;
  }
}
