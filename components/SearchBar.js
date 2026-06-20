// components/SearchBar.js
import React, { memo } from 'react';
import { View, TextInput, TouchableOpacity, Text, ActivityIndicator, FlatList, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

function SearchBar({
  value,
  onChangeText,
  suggestions = [],
  loading = false,
  onSelect,
  onClear,
  onUseCurrentLocation,
}) {
  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <View style={styles.searchIconWrapper}>
          <Ionicons name="search-outline" size={20} color="#666" />
        </View>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Search location..."
          style={styles.input}
          returnKeyType="search"
          clearButtonMode="never"
        />
        {loading ? (
          <ActivityIndicator style={styles.indicator} />
        ) : (
          <TouchableOpacity
            onPress={() => {
              if (onClear) onClear();
            }}
            style={styles.clearButton}
          >
            <Ionicons name="close" size={18} color="#666" />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={onUseCurrentLocation} style={styles.locationButton}>
          <Ionicons name="locate" size={20} color="#0b5d3f" />
        </TouchableOpacity>
      </View>

      {suggestions.length > 0 && (
        <View style={styles.suggestionsContainer}>
          <FlatList
            data={suggestions}
            keyExtractor={(item) => String(item.place_id || `${item.lat}-${item.lon}`)}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => onSelect && onSelect(item)}
                style={styles.suggestionItem}
              >
                <Text style={styles.suggestionTitle} numberOfLines={1}>
                  {item.display_name}
                </Text>
                <Text style={styles.suggestionSub} numberOfLines={1}>
                  {item.city ? `${item.city}, ${item.country}` : item.country}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffcfc',
    borderRadius: 50,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  searchIconWrapper: {
    paddingLeft: 12,
    paddingRight: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: 44,
    paddingHorizontal: 8,
    fontSize: 15,
    color: '#111',
  },
  clearButton: {
    paddingHorizontal: 12,
  },
  indicator: {
    marginRight: 8,
  },
  locationButton: {
    paddingRight: 12,
  },
  suggestionsContainer: {
    maxHeight: 240,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#e8e8e8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 5,
  },
  suggestionItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  suggestionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111',
  },
  suggestionSub: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
});

export default memo(SearchBar);
