// components/TransportMarker.js
import React, { memo } from 'react';
import { View, Text } from 'react-native';
import { Marker, Callout } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';

function TransportMarker({ stop }) {
  const icon = stop.type === 'brt' ? 'train' : stop.type === 'ferry' ? 'boat' : 'bus';
  return (
    <Marker coordinate={{ latitude: stop.latitude, longitude: stop.longitude }}>
      <View style={{ backgroundColor: '#fff', padding: 4, borderRadius: 18 }}>
        <Ionicons name={icon + '-outline'} size={20} color="#1976d2" />
      </View>
      <Callout><Text>{stop.name}</Text></Callout>
    </Marker>
  );
}

export default memo(TransportMarker);
