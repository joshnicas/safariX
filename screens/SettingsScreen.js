import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, StatusBar, Switch, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const LANGUAGES = ['English', 'Kiswahili'];
const UNITS = ['Metric (km)', 'Imperial (mi)'];

const SECTION_DATA = [
  {
    section: 'ACCOUNT',
    items: [
      { id: 'profile',   label: 'Edit Profile',       icon: 'person-outline',        type: 'nav',    sub: 'Name, email, phone' },
      { id: 'password',  label: 'Change Password',    icon: 'lock-closed-outline',   type: 'nav',    sub: '' },
      { id: 'payment',   label: 'Payment Methods',    icon: 'card-outline',          type: 'nav',    sub: 'M-Pesa, Tigopesa' },
    ],
  },
  {
    section: 'APP PREFERENCES',
    items: [
      { id: 'language',  label: 'Language',           icon: 'language-outline',      type: 'select', sub: 'English', options: LANGUAGES },
      { id: 'units',     label: 'Distance Units',     icon: 'resize-outline',        type: 'select', sub: 'Metric (km)', options: UNITS },
      { id: 'darkmode',  label: 'Dark Mode',          icon: 'moon-outline',          type: 'toggle', value: false },
      { id: 'maptype',   label: 'Map Style',          icon: 'map-outline',           type: 'nav',    sub: 'Standard' },
    ],
  },
  {
    section: 'LOCATION & PRIVACY',
    items: [
      { id: 'location',  label: 'Location Access',    icon: 'location-outline',      type: 'toggle', value: true },
      { id: 'history',   label: 'Save Trip History',  icon: 'time-outline',          type: 'toggle', value: true },
      { id: 'analytics', label: 'Usage Analytics',   icon: 'bar-chart-outline',     type: 'toggle', value: false },
    ],
  },
  {
    section: 'DATA',
    items: [
      { id: 'cache',     label: 'Clear Cache',        icon: 'trash-outline',         type: 'action', sub: '12.4 MB', destructive: false },
      { id: 'export',    label: 'Export My Data',     icon: 'download-outline',      type: 'action', sub: '', destructive: false },
      { id: 'delete',    label: 'Delete Account',     icon: 'warning-outline',       type: 'action', sub: '', destructive: true },
    ],
  },
  {
    section: 'ABOUT',
    items: [
      { id: 'version',   label: 'App Version',        icon: 'information-circle-outline', type: 'info', sub: '1.0.0 (build 42)' },
      { id: 'terms',     label: 'Terms of Service',   icon: 'document-text-outline', type: 'nav',   sub: '' },
      { id: 'privacy',   label: 'Privacy Policy',     icon: 'shield-checkmark-outline', type: 'nav', sub: '' },
      { id: 'oss',       label: 'Open Source Licences', icon: 'code-slash-outline',  type: 'nav',   sub: '' },
    ],
  },
];

export default function SettingsScreen({ navigation }) {
  const [toggles, setToggles] = useState({
    darkmode: false,
    location: true,
    history: true,
    analytics: false,
  });
  const [selects, setSelects] = useState({
    language: 'English',
    units: 'Metric (km)',
  });

  const handleToggle = (id) => setToggles(prev => ({ ...prev, [id]: !prev[id] }));

  const handleAction = (id) => {
    if (id === 'cache') {
      Alert.alert('Clear Cache', 'This will remove offline map tiles and cached stop data (12.4 MB). Continue?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: () => {} },
      ]);
    } else if (id === 'delete') {
      Alert.alert('Delete Account', 'This will permanently delete your account and all data. This cannot be undone.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => {} },
      ]);
    }
  };

  const handleSelect = (id, options) => {
    const current = selects[id];
    const next = options[(options.indexOf(current) + 1) % options.length];
    setSelects(prev => ({ ...prev, [id]: next }));
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#111" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Profile card */}
        <View style={styles.profileCard}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileInitials}>JN</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>Joshua Nicas</Text>
            <Text style={styles.profileEmail}>joshua@example.com</Text>
          </View>
          <TouchableOpacity style={styles.editProfileBtn}>
            <Text style={styles.editProfileText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* Settings sections */}
        {SECTION_DATA.map(({ section, items }) => (
          <View key={section} style={styles.section}>
            <Text style={styles.sectionLabel}>{section}</Text>
            <View style={styles.sectionCard}>
              {items.map((item, i) => {
                const isLast = i === items.length - 1;

                if (item.type === 'toggle') {
                  return (
                    <View key={item.id}>
                      <View style={styles.row}>
                        <View style={[styles.rowIcon, { backgroundColor: '#f5f5f5' }]}>
                          <Ionicons name={item.icon} size={18} color="#555" />
                        </View>
                        <Text style={styles.rowLabel}>{item.label}</Text>
                        <Switch
                          value={toggles[item.id] ?? item.value}
                          onValueChange={() => handleToggle(item.id)}
                          trackColor={{ false: '#e0e0e0', true: '#a5d6a7' }}
                          thumbColor={toggles[item.id] ? '#0b5d3f' : '#f5f5f5'}
                        />
                      </View>
                      {!isLast && <View style={styles.rowDivider} />}
                    </View>
                  );
                }

                if (item.type === 'select') {
                  return (
                    <View key={item.id}>
                      <TouchableOpacity style={styles.row} onPress={() => handleSelect(item.id, item.options)}>
                        <View style={[styles.rowIcon, { backgroundColor: '#f5f5f5' }]}>
                          <Ionicons name={item.icon} size={18} color="#555" />
                        </View>
                        <Text style={styles.rowLabel}>{item.label}</Text>
                        <Text style={styles.rowSub}>{selects[item.id]}</Text>
                        <Ionicons name="chevron-forward" size={16} color="#ccc" style={{ marginLeft: 4 }} />
                      </TouchableOpacity>
                      {!isLast && <View style={styles.rowDivider} />}
                    </View>
                  );
                }

                if (item.type === 'info') {
                  return (
                    <View key={item.id}>
                      <View style={styles.row}>
                        <View style={[styles.rowIcon, { backgroundColor: '#f5f5f5' }]}>
                          <Ionicons name={item.icon} size={18} color="#555" />
                        </View>
                        <Text style={styles.rowLabel}>{item.label}</Text>
                        <Text style={styles.rowSub}>{item.sub}</Text>
                      </View>
                      {!isLast && <View style={styles.rowDivider} />}
                    </View>
                  );
                }

                if (item.type === 'action') {
                  return (
                    <View key={item.id}>
                      <TouchableOpacity style={styles.row} onPress={() => handleAction(item.id)}>
                        <View style={[styles.rowIcon, { backgroundColor: item.destructive ? '#ffebee' : '#f5f5f5' }]}>
                          <Ionicons name={item.icon} size={18} color={item.destructive ? '#c62828' : '#555'} />
                        </View>
                        <Text style={[styles.rowLabel, item.destructive && { color: '#c62828' }]}>{item.label}</Text>
                        {item.sub ? <Text style={styles.rowSub}>{item.sub}</Text> : null}
                      </TouchableOpacity>
                      {!isLast && <View style={styles.rowDivider} />}
                    </View>
                  );
                }

                // nav type
                return (
                  <View key={item.id}>
                    <TouchableOpacity style={styles.row} activeOpacity={0.7}>
                      <View style={[styles.rowIcon, { backgroundColor: '#f5f5f5' }]}>
                        <Ionicons name={item.icon} size={18} color="#555" />
                      </View>
                      <Text style={styles.rowLabel}>{item.label}</Text>
                      {item.sub ? <Text style={styles.rowSub}>{item.sub}</Text> : null}
                      <Ionicons name="chevron-forward" size={16} color="#ccc" style={{ marginLeft: 4 }} />
                    </TouchableOpacity>
                    {!isLast && <View style={styles.rowDivider} />}
                  </View>
                );
              })}
            </View>
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerLogo}>SAFARI X</Text>
          <Text style={styles.footerSub}>Dar es Salaam Urban Transport</Text>
          <Text style={styles.footerCopy}>© 2025 Safari X. All rights reserved.</Text>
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

  profileCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#0b5d3f', margin: 16, borderRadius: 20,
    padding: 18, gap: 14,
  },
  profileAvatar: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)',
    justifyContent: 'center', alignItems: 'center',
  },
  profileInitials: { color: '#fff', fontSize: 18, fontWeight: '800' },
  profileInfo: { flex: 1 },
  profileName: { color: '#fff', fontSize: 16, fontWeight: '800' },
  profileEmail: { color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 2 },
  editProfileBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 7,
  },
  editProfileText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  section: { paddingHorizontal: 16, marginBottom: 6 },
  sectionLabel: {
    fontSize: 10, fontWeight: '700', color: '#bbb',
    letterSpacing: 1.5, marginBottom: 8, marginLeft: 4,
  },
  sectionCard: {
    backgroundColor: '#fff', borderRadius: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14, gap: 12,
  },
  rowIcon: {
    width: 36, height: 36, borderRadius: 10,
    justifyContent: 'center', alignItems: 'center',
  },
  rowLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: '#222' },
  rowSub: { fontSize: 12, color: '#bbb', fontWeight: '600' },
  rowDivider: { height: 1, backgroundColor: '#f5f5f5', marginHorizontal: 16 },

  footer: {
    alignItems: 'center', paddingTop: 24, paddingBottom: 8, gap: 4,
  },
  footerLogo: { fontSize: 14, fontWeight: '800', color: '#0b5d3f', letterSpacing: 1 },
  footerSub: { fontSize: 11, color: '#bbb' },
  footerCopy: { fontSize: 10, color: '#ddd', marginTop: 4 },
});