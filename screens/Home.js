import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Animated,
  PanResponder,
  Dimensions,
  ScrollView,
  Platform,
  StatusBar,
  TouchableWithoutFeedback,
  Image,
} from 'react-native';
import MapView, { Marker, Polyline, Callout, AnimatedRegion } from 'react-native-maps';
const AnimatedMarker = Animated.createAnimatedComponent(Marker);
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import routingService from '../services/routingService';
import * as searchService from '../services/searchService';
import stopService from '../services/stopService';
import useLocationTracking from '../hooks/useLocationTracking';
import SearchBar from '../components/SearchBar';
import RouteInfoCard from '../components/RouteInfoCard';
import TransportMarker from '../components/TransportMarker';
import FloatingButtons from '../components/FloatingButtons';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, ActivityIndicator, TextInput } from 'react-native';

// OpenRouteService API key (set securely in production)
const ORS_API_KEY = 'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjkzNTYxZTMyYjE4NzQ5OWE5MWJmYTc2YWQ0Zjg1NTgzIiwiaCI6Im11cm11cjY0In0='; // provide your OpenRouteService API key here
const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

// Drawer width
const DRAWER_WIDTH = SCREEN_WIDTH * 0.78;

const NAV_BAR_HEIGHT = Platform.OS === 'android'
  ? SCREEN_HEIGHT - (StatusBar.currentHeight || 0) - Dimensions.get('window').height + 80
  : 34;

const SNAP_BOTTOM = 200;
const SNAP_MID   = 440;
const SNAP_TOP   = SCREEN_HEIGHT * 0.82;

const NEARBY_STOPS = [
  { id: '1', name: 'Posta ya Jiji Bus Stop',     type: 'bus',    time: '2 min',  distance: '120 m',  icon: 'bus-outline' },
  { id: '2', name: 'Kivukoni Ferry Terminal',    type: 'ferry',  time: '8 min',  distance: '650 m',  icon: 'boat-outline' },
  { id: '3', name: 'Kariakoo Daladala Stand',    type: 'bus',    time: '5 min',  distance: '400 m',  icon: 'bus-outline' },
  { id: '4', name: 'Magomeni BRT Station',       type: 'brt',    time: '12 min', distance: '1.1 km', icon: 'train-outline' },
  { id: '5', name: 'Msimbazi Street Stop',       type: 'bus',    time: '3 min',  distance: '230 m',  icon: 'bus-outline' },
  { id: '6', name: 'Dar es Salaam Central BRT',  type: 'brt',    time: '7 min',  distance: '580 m',  icon: 'train-outline' },
];

const TYPE_COLORS = {
  bus:   { bg: '#e8f5e9', text: '#2e7d32', dot: '#43a047' },
  ferry: { bg: '#e3f2fd', text: '#1565c0', dot: '#1e88e5' },
  brt:   { bg: '#fff3e0', text: '#e65100', dot: '#fb8c00' },
};

// ─── Nav Menu Items ───────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { label: 'Home',         icon: 'home-outline',            active: true  },
  { label: 'My Routes',   icon: 'navigate-outline',        active: false },
  { label: 'Saved Stops', icon: 'bookmark-outline',        active: false },
  { label: 'Trip History',icon: 'time-outline',            active: false },
  { label: 'Alerts',      icon: 'notifications-outline',   active: false },
  { label: 'Settings',    icon: 'settings-outline',        active: false },
];

const NAV_BOTTOM = [
  { label: 'Help & Support', icon: 'help-circle-outline' },
  { label: 'Log Out',        icon: 'log-out-outline'      },
];

// ─── Side Drawer ──────────────────────────────────────────────────────────────
function SideDrawer({ navigation, isOpen, onClose, handleLogout, userName = 'User', userEmail = 'user@example.com' }) {
  const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const [activeItem, setActiveItem] = useState('Home');
  const routeMap = {
    Home: 'HomeMain',
    'My Routes': 'MyRoutes',
    'Saved Stops': 'SavedStops',
    'Trip History': 'TripHistory',
    Alerts: 'Alerts',
    Settings: 'Settings',
  };

  // Extract initials from userName
  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const userInitials = getInitials(userName);


  useEffect(() => {
    if (isOpen) {
      Animated.parallel([
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
          damping: 20,
          stiffness: 180,
          mass: 0.9,
        }),
        Animated.timing(overlayOpacity, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(translateX, {
          toValue: -DRAWER_WIDTH,
          useNativeDriver: true,
          damping: 22,
          stiffness: 200,
          mass: 0.8,
        }),
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isOpen]);

  if (!isOpen && !isOpen) {
    // Still render but hidden so animation can play in reverse
  }

  return (
    <>
      {/* Dim overlay */}
      <Animated.View
        pointerEvents={isOpen ? 'auto' : 'none'}
        style={[styles.overlay, { opacity: overlayOpacity }]}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={{ flex: 1 }} />
        </TouchableWithoutFeedback>
      </Animated.View>

      {/* Drawer panel */}
      <Animated.View style={[styles.drawer, { transform: [{ translateX }] }]}>
        {/* Header */}
        <View style={styles.drawerHeader}>
          <View style={styles.drawerAvatarRow}>
            <View style={styles.drawerAvatar}>
              <Text style={styles.drawerAvatarText}>{userInitials}</Text>
            </View>
            <TouchableOpacity style={styles.drawerCloseBtn} onPress={onClose}>
              <Ionicons name="close" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.drawerUserName}>{userName}</Text>
          <Text style={styles.drawerUserEmail}>{userEmail}</Text>

          {/* Stats row */}
          <View style={styles.drawerStatsRow}>
            <View style={styles.drawerStat}>
              <Text style={styles.drawerStatNum}>42</Text>
              <Text style={styles.drawerStatLabel}>Trips</Text>
            </View>
            <View style={styles.drawerStatDivider} />
            <View style={styles.drawerStat}>
              <Text style={styles.drawerStatNum}>8</Text>
              <Text style={styles.drawerStatLabel}>Saved</Text>
            </View>
            <View style={styles.drawerStatDivider} />
            <View style={styles.drawerStat}>
              <Text style={styles.drawerStatNum}>3</Text>
              <Text style={styles.drawerStatLabel}>Alerts</Text>
            </View>
          </View>
        </View>

        {/* Main nav items */}
        <ScrollView style={styles.drawerNav} showsVerticalScrollIndicator={false}>
          <Text style={styles.drawerSectionLabel}>MENU</Text>
          {NAV_ITEMS.map((item) => {
            const isActive = activeItem === item.label;
            return (
              <TouchableOpacity
                key={item.label}
                style={[styles.navItem, isActive && styles.navItemActive]}
                onPress={() => {
                  setActiveItem(item.label);
                  onClose();
                  const target = routeMap[item.label];
                  if (target) navigation.navigate(target);
                }}
                activeOpacity={0.7}
              >
                <View style={[styles.navIconBox, isActive && styles.navIconBoxActive]}>
                  <Ionicons
                    name={item.icon}
                    size={20}
                    color={isActive ? '#0b5d3f' : '#666'}
                  />
                </View>
                <Text style={[styles.navLabel, isActive && styles.navLabelActive]}>
                  {item.label}
                </Text>
                {isActive && <View style={styles.navActiveBar} />}
              </TouchableOpacity>
            );
          })}

          <View style={styles.drawerDivider} />

          <Text style={styles.drawerSectionLabel}>SUPPORT</Text>
            {NAV_BOTTOM.map((item) => (
              <TouchableOpacity
                key={item.label}
                style={styles.navItem}
                activeOpacity={0.7}
                onPress={() => {
                  if (item.label === 'Log Out') {
                    handleLogout();
                  }
                }}
              >
              <View style={styles.navIconBox}>
                <Ionicons name={item.icon} size={20} color="#666" />
              </View>
              <Text style={styles.navLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}

          <View style={{ height: 40 }} />
        </ScrollView>

        {/* Footer */}
        <View style={styles.drawerFooter}>
          <Text style={styles.drawerFooterText}>SAFARI X v1.0.0</Text>
          <Text style={styles.drawerFooterSub}>Dar es Salaam Urban Transport</Text>
        </View>
      </Animated.View>
    </>
  );
}

// ─── Bottom Sheet ─────────────────────────────────────────────────────────────
function BottomSheet() {
  const NAV_PAD = Platform.OS === 'android' ? 64 : 44;
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT - SNAP_MID)).current;
  const lastY      = useRef(SCREEN_HEIGHT - SNAP_MID);
  const [snapLabel, setSnapLabel] = useState('mid');

  const snapTo = (snapPx, label) => {
    const toValue = SCREEN_HEIGHT - snapPx;
    lastY.current = toValue;
    setSnapLabel(label);
    Animated.spring(translateY, {
      toValue,
      useNativeDriver: true,
      damping: 22,
      stiffness: 200,
      mass: 0.8,
    }).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 5,
      onPanResponderGrant: () => {
        translateY.setOffset(lastY.current);
        translateY.setValue(0);
      },
      onPanResponderMove: (_, g) => {
        const next = lastY.current + g.dy;
        const minY = SCREEN_HEIGHT - SNAP_TOP;
        const maxY = SCREEN_HEIGHT - SNAP_BOTTOM;
        if (next >= minY && next <= maxY) {
          translateY.setValue(g.dy);
        }
      },
      onPanResponderRelease: (_, g) => {
        translateY.flattenOffset();
        const currentY = lastY.current + g.dy;
        const velocity  = g.vy;

        let target, label;
        if (velocity < -0.5 || currentY < SCREEN_HEIGHT - (SNAP_MID + SNAP_TOP) / 2) {
          target = SNAP_TOP;   label = 'top';
        } else if (velocity > 0.5 || currentY > SCREEN_HEIGHT - (SNAP_BOTTOM + SNAP_MID) / 2) {
          target = SNAP_BOTTOM; label = 'bottom';
        } else {
          target = SNAP_MID;   label = 'mid';
        }

        lastY.current = SCREEN_HEIGHT - target;
        setSnapLabel(label);

        Animated.spring(translateY, {
          toValue: SCREEN_HEIGHT - target,
          useNativeDriver: true,
          damping: 22,
          stiffness: 200,
          mass: 0.8,
          velocity: g.vy * 0.5,
        }).start();
      },
    })
  ).current;

  const sheetHeight = SNAP_TOP + 30;

  return (
    <Animated.View
      style={[styles.sheet, { height: sheetHeight, transform: [{ translateY }] }]}
    >
      <View style={{ flex: 1, paddingBottom: NAV_PAD }}>
        <View {...panResponder.panHandlers} style={styles.handleArea}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>Nearby Transport</Text>
          <Text style={styles.sheetSub}>Dar es Salaam stops & terminals</Text>
        </View>

        <ScrollView
          style={styles.scrollArea}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
          contentContainerStyle={{ paddingBottom: NAV_PAD + 20 }}
        >
          <View style={styles.chipRow}>
            {['All', 'Bus', 'BRT', 'Ferry'].map((c) => (
              <TouchableOpacity key={c} style={[styles.chip, c === 'All' && styles.chipSelected]}>
                <Text style={[styles.chipText, c === 'All' && styles.chipTextSelected]}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {NEARBY_STOPS.map((stop) => {
            const colors = TYPE_COLORS[stop.type];
            return (
              <TouchableOpacity key={stop.id} style={styles.stopCard} activeOpacity={0.75}>
                <View style={[styles.stopIconBox, { backgroundColor: colors.bg }]}>
                  <Ionicons name={stop.icon} size={22} color={colors.text} />
                </View>
                <View style={styles.stopInfo}>
                  <Text style={styles.stopName} numberOfLines={1}>{stop.name}</Text>
                  <View style={styles.stopMeta}>
                    <View style={[styles.typeDot, { backgroundColor: colors.dot }]} />
                    <Text style={[styles.stopType, { color: colors.text }]}>
                      {stop.type.toUpperCase()}
                    </Text>
                    <Text style={styles.stopDistance}>· {stop.distance}</Text>
                  </View>
                </View>
                <View style={styles.timeBadge}>
                  <Ionicons name="time-outline" size={11} color="#0b5d3f" />
                  <Text style={styles.timeText}>{stop.time}</Text>
                </View>
              </TouchableOpacity>
            );
          })}

          <View style={{ height: 24 }} />
        </ScrollView>

        <View style={styles.bottomSafeArea}>
          <View />
        </View>
      </View>
    </Animated.View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function MapScreen({ navigation }) {
  const initialRegion = { latitude: -6.7924, longitude: 39.2083, latitudeDelta: 0.08, longitudeDelta: 0.08 };
  const { location: trackedLocation, error: locationError, lastPosRef } = useLocationTracking({ distanceInterval: 5, timeInterval: 3000 });
  const [location, setLocation] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [destination, setDestination] = useState(null); // { latitude, longitude, name }
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [distanceKm, setDistanceKm] = useState(null);
  const [durationMin, setDurationMin] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userName, setUserName] = useState('User');
  const [userEmail, setUserEmail] = useState('user@example.com');
  const [busStops, setBusStops] = useState([
    { id: '1', name: 'Posta ya Jiji', latitude: -6.816, longitude: 39.286 },
    { id: '2', name: 'Kariakoo', latitude: -6.817, longitude: 39.275 },
    { id: '3', name: 'Ubungo Bus Terminal', latitude: -6.784, longitude: 39.206 },
  ]);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const mapRef = useRef(null);
  const markerAnim = useRef(new AnimatedRegion({ latitude: initialRegion.latitude, longitude: initialRegion.longitude, latitudeDelta: 0, longitudeDelta: 0 })).current;

  // Animate hamburger → X icon lines
  const topLineRotate    = useRef(new Animated.Value(0)).current;
  const midLineOpacity   = useRef(new Animated.Value(1)).current;
  const bottomLineRotate = useRef(new Animated.Value(0)).current;
  const topLineY         = useRef(new Animated.Value(0)).current;
  const bottomLineY      = useRef(new Animated.Value(0)).current;

  const animateHamburger = (open) => {
    Animated.parallel([
      Animated.timing(topLineRotate,    { toValue: open ? 1 : 0, duration: 260, useNativeDriver: true }),
      Animated.timing(midLineOpacity,   { toValue: open ? 0 : 1, duration: 200, useNativeDriver: true }),
      Animated.timing(bottomLineRotate, { toValue: open ? 1 : 0, duration: 260, useNativeDriver: true }),
      Animated.timing(topLineY,         { toValue: open ? 7 : 0, duration: 260, useNativeDriver: true }),
      Animated.timing(bottomLineY,      { toValue: open ? -7 : 0, duration: 260, useNativeDriver: true }),
    ]).start();
  };

  const toggleDrawer = () => {
    const next = !drawerOpen;
    setDrawerOpen(next);
    animateHamburger(next);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    animateHamburger(false);
  };

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      let currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation.coords);
      mapRef.current?.animateToRegion({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    })();
  }, []);

  // Search helpers (Nominatim)
  const searchTimeout = useRef(null);
  const handleSearchChange = (text) => {
    console.log('search input', text);
    setSearchText(text);
    setDestination(null);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (!text || text.length < 2) {
      setSuggestions([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    searchTimeout.current = setTimeout(async () => {
      try {
        const results = await searchService.searchLocation(text, 6);
        console.log('search results', results);
        setSuggestions(results || []);
      } catch (err) {
        console.log('Nominatim error', err);
        setSuggestions([]);
      }
      setSearching(false);
    }, 450);
  };

  const selectSuggestion = async (s) => {
    const coords = { latitude: parseFloat(s.lat), longitude: parseFloat(s.lon) };
    setDestination({ ...coords, name: s.display_name });
    setSearchText(s.display_name);
    setSuggestions([]);
    mapRef.current?.animateToRegion({ ...coords, latitudeDelta: 0.01, longitudeDelta: 0.01 });
    const start = trackedLocation || location;
    if (start) await fetchRouteThrottled(start, coords);
  };

  // OpenRouteService routing
  // routing with throttling and distance check
  const lastRouteUpdateRef = useRef(0);
  const lastKnownRoutePositionRef = useRef(null);
  const ROUTE_THROTTLE_MS = 30000;
  const ROUTE_MOVE_THRESHOLD_M = 50;

  const metersBetween = (a, b) => {
    if (!a || !b) return Infinity;
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371000; // meters
    const dLat = toRad(b.latitude - a.latitude);
    const dLon = toRad(b.longitude - a.longitude);
    const lat1 = toRad(a.latitude);
    const lat2 = toRad(b.latitude);
    const sinDLat = Math.sin(dLat / 2);
    const sinDLon = Math.sin(dLon / 2);
    const aHarv = sinDLat * sinDLat + sinDLon * sinDLon * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(aHarv), Math.sqrt(1 - aHarv));
    return R * c;
  };

  const fetchRouteThrottled = async (from, to) => {
    const now = Date.now();
    if (!from || !to) return;
    const lastTime = lastRouteUpdateRef.current || 0;
    const lastPos = lastKnownRoutePositionRef.current;
    const moved = lastPos ? metersBetween(lastPos, from) : Infinity;
    if (now - lastTime < ROUTE_THROTTLE_MS && moved < ROUTE_MOVE_THRESHOLD_M) {
      return; // skip
    }
    lastRouteUpdateRef.current = now;
    lastKnownRoutePositionRef.current = from;
    setLoadingRoute(true);
    try {
      const result = await routingService.getRoute(from, to, ORS_API_KEY);
      setRouteCoordinates(result.coordinates || []);
      setDistanceKm(result.distanceKm);
      setDurationMin(result.durationMin);
      setTimeout(() => {
        try { mapRef.current?.fitToCoordinates(result.coordinates, { edgePadding: { top: 120, right: 40, bottom: 220, left: 40 }, animated: true }); } catch (e) {}
      }, 200);
    } catch (err) {
      console.log('Route error', err);
      Alert.alert('Route error', err.message || 'Could not fetch route.');
    }
    setLoadingRoute(false);
  };

  // Live location tracking
  // update location from hook and animate marker
  useEffect(() => {
    if (trackedLocation) {
      setLocation(trackedLocation);
      try {
        markerAnim.timing({ latitude: trackedLocation.latitude, longitude: trackedLocation.longitude, duration: 800 }).start();
      } catch (e) { markerAnim.setValue({ latitude: trackedLocation.latitude, longitude: trackedLocation.longitude }); }
      if (destination) fetchRouteThrottled(trackedLocation, { latitude: destination.latitude, longitude: destination.longitude });
    }
  }, [trackedLocation, destination]);

  useEffect(() => {
    (async () => {
      try {
        const userJson = await AsyncStorage.getItem('user');
        if (userJson) {
          const user = JSON.parse(userJson);
          const fullName = user.firstName && user.lastName 
            ? `${user.firstName} ${user.lastName}`
            : user.firstName || user.name || 'User';
          setUserName(fullName);
          setUserEmail(user.email || 'user@example.com');
        }
        // load stops from service
        try {
          const stops = await stopService.fetchStops();
          setBusStops(stops);
        } catch (e) { console.log('stopService error', e); }
      } catch (error) {
        console.log('Error fetching user data:', error);
      }
    })();
  }, []);

  const topLineStyle = {
    transform: [
      { translateY: topLineY },
      {
        rotate: topLineRotate.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '45deg'],
        }),
      },
    ],
  };

  const bottomLineStyle = {
    transform: [
      { translateY: bottomLineY },
      {
        rotate: bottomLineRotate.interpolate({
          inputRange: [0, 1],
          outputRange: ['0deg', '-45deg'],
        }),
      },
    ],
  };

  const handleLogout = () => {
  Alert.alert(
    'Logout',
    'Are you sure you want to logout?',
    [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await AsyncStorage.clear();

            navigation.replace('Login');
          } catch (error) {
            console.log(error);
          }
        },
      },
    ],
  );
  };

  return (
    <View style={styles.container}>
      {/* Map */}
      <MapView
        ref={mapRef}
        style={styles.map}
        showsUserLocation={true}
        followsUserLocation={false}
        initialRegion={{
          latitude: -6.7924,
          longitude: 39.2083,
          latitudeDelta: 0.08,
          longitudeDelta: 0.08,
        }}
      >
        {/* Route polyline */}
        {routeCoordinates.length > 0 && (
          <Polyline coordinates={routeCoordinates} strokeWidth={4} strokeColor="#0b5d3f" />
        )}

        {/* Destination marker */}
        {destination && (
          <Marker coordinate={{ latitude: destination.latitude, longitude: destination.longitude }} pinColor="#e74c3c">
            <Callout><Text numberOfLines={1}>{destination.name}</Text></Callout>
          </Marker>
        )}

        {/* Bus stop markers */}
        {busStops.map((s) => (
          <TransportMarker key={s.id} stop={s} />
        ))}

        {/* Animated current location marker */}
        {location && (
          <AnimatedMarker coordinate={markerAnim} anchor={{ x: 0.5, y: 0.5 }}>
            <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: '#0b5d3f', borderWidth: 2, borderColor: '#fff' }} />
          </AnimatedMarker>
        )}
      </MapView>

      {/* Route info card */}
      {routeCoordinates.length > 0 && (
        <View style={styles.routeInfoCard} pointerEvents="box-none">
          {loadingRoute ? (
            <ActivityIndicator color="#0b5d3f" />
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View>
                <Text style={styles.routeInfoText}>{distanceKm} km</Text>
                <Text style={styles.routeInfoSub}>{durationMin} min</Text>
              </View>
              <TouchableOpacity style={styles.clearRouteBtn} onPress={() => { setRouteCoordinates([]); setDestination(null); setDistanceKm(null); setDurationMin(null); }}>
                <Text style={{ color: '#fff', fontWeight: '700' }}>Clear</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Top bar */}
      <View style={styles.topBar}>
        {/* Animated hamburger button */}
        <TouchableOpacity onPress={toggleDrawer} style={styles.hamburgerBtn} activeOpacity={0.7}>
          <Animated.View style={[styles.hamburgerLine, topLineStyle]} />
          <Animated.View style={[styles.hamburgerLine, { opacity: midLineOpacity }]} />
          <Animated.View style={[styles.hamburgerLine, bottomLineStyle]} />
        </TouchableOpacity>

        <Text style={styles.logoText}>SAFARI X</Text>
        <TouchableOpacity style={styles.bellContainer}>
          <Ionicons name="notifications" size={26} color="#111" />
          <View style={styles.redDot} />
        </TouchableOpacity>
      </View>

      {/* Search bar (component) */}
      <View style={styles.searchWrapper} pointerEvents="box-none">
        <SearchBar
          value={searchText}
          onChangeText={handleSearchChange}
          suggestions={suggestions}
          loading={searching}
          onSelect={selectSuggestion}
          onClear={() => handleSearchChange('')}
          onUseCurrentLocation={async () => {
            const cur = trackedLocation || location;
            if (cur) {
              mapRef.current?.animateToRegion({ ...cur, latitudeDelta: 0.01, longitudeDelta: 0.01 });
            }
          }}
        />
      </View>

      {/* Draggable Bottom Sheet */}
      <BottomSheet />

      {/* Side Drawer — rendered last so it sits on top of everything */}
      <SideDrawer
        navigation={navigation}
        isOpen={drawerOpen}
        onClose={closeDrawer}
        handleLogout={handleLogout}
        userName={userName}
        userEmail={userEmail}
      />

      <View style={[styles.safeAreaFill, { height: Platform.OS === 'android' ? 48 : 34 }]} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width: '100%', height: '100%' },

  // ── Top bar ──────────────────────────────────────────────────────────────────
  topBar: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 100,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 40,
    backgroundColor: '#fff',
    elevation: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 4,
    zIndex: 100,
  },
  logoText: { fontSize: 24, fontWeight: '800', color: '#0b5d3f', letterSpacing: 1 },
  bellContainer: { position: 'relative' },
  redDot: {
    position: 'absolute', top: 2, right: 1,
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: 'red', borderWidth: 1.5, borderColor: '#fff',
  },

  // ── Animated hamburger ────────────────────────────────────────────────────
  hamburgerBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
  },
  hamburgerLine: {
    width: 24,
    height: 2.5,
    backgroundColor: '#222',
    borderRadius: 2,
  },

  // ── Search ────────────────────────────────────────────────────────────────
  searchWrapper: {
    position: 'absolute', top: 110, left: 20, right: 20,
    zIndex: 0, elevation: 9999,
    backgroundColor: '#fff', borderRadius: 50,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12, shadowRadius: 6,
  },
  searchIconWrapper: {
    paddingLeft: 14, paddingRight: 6,
    justifyContent: 'center', alignItems: 'center',
  },

  // ── Side Drawer ───────────────────────────────────────────────────────────
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    zIndex: 800,
  },
  drawer: {
    position: 'absolute',
    top: 0, bottom: 0, left: 0,
    width: DRAWER_WIDTH,
    backgroundColor: '#fff',
    zIndex: 900,
    shadowColor: '#000',
    shadowOffset: { width: 6, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 24,
    borderTopRightRadius: 24,
    borderBottomRightRadius: 24,
    overflow: 'hidden',
  },
  drawerHeader: {
    backgroundColor: '#0b5d3f',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 20 : 56,
    paddingBottom: 24,
    paddingHorizontal: 22,
  },
  drawerAvatarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  drawerAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawerAvatarText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 1,
  },
  drawerCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  drawerUserName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.3,
  },
  drawerUserEmail: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
    marginBottom: 20,
  },
  drawerStatsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 14,
    paddingVertical: 12,
  },
  drawerStat: {
    flex: 1,
    alignItems: 'center',
  },
  drawerStatNum: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
  },
  drawerStatLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 2,
    fontWeight: '600',
  },
  drawerStatDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 4,
  },

  // ── Drawer nav ────────────────────────────────────────────────────────────
  drawerNav: {
    flex: 1,
    paddingTop: 12,
    paddingHorizontal: 14,
  },
  drawerSectionLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#bbb',
    letterSpacing: 1.5,
    marginLeft: 8,
    marginTop: 10,
    marginBottom: 6,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginBottom: 2,
    position: 'relative',
    overflow: 'hidden',
  },
  navItemActive: {
    backgroundColor: '#e8f5e9',
  },
  navIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  navIconBoxActive: {
    backgroundColor: '#c8e6c9',
  },
  navLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#444',
    flex: 1,
  },
  navLabelActive: {
    color: '#0b5d3f',
    fontWeight: '700',
  },
  navActiveBar: {
    position: 'absolute',
    right: 0,
    top: '20%',
    bottom: '20%',
    width: 4,
    borderRadius: 2,
    backgroundColor: '#0b5d3f',
  },
  drawerDivider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 10,
    marginHorizontal: 8,
  },
  drawerFooter: {
    paddingHorizontal: 22,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    alignItems: 'center',
  },
  drawerFooterText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0b5d3f',
    letterSpacing: 0.5,
  },
  drawerFooterSub: {
    fontSize: 11,
    color: '#bbb',
    marginTop: 2,
  },

  // ── Bottom Sheet ──────────────────────────────────────────────────────────
  sheet: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 20,
    zIndex: 500,
  },
  handleArea: {
    alignItems: 'center',
    paddingTop: 14,
    paddingBottom: 10,
    paddingHorizontal: 20,
    backgroundColor: 'white',
  },
  bottomSafeArea: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 14,
    paddingHorizontal: 20,
    backgroundColor: 'white',
    bottom: 40,
    height: 100,
  },
  handle: {
    width: 40, height: 5,
    borderRadius: 3,
    backgroundColor: '#ddd',
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111',
    letterSpacing: 0.2,
  },
  sheetSub: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  scrollArea: {
    flex: 1,
    paddingHorizontal: 16,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 14,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e8e8e8',
  },
  chipSelected: { backgroundColor: '#0b5d3f', borderColor: '#0b5d3f' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#666' },
  chipTextSelected: { color: '#fff' },
  stopCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  stopIconBox: {
    width: 46, height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stopInfo: { flex: 1, marginRight: 8 },
  stopName: { fontSize: 14, fontWeight: '700', color: '#111', marginBottom: 4 },
  stopMeta: { flexDirection: 'row', alignItems: 'center' },
  typeDot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
  stopType: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, marginRight: 4 },
  stopDistance: { fontSize: 11, color: '#aaa' },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  timeText: { fontSize: 12, fontWeight: '700', color: '#0b5d3f' },
  safeAreaFill: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    width: '100%',
    backgroundColor: '#fff',
    zIndex: 100,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffcfc',
    borderColor: '#b7b7b7',
    borderWidth: 1,
    borderRadius: 50,
    height: 45,
    paddingHorizontal: 8,
  },
  searchTextInput: {
    flex: 1,
    height: 40,
    fontSize: 15,
    color: '#020202',
    paddingLeft: 8,
  },
  suggestionsList: {
    backgroundColor: '#fff',
    marginTop: 8,
    borderRadius: 12,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    maxHeight: 220,
    paddingVertical: 6,
  },
  suggestionItem: { paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  suggestionText: { fontSize: 14, color: '#222' },
  routeInfoCard: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 160,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    zIndex: 950,
    alignItems: 'center',
  },
  routeInfoText: { fontSize: 16, fontWeight: '800', color: '#0b5d3f' },
  routeInfoSub: { fontSize: 12, color: '#444' },
  clearRouteBtn: { backgroundColor: '#0b5d3f', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
});