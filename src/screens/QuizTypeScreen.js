import React, {useCallback, useState} from 'react';
import {Image, Pressable, ScrollView, StatusBar, StyleSheet, View} from 'react-native';
import {wordFor} from '../dictionary';
import {feedbackText, gradeAnswer, shuffle} from '../quiz/grade';
import {speak} from '../speech';
import {useTheme} from '../theme';
import {QUIZ_TYPE_QUESTIONS} from '../tuning';
import {Text, TextInput} from '../ui';

const MARKS = {
  correct: {sign: '✓', color: '#22C55E'},
  close: {sign: '!', color: '#EAB308'},
  wrong: {sign: '✕', color: '#EF4444'},
};

function newRound(images) {
  const labels = Object.keys(images).filter(k => images[k].length > 0);
  if (labels.length === 0) {
    return [];
  }
  const round = [];
  let pool = [];
  while (round.length < QUIZ_TYPE_QUESTIONS) {
    if (pool.length === 0) {
      pool = shuffle(labels);
    }
    const label = pool.pop();
    const list = images[label];
    round.push({label, image: list[Math.floor(Math.random() * list.length)]});
  }
  return round;
}

// Quiz 1: see a picture, type the word in the language you are learning.
export default function QuizTypeScreen({lang, locale, dictionary, images, onExit}) {
  const theme = useTheme();
  const [round, setRound] = useState(() => newRound(images));
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState(null);
  const [score, setScore] = useState({correct: 0, close: 0, wrong: 0});

  const restart = useCallback(() => {
    setRound(newRound(images));
    setIndex(0);
    setTyped('');
    setResult(null);
    setScore({correct: 0, close: 0, wrong: 0});
  }, [images]);

  const done = round.length > 0 && index >= round.length;
  const question = round[index];
  const word = question ? wordFor(dictionary, question.label, lang) : null;
  const info = dictionary.languages[lang] || {};

  const check = () => {
    if (result || !typed.trim()) {
      return;
    }
    const graded = gradeAnswer(typed, word.text, {roman: word.roman, lang});
    setResult(graded);
    setScore(s => ({...s, [graded.verdict]: s[graded.verdict] + 1}));
  };

  const next = () => {
    setTyped('');
    setResult(null);
    setIndex(i => i + 1);
  };

  return (
    <View style={[styles.screen, {backgroundColor: theme.bg}]}>
      <View style={styles.header}>
        <Pressable onPress={onExit} accessibilityLabel="Close quiz" style={[styles.close, {backgroundColor: theme.surface}]}>
          <Text style={[styles.closeText, {color: theme.text}]}>✕</Text>
        </Pressable>
        <Text style={[styles.title, {color: theme.text}]}>Type the word</Text>
        <Text style={[styles.progress, {color: theme.subtext}]}>
          {round.length > 0 && !done ? `${index + 1}/${round.length}` : ''}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {round.length === 0 && (
          <Text style={[styles.message, {color: theme.text}]}>
            No quiz pictures yet. Run tools/make_quiz_images.py and reload the app.
          </Text>
        )}

        {done && (
          <View style={styles.center}>
            <Text style={[styles.big, {color: theme.text}]}>Round finished</Text>
            <Text style={[styles.message, {color: theme.text}]}>
              ✓ {score.correct}    ! {score.close}    ✕ {score.wrong}
            </Text>
            <Pressable onPress={restart} style={[styles.button, {backgroundColor: theme.accent}]}>
              <Text style={[styles.buttonText, {color: theme.onAccent}]}>Play again</Text>
            </Pressable>
          </View>
        )}

        {question && (
          <View style={styles.center}>
            <Image source={question.image} style={styles.picture} resizeMode="cover" />
            <TextInput
              value={typed}
              onChangeText={setTyped}
              onSubmitEditing={check}
              editable={!result}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder={`Type it in ${info.native || lang}`}
              placeholderTextColor={theme.subtext}
              style={[styles.input, {color: theme.text, backgroundColor: theme.surface, borderColor: theme.accent}]}
            />
            {!result ? (
              <Pressable onPress={check} style={[styles.button, {backgroundColor: theme.accent}]}>
                <Text style={[styles.buttonText, {color: theme.onAccent}]}>Check</Text>
              </Pressable>
            ) : (
              <View style={styles.center}>
                <View style={[styles.mark, {backgroundColor: MARKS[result.verdict].color}]}>
                  <Text style={styles.markText}>{MARKS[result.verdict].sign}</Text>
                </View>
                <Text style={[styles.message, {color: theme.text}]}>{feedbackText(result, word.text)}</Text>
                {!!word.roman && <Text style={[styles.roman, {color: theme.subtext}]}>{word.roman}</Text>}
                <View style={styles.row}>
                  <Pressable onPress={() => speak(word.text, locale)} style={[styles.button, {backgroundColor: theme.surface}]}>
                    <Text style={[styles.buttonText, {color: theme.text}]}>🔊 Listen</Text>
                  </Pressable>
                  <Pressable onPress={next} style={[styles.button, styles.gap, {backgroundColor: theme.accent}]}>
                    <Text style={[styles.buttonText, {color: theme.onAccent}]}>Next</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, paddingTop: (StatusBar.currentHeight || 24) + 8},
  header: {flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16},
  close: {width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center'},
  closeText: {fontSize: 20, fontWeight: '800'},
  title: {flex: 1, fontSize: 20, fontWeight: '800', marginLeft: 12},
  progress: {fontSize: 15, fontWeight: '700'},
  body: {padding: 20, paddingBottom: 60},
  center: {alignItems: 'center', alignSelf: 'stretch'},
  picture: {width: 240, height: 240, borderRadius: 24, backgroundColor: '#D1D5DB'},
  input: {alignSelf: 'stretch', borderWidth: 2, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, fontSize: 20, marginTop: 20, textAlign: 'center'},
  button: {paddingHorizontal: 28, paddingVertical: 12, borderRadius: 16, marginTop: 16},
  buttonText: {fontSize: 16, fontWeight: '700'},
  row: {flexDirection: 'row'},
  gap: {marginLeft: 12},
  mark: {width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginTop: 20},
  markText: {color: '#FFFFFF', fontSize: 40, fontWeight: '800'},
  message: {fontSize: 17, textAlign: 'center', marginTop: 12},
  roman: {fontSize: 15, marginTop: 4},
  big: {fontSize: 26, fontWeight: '800', marginTop: 40},
});
