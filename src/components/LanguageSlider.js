import React from 'react';
import {FlatList, Pressable, StyleSheet, Text} from 'react-native';

// The "slider menu": a row of languages you can swipe sideways. The list comes from the server,
// so a new language appears here without changing the app.
export default function LanguageSlider({languages, selected, onSelect}) {
  return (
    <FlatList
      horizontal
      showsHorizontalScrollIndicator={false}
      data={languages}
      keyExtractor={item => item.code}
      contentContainerStyle={styles.row}
      renderItem={({item}) => {
        const on = item.code === selected;
        return (
          <Pressable
            onPress={() => onSelect(item.code)}
            style={[styles.chip, on && styles.chipOn]}>
            <Text style={[styles.name, on && styles.nameOn]}>{item.native}</Text>
            <Text style={[styles.sub, on && styles.nameOn]}>
              {item.name}
              {item.status === 'draft' ? ' · draft' : ''}
            </Text>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  row: {paddingHorizontal: 12, paddingVertical: 8},
  chip: {
    marginRight: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: '#eef1f6',
    alignItems: 'center',
  },
  chipOn: {backgroundColor: '#2563eb'},
  name: {fontSize: 16, fontWeight: '700', color: '#111827'},
  sub: {fontSize: 11, color: '#6b7280'},
  nameOn: {color: '#ffffff'},
});
