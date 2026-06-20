// services/stopService.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const STOPS_CACHE_KEY = 'safarix:stops';

async function fetchStopsRemote() {
  // Placeholder: replace with real endpoint when available.
  // For now return hardcoded stops
  return [
    { id: '1', name: 'Posta ya Jiji', type: 'bus', latitude: -6.816, longitude: 39.286 },
    { id: '2', name: 'Kariakoo', type: 'bus', latitude: -6.817, longitude: 39.275 },
    { id: '3', name: 'Ubungo Bus Terminal', type: 'brt', latitude: -6.784, longitude: 39.206 },
  ];
}

export async function fetchStops() {
  try {
    const stops = await fetchStopsRemote();
    await AsyncStorage.setItem(STOPS_CACHE_KEY, JSON.stringify(stops));
    return stops;
  } catch (err) {
    // fallback to cache
    const raw = await AsyncStorage.getItem(STOPS_CACHE_KEY);
    if (raw) return JSON.parse(raw);
    throw err;
  }
}

export default { fetchStops };
