import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, StatusBar, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Polyline, Marker, PROVIDER_GOOGLE } from 'react-native-maps';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ROUTES = [
  {
    id: '1',
    name: 'Home → Office',
    from: 'Sinza Mori',
    to: 'Posta CBD',
    type: 'brt',
    duration: '38 min',
    distance: '11.2 km',
    stops: 5,
    fare: 'TZS 500',
    lastUsed: 'Today',
    active: true,
    coords: [
      { latitude: -6.7700, longitude: 39.2300 },
      { latitude: -6.7800, longitude: 39.2200 },
      { latitude: -6.7924, longitude: 39.2083 },
    ],
  },
  {
    id: '2',
    name: 'Home → Market',
    from: 'Sinza Mori',
    to: 'Kariakoo Market',
    type: 'bus',
    duration: '25 min',
    distance: '7.8 km',
    stops: 3,
    fare: 'TZS 400',
    lastUsed: 'Yesterday',
    active: false,
    coords: [
      { latitude: -6.7700, longitude: 39.2300 },
      { latitude: -6.8000, longitude: 39.2100 },
      { latitude: -6.8108, longitude: 39.2086 },
    ],
  },
  {
    id: '3',
    name: 'Office → Ferry',
    from: 'Posta CBD',
    to: 'Kivukoni Terminal',
    type: 'ferry',
    duration: '15 min',
    distance: '2.1 km',
    stops: 2,
    fare: 'TZS 1,000',
    lastUsed: '3 days ago',
    active: false,
    coords: [
      { latitude: -6.7924, longitude: 39.2083 },
      { latitude: -6.8210, longitude: 39.2900 },
    ],
  },
];

const TYPE_CONFIG = {
  brt:   { color: '#e65100', bg: '#fff3e0', icon: 'train-outline',  label: 'BRT' },
  bus:   { color: '#2e7d32', bg: '#e8f5e9', icon: 'bus-outline',    label: 'Bus' },
  ferry: { color: '#1565c0', bg: '#e3f2fd', icon: 'boat-outline',   label: 'Ferry' },
};

function RouteCard({ route, onPress, selected }) {
  const cfg = TYPE_CONFIG[route.type];
  return (
    <TouchableOpacity
      style={[styles.card, selected && styles.cardSelected]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.typeChip, { backgroundColor: cfg.bg }]}>
          <Ionicons name={cfg.icon} size={14} color={cfg.color} />
          <Text style={[styles.typeChipText, { color: cfg.color }]}>{cfg.label}</Text>
        </View>
        {route.active && (
          <View style={styles.activeBadge}>
            <View style={styles.activeDot} />
            <Text style={styles.activeBadgeText}>Active</Text>
          </View>
        )}
        <Text style={styles.lastUsed}>{route.lastUsed}</Text>
      </View>

      <Text style={styles.routeName}>{route.name}</Text>

      <View style={styles.routeEndpoints}>
        <View style={styles.endpoint}>
          <View style={[styles.endpointDot, { backgroundColor: '#0b5d3f' }]} />
          <Text style={styles.endpointText}>{route.from}</Text>
        </View>
        <View style={styles.routeLine} />
        <View style={styles.endpoint}>
          <View style={[styles.endpointDot, { backgroundColor: '#e74c3c' }]} />
          <Text style={styles.endpointText}>{route.to}</Text>
        </View>
      </View>

      <View style={styles.cardStats}>
        <View style={styles.stat}>
          <Ionicons name="time-outline" size={13} color="#0b5d3f" />
          <Text style={styles.statText}>{route.duration}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Ionicons name="navigate-outline" size={13} color="#0b5d3f" />
          <Text style={styles.statText}>{route.distance}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Ionicons name="ellipsis-horizontal-outline" size={13} color="#0b5d3f" />
          <Text style={styles.statText}>{route.stops} stops</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Ionicons name="cash-outline" size={13} color="#0b5d3f" />
          <Text style={styles.statText}>{route.fare}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function MyRoutesScreen({ navigation }) {
  const [selectedRoute, setSelectedRoute] = useState(ROUTES[0]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#111" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Routes</Text>
        <TouchableOpacity style={styles.addBtn}>
          <Ionicons name="add" size={24} color="#0b5d3f" />
        </TouchableOpacity>
      </View>

      {/* Mini map preview */}
      <View style={styles.mapPreview}>
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.miniMap}
          region={{
            latitude: selectedRoute.coords[0].latitude,
            longitude: selectedRoute.coords[0].longitude,
            latitudeDelta: 0.08,
            longitudeDelta: 0.08,
          }}
          scrollEnabled={false}
          zoomEnabled={false}
        >
          <Polyline
            coordinates={selectedRoute.coords}
            strokeColor="#0b5d3f"
            strokeWidth={3}
          />
          <Marker coordinate={selectedRoute.coords[0]} pinColor="#0b5d3f" />
          <Marker coordinate={selectedRoute.coords[selectedRoute.coords.length - 1]} pinColor="#e74c3c" />
        </MapView>
        <View style={styles.mapOverlayBadge}>
          <Text style={styles.mapOverlayText}>{selectedRoute.name}</Text>
        </View>
      </View>

      {/* Route cards */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionLabel}>SAVED ROUTES ({ROUTES.length})</Text>
        {ROUTES.map(route => (
          <RouteCard
            key={route.id}
            route={route}
            selected={selectedRoute.id === route.id}
            onPress={() => setSelectedRoute(route)}
          />
        ))}

        <TouchableOpacity style={styles.addRouteBtn}>
          <Ionicons name="add-circle-outline" size={20} color="#0b5d3f" />
          <Text style={styles.addRouteBtnText}>Add new route</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 12 : 56,
    paddingBottom: 14, paddingHorizontal: 20,
    backgroundColor: '#fff',
    elevation: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 4,
  },
  backBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#111', letterSpacing: 0.3 },
  addBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },

  mapPreview: { height: 180, position: 'relative' },
  miniMap: { width: '100%', height: '100%' },
  mapOverlayBadge: {
    position: 'absolute', bottom: 12, left: 16,
    backgroundColor: 'rgba(11,93,63,0.9)', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 6,
  },
  mapOverlayText: { color: '#fff', fontWeight: '700', fontSize: 12 },

  scroll: { flex: 1 },
  sectionLabel: {
    fontSize: 10, fontWeight: '700', color: '#bbb',
    letterSpacing: 1.5, marginBottom: 12,
  },

  card: {
    backgroundColor: '#fff', borderRadius: 18,
    padding: 16, marginBottom: 12,
    borderWidth: 2, borderColor: 'transparent',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardSelected: { borderColor: '#0b5d3f' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 8 },
  typeChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
  },
  typeChipText: { fontSize: 11, fontWeight: '700' },
  activeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#e8f5e9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20,
  },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#43a047' },
  activeBadgeText: { fontSize: 10, fontWeight: '700', color: '#2e7d32' },
  lastUsed: { fontSize: 11, color: '#bbb', marginLeft: 'auto' },

  routeName: { fontSize: 16, fontWeight: '800', color: '#111', marginBottom: 10 },
  routeEndpoints: { marginBottom: 14 },
  endpoint: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 3 },
  endpointDot: { width: 8, height: 8, borderRadius: 4 },
  endpointText: { fontSize: 13, color: '#444', fontWeight: '600' },
  routeLine: {
    width: 2, height: 12, backgroundColor: '#ddd',
    marginLeft: 3, borderRadius: 1,
  },

  cardStats: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f8f9fa', borderRadius: 12, padding: 10 },
  stat: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  statText: { fontSize: 11, fontWeight: '600', color: '#333' },
  statDivider: { width: 1, height: 16, backgroundColor: '#e0e0e0' },

  addRouteBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 16,
    borderWidth: 2, borderColor: '#0b5d3f', borderStyle: 'dashed',
    borderRadius: 18, marginTop: 4,
  },
  addRouteBtnText: { fontSize: 14, fontWeight: '700', color: '#0b5d3f' },
});