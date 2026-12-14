import React, {useEffect, useState} from 'react';
import {Pressable, StatusBar, StyleSheet, Text, View} from 'react-native';
import storage from './src/storage';
import {getLanguages} from './src/api';
import {
  fallbackDictionary,
  languagesFromDictionary,
  loadDictionary,
} from './src/dictionary';
import LanguageSlider from './src/components/LanguageSlider';
import CameraScreen from './src/screens/CameraScreen';
import LibraryScreen from './src/screens/LibraryScreen';

export default function App() {
  const [tab, setTab] = useState('camera');
  const [lang, setLang] = useState('en');
  const [dictionary, setDictionary] = useState(fallbackDictionary);
  const [languages, setLanguages] = useState(languagesFromDictionary(fallbackDictionary));
  const [source, setSource] = useState('bundled');
  const [libraryVersion, setLibraryVersion] = useState(0);

  useEffect(() => {
    (async () => {
      const saved = await storage.getItem('lang');
      if (saved) {
        setLang(saved);
      }
      const loaded = await loadDictionary();
      setDictionary(loaded.dictionary);
      setSource(loaded.source);
      try {
        setLanguages(await getLanguages());
      } catch (e) {
        setLanguages(languagesFromDictionary(loaded.dictionary));
      }
    })();
  }, []);

  const chooseLanguage = code => {
    setLang(code);
    storage.setItem('lang', code);
  };

  const current = languages.find(l => l.code === lang);
  const locale = current ? current.tts : 'en-US';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <View style={styles.header}>
        <Text style={styles.title}>Visual Language</Text>
        {source !== 'server' && <Text style={styles.offline}>offline dictionary</Text>}
      </View>
      <LanguageSlider languages={languages} selected={lang} onSelect={chooseLanguage} />

      <View style={styles.body}>
        <View style={[styles.flex, tab !== 'camera' && styles.hidden]}>
          <CameraScreen
            lang={lang}
            locale={locale}
            dictionary={dictionary}
            active={tab === 'camera'}
            onSaved={() => setLibraryVersion(v => v + 1)}
          />
        </View>
        <View style={[styles.flex, tab !== 'library' && styles.hidden]}>
          <LibraryScreen
            lang={lang}
            locale={locale}
            dictionary={dictionary}
            version={libraryVersion}
          />
        </View>
      </View>

      <View style={styles.tabs}>
        {[
          ['camera', 'Camera'],
          ['library', 'Library'],
        ].map(([key, name]) => (
          <Pressable key={key} style={styles.tab} onPress={() => setTab(key)}>
            <Text style={[styles.tabText, tab === key && styles.tabOn]}>{name}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1, backgroundColor: '#ffffff', paddingTop: StatusBar.currentHeight || 0},
  header: {flexDirection: 'row', alignItems: 'baseline', paddingHorizontal: 16, paddingTop: 8},
  title: {fontSize: 22, fontWeight: '800', color: '#111827'},
  offline: {marginLeft: 10, fontSize: 12, color: '#92400e'},
  body: {flex: 1},
  flex: {flex: 1},
  hidden: {display: 'none'},
  tabs: {flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#e5e7eb'},
  tab: {flex: 1, alignItems: 'center', paddingVertical: 14},
  tabText: {fontSize: 16, color: '#6b7280', fontWeight: '600'},
  tabOn: {color: '#2563eb'},
});
