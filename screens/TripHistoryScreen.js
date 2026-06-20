import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const TYPE_COLORS = {
  bus:   { bg: '#e8f5e9', text: '#2e7d32', dot: '#43a047', icon: 'bus-outline' },
  ferry: { bg: '#e3f2fd', text: '#1565c0', dot: '#1e88e5', icon: 'boat-outline' },
  brt:   { bg: '#fff3e0', text: '#e65100', dot: '#fb8c00', icon: 'train-outline' },
};

const TRIPS = [
  { id: '1',  date: 'Today',        time: '08:14 AM', from: 'Sinza Mori',        to: 'Posta CBD',          type: 'brt',   fare: 'TZS 500',   duration: '38 min', distance: '11.2 km', status: 'completed' },
  { id: '2',  date: 'Today',        time: '06:55 PM', from: 'Posta CBD',          to: 'Sinza Mori',         type: 'brt',   fare: 'TZS 500',   duration: '42 min', distance: '11.2 km', status: 'completed' },
  { id: '3',  date: 'Yesterday',    time: '09:00 AM', from: 'Sinza Mori',        to: 'Kariakoo Market',    type: 'bus',   fare: 'TZS 400',   duration: '25 min', distance: '7.8 km',  status: 'completed' },
  { id: '4',  date: 'Yesterday',    time: '02:30 PM', from: 'Kariakoo Market',   to: 'Kivukoni Terminal',  type: 'ferry', fare: 'TZS 1,000', duration: '15 min', distance: '2.1 km',  status: 'completed' },
  { id: '5',  date: 'Mon, 9 Jun',   time: '07:45 AM', from: 'Magomeni BRT',      to: 'Posta CBD',          type: 'brt',   fare: 'TZS 500',   duration: '22 min', distance: '6.4 km',  status: 'completed' },
  { id: '6',  date: 'Mon, 9 Jun',   time: '05:10 PM', from: 'Posta CBD',          to: 'Magomeni BRT',       type: 'brt',   fare: 'TZS 500',   duration: '28 min', distance: '6.4 km',  status: 'completed' },
  { id: '7',  date: 'Sun, 8 Jun',   time: '10:20 AM', from: 'Sinza Mori',        to: 'Kivukoni Terminal',  type: 'ferry', fare: 'TZS 1,000', duration: '55 min', distance: '13.3 km', status: 'completed' },
  { id: '8',  date: 'Fri, 6 Jun',   time: '08:00 AM', from: 'Msimbazi Stop',     to: 'Posta CBD',          type: 'bus',   fare: 'TZS 400',   duration: '30 min', distance: '8.5 km',  status: 'completed' },
];

// Group trips by date
const groupByDate = (trips) => {
  return trips.reduce((acc, trip) => {
    if (!acc[trip.date]) acc[trip.date] = [];
    acc[trip.date].push(trip);
    return acc;
  }, {});
};

const MONTHS = ['This Month', 'Last Month'];

const STATS = [
  { label: 'Total Trips',  value: '42',       icon: 'swap-horizontal-outline' },
  { label: 'Total Spent',  value: 'TZS 21K',  icon: 'cash-outline' },
  { label: 'Distance',     value: '312 km',   icon: 'map-outline' },
  { label: 'Time Saved',   value: '4.2 hrs',  icon: 'time-outline' },
];

function TripCard({ trip }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = TYPE_COLORS[trip.type];

  return (
    <TouchableOpacity
      style={styles.tripCard}
      onPress={() => setExpanded(!expanded)}
      activeOpacity={0.75}
    >
      <View style={styles.tripCardRow}>
        <View style={[styles.tripIcon, { backgroundColor: cfg.bg }]}>
          <Ionicons name={cfg.icon} size={20} color={cfg.text} />
        </View>
        <View style={styles.tripBody}>
          <View style={styles.tripRouteRow}>
            <Text style={styles.tripFrom} numberOfLines={1}>{trip.from}</Text>
            <Ionicons name="arrow-forward" size={12} color="#aaa" style={{ marginHorizontal: 4 }} />
            <Text style={styles.tripTo} numberOfLines={1}>{trip.to}</Text>
          </View>
          <View style={styles.tripMeta}>
            <View style={[styles.typeDot, { backgroundColor: cfg.dot }]} />
            <Text style={[styles.tripType, { color: cfg.text }]}>{trip.type.toUpperCase()}</Text>
            <Text style={styles.tripTime}>· {trip.time}</Text>
          </View>
        </View>
        <View style={styles.tripRight}>
          <Text style={styles.tripFare}>{trip.fare}</Text>
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={14}
            color="#ccc"
            style={{ marginTop: 4, alignSelf: 'flex-end' }}
          />
        </View>
      </View>

      {expanded && (
        <View style={styles.tripDetails}>
          <View style={styles.tripDetailRow}>
            <View style={styles.tripDetailItem}>
              <Text style={styles.detailLabel}>Duration</Text>
              <Text style={styles.detailValue}>{trip.duration}</Text>
            </View>
            <View style={styles.tripDetailItem}>
              <Text style={styles.detailLabel}>Distance</Text>
              <Text style={styles.detailValue}>{trip.distance}</Text>
            </View>
            <View style={styles.tripDetailItem}>
              <Text style={styles.detailLabel}>Status</Text>
              <Text style={[styles.detailValue, { color: '#2e7d32' }]}>Completed</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.reuseBtn}>
            <Ionicons name="repeat-outline" size={14} color="#0b5d3f" />
            <Text style={styles.reuseBtnText}>Use this route again</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function TripHistoryScreen({ navigation }) {
  const [activeMonth, setActiveMonth] = useState('This Month');
  const grouped = groupByDate(TRIPS);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#111" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Trip History</Text>
        <TouchableOpacity style={styles.exportBtn}>
          <Ionicons name="download-outline" size={22} color="#0b5d3f" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Stats summary */}
        <View style={styles.statsGrid}>
          {STATS.map((s, i) => (
            <View key={i} style={styles.statCard}>
              <View style={styles.statIconBox}>
                <Ionicons name={s.icon} size={18} color="#0b5d3f" />
              </View>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Month selector */}
        <View style={styles.monthRow}>
          {MONTHS.map(m => (
            <TouchableOpacity
              key={m}
              style={[styles.monthTab, activeMonth === m && styles.monthTabActive]}
              onPress={() => setActiveMonth(m)}
            >
              <Text style={[styles.monthTabText, activeMonth === m && styles.monthTabTextActive]}>{m}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Grouped trips */}
        <View style={styles.tripsList}>
          {Object.entries(grouped).map(([date, trips]) => (
            <View key={date}>
              <View style={styles.dateHeader}>
                <Text style={styles.dateLabel}>{date}</Text>
                <View style={styles.dateLine} />
                <Text style={styles.dateCount}>{trips.length} trip{trips.length > 1 ? 's' : ''}</Text>
              </View>
              {trips.map(trip => <TripCard key={trip.id} trip={trip} />)}
            </View>
          ))}
        </View>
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
    elevation: 4, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4,
  },
  backBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#111' },
  exportBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },

  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 16, paddingTop: 16, gap: 10,
  },
  statCard: {
    width: '47%', backgroundColor: '#fff', borderRadius: 16,
    padding: 14, alignItems: 'flex-start',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  statIconBox: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#e8f5e9', justifyContent: 'center', alignItems: 'center',
    marginBottom: 8,
  },
  statValue: { fontSize: 20, fontWeight: '800', color: '#111' },
  statLabel: { fontSize: 11, color: '#999', marginTop: 2, fontWeight: '600' },

  monthRow: {
    flexDirection: 'row', marginHorizontal: 16, marginTop: 16,
    backgroundColor: '#fff', borderRadius: 14, padding: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  monthTab: {
    flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10,
  },
  monthTabActive: { backgroundColor: '#0b5d3f' },
  monthTabText: { fontSize: 13, fontWeight: '700', color: '#999' },
  monthTabTextActive: { color: '#fff' },

  tripsList: { paddingHorizontal: 16, paddingTop: 8 },
  dateHeader: {
    flexDirection: 'row', alignItems: 'center',
    marginTop: 16, marginBottom: 8, gap: 8,
  },
  dateLabel: { fontSize: 11, fontWeight: '700', color: '#aaa', letterSpacing: 0.5 },
  dateLine: { flex: 1, height: 1, backgroundColor: '#f0f0f0' },
  dateCount: { fontSize: 11, color: '#ccc', fontWeight: '600' },

  tripCard: {
    backgroundColor: '#fff', borderRadius: 16,
    marginBottom: 8, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  tripCardRow: {
    flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12,
  },
  tripIcon: {
    width: 44, height: 44, borderRadius: 13,
    justifyContent: 'center', alignItems: 'center',
  },
  tripBody: { flex: 1 },
  tripRouteRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  tripFrom: { fontSize: 13, fontWeight: '700', color: '#111', maxWidth: '40%' },
  tripTo: { fontSize: 13, fontWeight: '700', color: '#111', maxWidth: '40%' },
  tripMeta: { flexDirection: 'row', alignItems: 'center' },
  typeDot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
  tripType: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5, marginRight: 4 },
  tripTime: { fontSize: 11, color: '#bbb' },
  tripRight: { alignItems: 'flex-end' },
  tripFare: { fontSize: 13, fontWeight: '800', color: '#0b5d3f' },

  tripDetails: {
    borderTopWidth: 1, borderTopColor: '#f5f5f5',
    paddingHorizontal: 14, paddingBottom: 14, paddingTop: 12,
    backgroundColor: '#fafafa',
  },
  tripDetailRow: { flexDirection: 'row', marginBottom: 12 },
  tripDetailItem: { flex: 1, alignItems: 'center' },
  detailLabel: { fontSize: 10, color: '#bbb', fontWeight: '600', marginBottom: 2 },
  detailValue: { fontSize: 13, fontWeight: '700', color: '#333' },
  reuseBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, backgroundColor: '#e8f5e9', borderRadius: 10, paddingVertical: 10,
  },
  reuseBtnText: { fontSize: 13, fontWeight: '700', color: '#0b5d3f' },
});