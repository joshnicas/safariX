// hooks/useLocationTracking.js
import { useEffect, useRef, useState, useCallback } from 'react';
import * as Location from 'expo-location';
import { Alert, Platform } from 'react-native';

export default function useLocationTracking(opts = {}) {
  const { distanceInterval = 5, timeInterval = 3000 } = opts;
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const watchRef = useRef(null);
  const lastPosRef = useRef(null);

  const start = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('permission-denied');
        Alert.alert('Location permission', 'Location permission is required for Safari X features.');
        return;
      }

      const enabled = await Location.hasServicesEnabledAsync();
      if (!enabled && Platform.OS === 'android') {
        Alert.alert('GPS disabled', 'Please enable GPS/location services for accurate tracking.');
      }

      const sub = await Location.watchPositionAsync({ accuracy: Location.Accuracy.Highest, distanceInterval, timeInterval }, (pos) => {
        if (!pos || !pos.coords) return;
        const coords = pos.coords;
        lastPosRef.current = coords;
        setLocation(coords);
      });
      watchRef.current = sub;
    } catch (err) {
      setError('unavailable');
      console.log('useLocationTracking error', err);
      Alert.alert('Location error', 'Unable to access device location.');
    }
  }, [distanceInterval, timeInterval]);

  const stop = useCallback(() => {
    if (watchRef.current && watchRef.current.remove) watchRef.current.remove();
    watchRef.current = null;
  }, []);

  useEffect(() => {
    start();
    return () => stop();
  }, [start, stop]);

  return { location, error, start, stop, lastPosRef };
}
