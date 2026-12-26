import React, {useEffect, useRef} from 'react';
import {Animated, Pressable, StyleSheet, View} from 'react-native';
import {Text} from '../ui';
import {useTheme} from '../theme';

// The word bubble above the target frame. Tap it to hear the word.
export default function Bubble({word, note, onSpeak, onNote}) {
  const theme = useTheme();
  const scale = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    scale.setValue(0.6);
    Animated.spring(scale, {toValue: 1, friction: 5, useNativeDriver: true}).start();
  }, [word.text, scale]);

  return (
    <Animated.View
      style={[
        styles.bubble,
        {backgroundColor: theme.surface, borderColor: theme.accent, transform: [{scale}]},
      ]}>
      <Pressable onPress={onSpeak} style={styles.row}>
        <View style={styles.texts}>
          <Text style={[styles.word, {color: theme.text}]}>{word.text}</Text>
          {!!word.roman && <Text style={[styles.roman, {color: theme.accent}]}>{word.roman}</Text>}
        </View>
        <Text style={styles.speaker}>🔊</Text>
      </Pressable>
      {!!note && (
        <Pressable onPress={onNote}>
          <Text style={[styles.note, {color: theme.subtext}]}>{note}</Text>
        </Pressable>
      )}
      <View style={[styles.tail, {backgroundColor: theme.surface, borderColor: theme.accent}]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    minWidth: 160,
    maxWidth: 320,
    borderRadius: 24,
    borderWidth: 2,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
  },
  row: {flexDirection: 'row', alignItems: 'center'},
  texts: {alignItems: 'center', flexShrink: 1},
  word: {fontSize: 34, fontWeight: '800'},
  roman: {fontSize: 18, fontWeight: '600'},
  speaker: {fontSize: 30, marginLeft: 14},
  note: {fontSize: 12, marginTop: 6, textDecorationLine: 'underline', textAlign: 'center'},
  tail: {
    position: 'absolute',
    bottom: -9,
    width: 16,
    height: 16,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    transform: [{rotate: '45deg'}],
  },
});
