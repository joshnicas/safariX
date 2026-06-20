// components/FloatingButtons.js
import React, { memo } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

function FloatingButtons({ onLocate, onRecenter, onClear }) {
  return (
    <View style={{ position: 'absolute', right: 14, bottom: 240, zIndex: 980 }}>
      <TouchableOpacity onPress={onLocate} style={{ backgroundColor: '#fff', padding: 10, borderRadius: 12, marginBottom: 12, elevation: 4 }}>
        <Ionicons name="locate" size={20} color="#0b5d3f" />
      </TouchableOpacity>
      <TouchableOpacity onPress={onRecenter} style={{ backgroundColor: '#fff', padding: 10, borderRadius: 12, marginBottom: 12, elevation: 4 }}>
        <Ionicons name="compass" size={20} color="#0b5d3f" />
      </TouchableOpacity>
      <TouchableOpacity onPress={onClear} style={{ backgroundColor: '#0b5d3f', padding: 10, borderRadius: 12, elevation: 4 }}>
        <Ionicons name="close" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

export default memo(FloatingButtons);
