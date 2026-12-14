import React, {useCallback, useEffect, useState} from 'react';
import {Alert, FlatList, Image, Pressable, StyleSheet, Text, View} from 'react-native';
import {wordFor} from '../dictionary';
import {library} from '../library';
import {speak} from '../speech';

// Your saved photos. Each one shows its word in the language chosen at the top.
export default function LibraryScreen({lang, locale, dictionary, version}) {
  const [items, setItems] = useState([]);

  const reload = useCallback(async () => {
    setItems(await library.list());
  }, []);

  useEffect(() => {
    reload();
  }, [reload, version]);

  const confirmDelete = item => {
    Alert.alert('Delete this photo?', undefined, [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await library.remove(item.id);
          reload();
        },
      },
    ]);
  };

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Nothing saved yet.</Text>
        <Text style={styles.emptySub}>Scan an object and tap Save.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      keyExtractor={item => item.id}
      contentContainerStyle={styles.list}
      renderItem={({item}) => {
        const word = wordFor(dictionary, item.label, lang);
        return (
          <Pressable
            style={styles.card}
            onPress={() => speak(word.text, locale)}
            onLongPress={() => confirmDelete(item)}>
            <Image source={{uri: `file://${item.path}`}} style={styles.photo} />
            <View style={styles.info}>
              <Text style={styles.word}>{word.text} 🔊</Text>
              {!!word.roman && <Text style={styles.roman}>{word.roman}</Text>}
              <Text style={styles.hint}>Hold to delete</Text>
            </View>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {padding: 12},
  card: {
    flexDirection: 'row',
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    alignItems: 'center',
  },
  photo: {width: 96, height: 96, backgroundColor: '#e5e7eb'},
  info: {flex: 1, paddingHorizontal: 14},
  word: {fontSize: 26, fontWeight: '800', color: '#111827'},
  roman: {fontSize: 16, color: '#2563eb'},
  hint: {fontSize: 11, color: '#9ca3af', marginTop: 4},
  empty: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  emptyText: {fontSize: 18, fontWeight: '600', color: '#111827'},
  emptySub: {fontSize: 14, color: '#6b7280', marginTop: 4},
});
