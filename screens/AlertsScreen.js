import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, StatusBar, Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const ALERT_CONFIG = {
  delay:       { color: '#e65100', bg: '#fff3e0', icon: 'warning-outline' },
  info:        { color: '#1565c0', bg: '#e3f2fd', icon: 'information-circle-outline' },
  disruption:  { color: '#b71c1c', bg: '#ffebee', icon: 'close-circle-outline' },
  update:      { color: '#2e7d32', bg: '#e8f5e9', icon: 'checkmark-circle-outline' },
};

const ALERTS = [
  {
    id: '1', type: 'delay',
    title: 'BRT Delay — DART Corridor 1',
    body: 'Delays of 15–20 min expected due to road works near Ubungo Interchange. Plan accordingly.',
    time: '5 min ago', read: false, line: 'Corridor 1',
  },
  {
    id: '2', type: 'disruption',
    title: 'Ferry Service Suspended',
    body: 'Kivukoni–Kigamboni ferry suspended until 3:00 PM due to heavy swells. Alternative buses available.',
    time: '22 min ago', read: false, line: 'Kivukoni Ferry',
  },
  {
    id: '3', type: 'info',
    title: 'New BRT Station Open',
    body: 'Morocco BRT station is now open. Serving Corridor 3 northbound and southbound.',
    time: '2 hrs ago', read: true, line: 'Corridor 3',
  },
  {
    id: '4', type: 'update',
    title: 'Fare Update',
    body: 'BRT fares remain unchanged at TZS 500 for all corridors following the DART board review.',
    time: '1 day ago', read: true, line: 'All lines',
  },
  {
    id: '5', type: 'delay',
    title: 'Kariakoo Daladala — Congestion',
    body: 'Heavy traffic on Morogoro Road causing delays of 10–15 min on the Sinza–Kariakoo route.',
    time: '1 day ago', read: true, line: 'Sinza–Kariakoo',
  },
  {
    id: '6', type: 'info',
    title: 'Weekend Schedule Notice',
    body: 'DART BRT corridors will operate on reduced frequency this Saturday, 9:00 AM – 4:00 PM.',
    time: '2 days ago', read: true, line: 'All corridors',
  },
];

const PREFERENCES = [
  { id: 'delays',      label: 'Route delays',       sub: 'Get notified of delays on your saved routes', on: true },
  { id: 'disruptions', label: 'Service disruptions', sub: 'Alerts for suspended or cancelled services',  on: true },
  { id: 'updates',     label: 'Network updates',     sub: 'New stations, fare changes, schedule shifts',  on: false },
  { id: 'fares',       label: 'Fare promotions',     sub: 'Discounts and special offers',                 on: false },
];

const TABS = ['All', 'Unread', 'Preferences'];

function AlertCard({ alert, onDismiss }) {
  const cfg = ALERT_CONFIG[alert.type];
  return (
    <View style={[styles.alertCard, !alert.read && styles.alertCardUnread]}>
      {!alert.read && <View style={styles.unreadDot} />}
      <View style={[styles.alertIconBox, { backgroundColor: cfg.bg }]}>
        <Ionicons name={cfg.icon} size={22} color={cfg.color} />
      </View>
      <View style={styles.alertBody}>
        <View style={styles.alertHeader}>
          <Text style={styles.alertTitle} numberOfLines={1}>{alert.title}</Text>
          <Text style={styles.alertTime}>{alert.time}</Text>
        </View>
        <View style={styles.alertLineTag}>
          <Ionicons name="ellipse" size={6} color={cfg.color} />
          <Text style={[styles.alertLineName, { color: cfg.color }]}>{alert.line}</Text>
        </View>
        <Text style={styles.alertBody_}>{alert.body}</Text>
        <TouchableOpacity style={styles.dismissBtn} onPress={() => onDismiss(alert.id)}>
          <Text style={styles.dismissText}>Dismiss</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function AlertsScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('All');
  const [alerts, setAlerts] = useState(ALERTS);
  const [prefs, setPrefs] = useState(PREFERENCES);

  const dismiss = (id) => setAlerts(prev => prev.filter(a => a.id !== id));
  const togglePref = (id) => setPrefs(prev => prev.map(p => p.id === id ? { ...p, on: !p.on } : p));

  const unreadCount = alerts.filter(a => !a.read).length;
  const displayed = activeTab === 'Unread' ? alerts.filter(a => !a.read) : alerts;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#111" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Alerts</Text>
        {unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
          </View>
        )}
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'Preferences' ? (
          <View>
            <Text style={styles.sectionLabel}>NOTIFICATION SETTINGS</Text>
            <View style={styles.prefsCard}>
              {prefs.map((pref, i) => (
                <View key={pref.id}>
                  <View style={styles.prefRow}>
                    <View style={styles.prefText}>
                      <Text style={styles.prefLabel}>{pref.label}</Text>
                      <Text style={styles.prefSub}>{pref.sub}</Text>
                    </View>
                    <Switch
                      value={pref.on}
                      onValueChange={() => togglePref(pref.id)}
                      trackColor={{ false: '#e0e0e0', true: '#a5d6a7' }}
                      thumbColor={pref.on ? '#0b5d3f' : '#f5f5f5'}
                    />
                  </View>
                  {i < prefs.length - 1 && <View style={styles.prefDivider} />}
                </View>
              ))}
            </View>

            <Text style={[styles.sectionLabel, { marginTop: 20 }]}>SOUND & VIBRATION</Text>
            <View style={styles.prefsCard}>
              <View style={styles.prefRow}>
                <View style={styles.prefText}>
                  <Text style={styles.prefLabel}>Alert sound</Text>
                  <Text style={styles.prefSub}>Play a sound for new alerts</Text>
                </View>
                <Switch
                  value={true}
                  trackColor={{ false: '#e0e0e0', true: '#a5d6a7' }}
                  thumbColor="#0b5d3f"
                />
              </View>
              <View style={styles.prefDivider} />
              <View style={styles.prefRow}>
                <View style={styles.prefText}>
                  <Text style={styles.prefLabel}>Vibration</Text>
                  <Text style={styles.prefSub}>Vibrate for critical alerts</Text>
                </View>
                <Switch
                  value={true}
                  trackColor={{ false: '#e0e0e0', true: '#a5d6a7' }}
                  thumbColor="#0b5d3f"
                />
              </View>
            </View>
          </View>
        ) : (
          <>
            {displayed.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="notifications-off-outline" size={48} color="#ddd" />
                <Text style={styles.emptyTitle}>No unread alerts</Text>
                <Text style={styles.emptySub}>You're all caught up</Text>
              </View>
            ) : (
              <>
                <View style={styles.alertsListHeader}>
                  <Text style={styles.sectionLabel}>{displayed.length} ALERT{displayed.length !== 1 ? 'S' : ''}</Text>
                  {unreadCount > 0 && (
                    <TouchableOpacity onPress={() => setAlerts(prev => prev.map(a => ({ ...a, read: true })))}>
                      <Text style={styles.markAllRead}>Mark all read</Text>
                    </TouchableOpacity>
                  )}
                </View>
                {displayed.map(alert => (
                  <AlertCard key={alert.id} alert={alert} onDismiss={dismiss} />
                ))}
              </>
            )}
          </>
        )}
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
  unreadBadge: {
    backgroundColor: '#e74c3c', minWidth: 24, height: 24,
    borderRadius: 12, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6,
  },
  unreadBadgeText: { color: '#fff', fontSize: 12, fontWeight: '800' },

  tabRow: {
    flexDirection: 'row', backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  tab: {
    flex: 1, paddingVertical: 14, alignItems: 'center',
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: '#0b5d3f' },
  tabText: { fontSize: 13, fontWeight: '600', color: '#bbb' },
  tabTextActive: { color: '#0b5d3f', fontWeight: '700' },

  scroll: { flex: 1 },
  sectionLabel: {
    fontSize: 10, fontWeight: '700', color: '#bbb',
    letterSpacing: 1.5, marginBottom: 10,
  },

  alertsListHeader: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 6,
  },
  markAllRead: { fontSize: 12, fontWeight: '700', color: '#0b5d3f' },

  alertCard: {
    flexDirection: 'row', backgroundColor: '#fff', borderRadius: 16,
    padding: 14, marginBottom: 10, position: 'relative',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  alertCardUnread: { borderLeftWidth: 3, borderLeftColor: '#0b5d3f' },
  unreadDot: {
    position: 'absolute', top: 14, right: 14,
    width: 8, height: 8, borderRadius: 4, backgroundColor: '#0b5d3f',
  },
  alertIconBox: {
    width: 44, height: 44, borderRadius: 13,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
    flexShrink: 0,
  },
  alertBody: { flex: 1 },
  alertHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 4,
  },
  alertTitle: { fontSize: 13, fontWeight: '700', color: '#111', flex: 1, marginRight: 8 },
  alertTime: { fontSize: 10, color: '#bbb', fontWeight: '600' },
  alertLineTag: {
    flexDirection: 'row', alignItems: 'center',
    gap: 4, marginBottom: 6,
  },
  alertLineName: { fontSize: 10, fontWeight: '700' },
  alertBody_: { fontSize: 12, color: '#666', lineHeight: 18, marginBottom: 10 },
  dismissBtn: { alignSelf: 'flex-start' },
  dismissText: { fontSize: 11, fontWeight: '700', color: '#ccc' },

  emptyState: { alignItems: 'center', paddingVertical: 48 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#ccc', marginTop: 12 },
  emptySub: { fontSize: 13, color: '#ddd', marginTop: 4 },

  prefsCard: {
    backgroundColor: '#fff', borderRadius: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
    overflow: 'hidden',
  },
  prefRow: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, gap: 12,
  },
  prefText: { flex: 1 },
  prefLabel: { fontSize: 14, fontWeight: '700', color: '#222', marginBottom: 2 },
  prefSub: { fontSize: 11, color: '#aaa' },
  prefDivider: { height: 1, backgroundColor: '#f5f5f5', marginHorizontal: 16 },
});