import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, StatusBar, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const TYPE_COLORS = {
  bus:   { bg: '#e8f5e9', text: '#2e7d32', dot: '#43a047' },
  ferry: { bg: '#e3f2fd', text: '#1565c0', dot: '#1e88e5' },
  brt:   { bg: '#fff3e0', text: '#e65100', dot: '#fb8c00' },
};

const SAVED_STOPS = [
  { id: '1', name: 'Posta ya Jiji Bus Stop',     type: 'bus',   note: 'Daily commute',     saved: true, routes: 3, lat: '-6.7924', lng: '39.2083' },
  { id: '2', name: 'Kivukoni Ferry Terminal',    type: 'ferry', note: 'Weekend trips',     saved: true, routes: 1, lat: '-6.8210', lng: '39.2900' },
  { id: '3', name: 'Magomeni BRT Station',       type: 'brt',   note: 'To Ubungo market', saved: true, routes: 4, lat: '-6.7600', lng: '39.2300' },
  { id: '4', name: 'Kariakoo Daladala Stand',    type: 'bus',   note: '',                 saved: true, routes: 2, lat: '-6.8108', lng: '39.2086' },
  { id: '5', name: 'Dar es Salaam Central BRT',  type: 'brt',   note: 'Main terminal',    saved: true, routes: 6, lat: '-6.7960', lng: '39.2210' },
  { id: '6', name: 'Msimbazi Street Stop',       type: 'bus',   note: '',                 saved: true, routes: 2, lat: '-6.8020', lng: '39.2040' },
];

const FILTERS = ['All', 'Bus', 'BRT', 'Ferry'];

export default function SavedStopsScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [stops, setStops] = useState(SAVED_STOPS);

  const filtered = stops.filter(s => {
    const matchFilter = activeFilter === 'All' || s.type === activeFilter.toLowerCase();
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const removeStop = (id) => setStops(prev => prev.filter(s => s.id !== id));

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#111" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Saved Stops</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{stops.length}</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search saved stops..."
            placeholderTextColor="#bbb"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color="#ccc" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
            onPress={() => setActiveFilter(f)}
          >
            <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="bookmark-outline" size={48} color="#ddd" />
            <Text style={styles.emptyTitle}>No stops found</Text>
            <Text style={styles.emptySub}>Try a different search or filter</Text>
          </View>
        ) : (
          filtered.map(stop => {
            const cfg = TYPE_COLORS[stop.type];
            return (
              <View key={stop.id} style={styles.card}>
                <View style={styles.cardLeft}>
                  <View style={[styles.stopIconBox, { backgroundColor: cfg.bg }]}>
                    <Ionicons
                      name={stop.type === 'ferry' ? 'boat-outline' : stop.type === 'brt' ? 'train-outline' : 'bus-outline'}
                      size={22}
                      color={cfg.text}
                    />
                  </View>
                </View>

                <View style={styles.cardBody}>
                  <Text style={styles.stopName} numberOfLines={1}>{stop.name}</Text>
                  <View style={styles.stopMeta}>
                    <View style={[styles.typeDot, { backgroundColor: cfg.dot }]} />
                    <Text style={[styles.stopType, { color: cfg.text }]}>
                      {stop.type.toUpperCase()}
                    </Text>
                    <Text style={styles.stopRoutes}>· {stop.routes} routes</Text>
                  </View>
                  {stop.note ? (
                    <View style={styles.noteRow}>
                      <Ionicons name="pencil-outline" size={11} color="#bbb" />
                      <Text style={styles.noteText}>{stop.note}</Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.cardActions}>
                  <TouchableOpacity style={styles.actionBtn}>
                    <Ionicons name="navigate-outline" size={18} color="#0b5d3f" />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionBtn} onPress={() => removeStop(stop.id)}>
                    <Ionicons name="trash-outline" size={18} color="#e74c3c" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}

        {/* Add stop prompt */}
        <TouchableOpacity style={styles.addBtn}>
          <Ionicons name="add-circle-outline" size={20} color="#0b5d3f" />
          <Text style={styles.addBtnText}>Save a new stop from the map</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 12 : 56,
    paddingBottom: 14, paddingHorizontal: 20,
    backgroundColor: '#fff',
    elevation: 4, shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4,
  },
  backBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '800', color: '#111', marginLeft: 8 },
  countBadge: {
    backgroundColor: '#0b5d3f', width: 28, height: 28,
    borderRadius: 14, justifyContent: 'center', alignItems: 'center',
  },
  countText: { color: '#fff', fontSize: 12, fontWeight: '800' },

  searchRow: { backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#f5f5f5', borderRadius: 12, paddingHorizontal: 14, height: 42,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#222' },

  filterRow: {
    flexDirection: 'row', gap: 8, paddingHorizontal: 16,
    paddingVertical: 12, backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  filterChip: {
    paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20,
    backgroundColor: '#f5f5f5', borderWidth: 1, borderColor: '#e8e8e8',
  },
  filterChipActive: { backgroundColor: '#0b5d3f', borderColor: '#0b5d3f' },
  filterText: { fontSize: 13, fontWeight: '600', color: '#666' },
  filterTextActive: { color: '#fff' },

  scroll: { flex: 1 },

  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 16, padding: 14,
    marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  cardLeft: { marginRight: 12 },
  stopIconBox: {
    width: 46, height: 46, borderRadius: 14,
    justifyContent: 'center', alignItems: 'center',
  },
  cardBody: { flex: 1 },
  stopName: { fontSize: 14, fontWeight: '700', color: '#111', marginBottom: 4 },
  stopMeta: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  typeDot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
  stopType: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5, marginRight: 4 },
  stopRoutes: { fontSize: 11, color: '#aaa' },
  noteRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  noteText: { fontSize: 11, color: '#bbb', fontStyle: 'italic' },

  cardActions: { flexDirection: 'row', gap: 4, marginLeft: 8 },
  actionBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#f5f5f5', justifyContent: 'center', alignItems: 'center',
  },

  emptyState: { alignItems: 'center', paddingVertical: 48 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#ccc', marginTop: 12 },
  emptySub: { fontSize: 13, color: '#ddd', marginTop: 4 },

  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 16,
    borderWidth: 2, borderColor: '#0b5d3f', borderStyle: 'dashed',
    borderRadius: 16, marginTop: 4,
  },
  addBtnText: { fontSize: 14, fontWeight: '700', color: '#0b5d3f' },
});