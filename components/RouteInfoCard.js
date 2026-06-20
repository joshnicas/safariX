// components/RouteInfoCard.js
import React, { memo } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

function RouteInfoCard({ distanceKm, durationMin, onClear }) {
  if (!distanceKm && !durationMin) return null;
  return (
    <View style={{ position: 'absolute', left: 20, right: 20, bottom: 160, backgroundColor: '#fff', borderRadius: 12, padding: 12, elevation: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Text style={{ fontSize: 16, fontWeight: '800', color: '#0b5d3f' }}>{distanceKm} km</Text>
          <Text style={{ fontSize: 12, color: '#444' }}>{durationMin} min</Text>
        </View>
        <TouchableOpacity onPress={onClear} style={{ backgroundColor: '#0b5d3f', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 }}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>Clear</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default memo(RouteInfoCard);
