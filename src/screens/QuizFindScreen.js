import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Pressable, StatusBar, StyleSheet, View} from 'react-native';
import {wordFor} from '../dictionary';
import {shuffle} from '../quiz/grade';
import {speak} from '../speech';
import {useTheme} from '../theme';
import {QUIZ_FIND_QUESTIONS, QUIZ_FIND_SECONDS} from '../tuning';
import {Text} from '../ui';

const pickTargets = dictionary => shuffle(Object.keys(dictionary.words)).slice(0, QUIZ_FIND_QUESTIONS);

// Quiz 2: see a word, find that object with the camera. Drawn on top of the camera screen.
export default function QuizFindScreen({lang, locale, dictionary, stableLabel, onNewQuestion, onExit}) {
  const theme = useTheme();
  const [targets, setTargets] = useState(() => pickTargets(dictionary));
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState('playing'); // 'playing' | 'correct' | 'wrong'
  const [seconds, setSeconds] = useState(QUIZ_FIND_SECONDS);
  const [found, setFound] = useState(0);
  const prevTargetRef = useRef(null);

  const done = index >= targets.length;
  const target = targets[index];
  const word = target ? wordFor(dictionary, target, lang) : null;

  useEffect(() => {
    if (!done) {
      setSeconds(QUIZ_FIND_SECONDS);
      setStatus('playing');
      onNewQuestion();
    }
  }, [index, targets]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (done || status !== 'playing') {
      return undefined;
    }
    const id = setInterval(() => setSeconds(s => Math.max(s - 1, 0)), 1000);
    return () => clearInterval(id);
  }, [done, status, index]);

  useEffect(() => {
    if (status === 'playing' && seconds === 0) {
      prevTargetRef.current = target;
      setStatus('wrong');
    }
  }, [seconds, status, target]);

  useEffect(() => {
    if (!done && status === 'playing' && stableLabel && stableLabel === target && stableLabel !== prevTargetRef.current) {
      prevTargetRef.current = target;
      setStatus('correct');
      setFound(f => f + 1);
      speak(word.text, locale);
    }
  }, [stableLabel, done, status, target]); // eslint-disable-line react-hooks/exhaustive-deps

  const restart = useCallback(() => {
    prevTargetRef.current = null;
    setTargets(pickTargets(dictionary));
    setIndex(0);
    setFound(0);
  }, [dictionary]);

  const top = (StatusBar.currentHeight || 24) + 8;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <View style={[styles.header, {top}]}>
        <Pressable onPress={onExit} accessibilityLabel="Close quiz" style={[styles.close, {backgroundColor: theme.surface}]}>
          <Text style={[styles.closeText, {color: theme.text}]}>✕</Text>
        </Pressable>
        {!done && (
          <Pressable onPress={() => speak(word.text, locale)} style={[styles.card, {backgroundColor: theme.surface, borderColor: theme.accent}]}>
            <Text style={[styles.small, {color: theme.subtext}]}>
              Find {index + 1}/{targets.length} · {seconds}s
            </Text>
            <Text style={[styles.word, {color: theme.text}]}>{word.text} 🔊</Text>
            {!!word.roman && <Text style={[styles.small, {color: theme.subtext}]}>{word.roman}</Text>}
          </Pressable>
        )}
      </View>

      <View style={styles.bottom} pointerEvents="box-none">
        {!done && status === 'playing' && (
          <Pressable
            onPress={() => {
              prevTargetRef.current = target;
              setStatus('wrong');
            }}
            style={[styles.button, {backgroundColor: theme.surface}]}>
            <Text style={[styles.buttonText, {color: theme.text}]}>Skip</Text>
          </Pressable>
        )}

        {!done && status !== 'playing' && (
          <View style={[styles.result, {backgroundColor: theme.bg}]}>
            <View style={[styles.mark, {backgroundColor: status === 'correct' ? '#22C55E' : '#EF4444'}]}>
              <Text style={styles.markText}>{status === 'correct' ? '✓' : '✕'}</Text>
            </View>
            <Text style={[styles.message, {color: theme.text}]}>
              {status === 'correct' ? 'Found it!' : `It was: ${wordFor(dictionary, target, 'en').text}`}
            </Text>
            <Pressable onPress={() => setIndex(i => i + 1)} style={[styles.button, {backgroundColor: theme.accent}]}>
              <Text style={[styles.buttonText, {color: theme.onAccent}]}>Next</Text>
            </Pressable>
          </View>
        )}

        {done && (
          <View style={[styles.result, {backgroundColor: theme.bg}]}>
            <Text style={[styles.message, {color: theme.text}]}>
              You found {found} of {targets.length}
            </Text>
            <Pressable onPress={restart} style={[styles.button, {backgroundColor: theme.accent}]}>
              <Text style={[styles.buttonText, {color: theme.onAccent}]}>Play again</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'flex-start'},
  close: {width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center'},
  closeText: {fontSize: 20, fontWeight: '800'},
  card: {flex: 1, marginLeft: 10, borderRadius: 20, borderWidth: 2, alignItems: 'center', paddingVertical: 10},
  small: {fontSize: 13},
  word: {fontSize: 30, fontWeight: '800'},
  bottom: {position: 'absolute', left: 16, right: 16, bottom: 48, alignItems: 'center'},
  result: {alignItems: 'center', borderRadius: 24, padding: 20, alignSelf: 'stretch'},
  mark: {width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center'},
  markText: {color: '#FFFFFF', fontSize: 40, fontWeight: '800'},
  message: {fontSize: 18, fontWeight: '700', textAlign: 'center', marginTop: 10},
  button: {paddingHorizontal: 32, paddingVertical: 12, borderRadius: 16, marginTop: 14},
  buttonText: {fontSize: 16, fontWeight: '700'},
});
