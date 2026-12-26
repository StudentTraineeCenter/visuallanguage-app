import React, {useCallback, useEffect, useState} from 'react';
import {Alert, FlatList, Image, Pressable, StatusBar, StyleSheet, View} from 'react-native';
import {Text} from '../ui';
import {wordFor} from '../dictionary';
import {library} from '../library';
import {speak} from '../speech';
import {useTheme} from '../theme';

// Your saved photos. Each one shows its word in the language chosen in the menu.
export default function LibraryScreen({lang, locale, dictionary, version, onBack}) {
  const theme = useTheme();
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

  return (
    <View style={[styles.screen, {backgroundColor: theme.bg}]}>
      <View style={styles.header}>
        <Pressable onPress={onBack} accessibilityLabel="Back to camera" style={styles.back}>
          <Text style={[styles.backText, {color: theme.text}]}>‹</Text>
        </Pressable>
        <Text style={[styles.title, {color: theme.text}]}>Saved words</Text>
        <Text style={[styles.count, {color: theme.subtext}]}>{items.length}</Text>
      </View>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={[styles.emptyText, {color: theme.text}]}>Nothing saved yet</Text>
          <Text style={[styles.emptySub, {color: theme.subtext}]}>
            Aim at an object and press the round button.
          </Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({item}) => {
            const word = wordFor(dictionary, item.label, lang);
            return (
              <Pressable
                style={[styles.card, {backgroundColor: theme.surface}]}
                onPress={() => speak(word.text, locale)}
                onLongPress={() => confirmDelete(item)}>
                <Image source={{uri: `file://${item.path}`}} style={styles.photo} />
                <View style={styles.info}>
                  <Text style={[styles.word, {color: theme.text}]}>{word.text} 🔊</Text>
                  {!!word.roman && <Text style={[styles.roman, {color: theme.accent}]}>{word.roman}</Text>}
                  <Text style={[styles.hint, {color: theme.subtext}]}>Tap to listen · hold to delete</Text>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, paddingTop: (StatusBar.currentHeight || 24) + 8},
  header: {flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 8},
  back: {width: 44, height: 44, alignItems: 'center', justifyContent: 'center'},
  backText: {fontSize: 34, fontWeight: '700', marginTop: -4},
  title: {flex: 1, fontSize: 24, fontWeight: '800', marginLeft: 4},
  count: {fontSize: 16, fontWeight: '700', marginRight: 8},
  list: {padding: 12},
  card: {flexDirection: 'row', borderRadius: 20, marginBottom: 12, overflow: 'hidden', alignItems: 'center'},
  photo: {width: 100, height: 100, backgroundColor: '#D1D5DB'},
  info: {flex: 1, paddingHorizontal: 14},
  word: {fontSize: 26, fontWeight: '800'},
  roman: {fontSize: 16, fontWeight: '600'},
  hint: {fontSize: 11, marginTop: 4},
  empty: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24},
  emptyText: {fontSize: 18, fontWeight: '700'},
  emptySub: {fontSize: 14, marginTop: 6, textAlign: 'center'},
});
