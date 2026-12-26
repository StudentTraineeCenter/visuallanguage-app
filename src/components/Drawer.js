import React, {useEffect, useRef, useState} from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import {THEMES, useTheme} from '../theme';
import {Text} from '../ui';

// The side menu that slides in from the left. The X (or the dark area, or the phone's back button) closes it.
export default function Drawer({
  open,
  onClose,
  languages,
  lang,
  onLanguage,
  themeKey,
  onTheme,
  onCamera,
  onLibrary,
  onQuizType,
  onQuizFind,
  onAbout,
  source,
}) {
  const theme = useTheme();
  const {width} = useWindowDimensions();
  const panelWidth = Math.min(340, Math.round(width * 0.84));
  const x = useRef(new Animated.Value(-panelWidth)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setVisible(true);
      Animated.parallel([
        Animated.timing(x, {toValue: 0, duration: 220, useNativeDriver: true}),
        Animated.timing(fade, {toValue: 1, duration: 220, useNativeDriver: true}),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(x, {toValue: -panelWidth, duration: 200, useNativeDriver: true}),
        Animated.timing(fade, {toValue: 0, duration: 200, useNativeDriver: true}),
      ]).start(() => setVisible(false));
    }
  }, [open, panelWidth, x, fade]);

  if (!visible) {
    return null;
  }

  const Row = ({label, sub, onPress, selected}) => (
    <Pressable
      onPress={onPress}
      style={[styles.row, {backgroundColor: selected ? theme.accent : theme.surface}]}>
      <Text style={[styles.rowMain, {color: selected ? theme.onAccent : theme.text}]}>{label}</Text>
      {!!sub && <Text style={[styles.rowSub, {color: selected ? theme.onAccent : theme.subtext}]}>{sub}</Text>}
    </Pressable>
  );

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.scrim, {opacity: fade}]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      <Animated.View
        style={[
          styles.panel,
          {width: panelWidth, backgroundColor: theme.bg, transform: [{translateX: x}]},
        ]}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.head}>
            <Text style={[styles.title, {color: theme.text}]}>Menu</Text>
            <Pressable
              onPress={onClose}
              accessibilityLabel="Close menu"
              style={[styles.close, {backgroundColor: theme.surface}]}>
              <Text style={[styles.closeText, {color: theme.text}]}>✕</Text>
            </Pressable>
          </View>

          <Row label="📷 Camera" onPress={onCamera} />

          <Text style={[styles.section, {color: theme.subtext}]}>LANGUAGE I'M LEARNING</Text>
          {languages.map(l => (
            <Row
              key={l.code}
              label={l.native}
              sub={`${l.name}${l.status === 'draft' ? ' · draft' : ''}`}
              selected={l.code === lang}
              onPress={() => onLanguage(l.code)}
            />
          ))}

          <Text style={[styles.section, {color: theme.subtext}]}>MY WORDS</Text>
          <Row label="📚 Saved words" onPress={onLibrary} />

          <Text style={[styles.section, {color: theme.subtext}]}>QUIZZES</Text>
          <Row label="✏️ Type the word" sub="see a picture, write the word" onPress={onQuizType} />
          <Row label="🎯 Find the object" sub="see a word, find it with the camera" onPress={onQuizFind} />

          <Text style={[styles.section, {color: theme.subtext}]}>COLOUR THEME</Text>
          <View style={styles.swatches}>
            {THEMES.map(t => (
              <Pressable
                key={t.key}
                onPress={() => onTheme(t.key)}
                accessibilityLabel={`${t.name} theme`}
                style={[
                  styles.swatch,
                  {
                    backgroundColor: t.dark ? t.bg : t.accent,
                    borderColor: t.key === themeKey ? theme.text : theme.border,
                  },
                ]}>
                <Text style={styles.check}>{t.key === themeKey ? '✓' : ''}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.section, {color: theme.subtext}]}>MORE</Text>
          <Row label="ℹ️ About & server" onPress={onAbout} />

          <Text style={[styles.footer, {color: theme.subtext}]}>
            {source === 'server' ? 'Connected to the server' : 'Offline dictionary (server not reached)'}
          </Text>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: {...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.45)'},
  panel: {position: 'absolute', left: 0, top: 0, bottom: 0},
  content: {paddingTop: (StatusBar.currentHeight || 24) + 12, paddingHorizontal: 16, paddingBottom: 48},
  head: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12},
  title: {fontSize: 26, fontWeight: '800'},
  close: {width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center'},
  closeText: {fontSize: 20, fontWeight: '800'},
  section: {fontSize: 12, fontWeight: '700', letterSpacing: 1, marginTop: 20, marginBottom: 8},
  row: {borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 8},
  rowMain: {fontSize: 17, fontWeight: '700'},
  rowSub: {fontSize: 12, marginTop: 2},
  swatches: {flexDirection: 'row', flexWrap: 'wrap'},
  swatch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 3,
    marginRight: 12,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {fontSize: 18, fontWeight: '800', color: '#1F2430'},
  footer: {fontSize: 12, marginTop: 24},
});
