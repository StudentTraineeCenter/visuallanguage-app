import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Animated, Pressable, StatusBar, StyleSheet, View, useWindowDimensions} from 'react-native';
import {Text} from '../ui';
import {Camera, useCameraPermission, usePhotoOutput} from 'react-native-vision-camera';
import {Platform} from 'react-native';
import {unlink} from '@dr.pogodin/react-native-fs';
import {predictPhoto} from '../api';
import Bubble from '../components/Bubble';
import {wordFor} from '../dictionary';
import {library} from '../library';
import {installVoices, speak} from '../speech';
import {createStabilizer} from '../stability';
import {useTheme} from '../theme';
import {SCAN_INTERVAL_MS, TOAST_MS} from '../tuning';

const trash = path => {
  if (Platform.OS !== 'ios' && path) { unlink(path).catch(() => {}); // already gone is fine
  }
};

export default function CameraScreen({
  lang,
  locale,
  languageLabel,
  dictionary,
  active,
  paused,
  onOpenMenu,
  onSaved,
  mode = 'explore',
  onStable,
  resetSignal,
}) {
  const quiz = mode === 'quiz';
  const theme = useTheme();
  const {width, height} = useWindowDimensions();
  const {hasPermission, requestPermission} = useCameraPermission();
  const photoOutput = usePhotoOutput();

  const busyRef = useRef(false); // never send two photos at the same time
  const savingRef = useRef(false); // pause scanning while a photo is being saved
  const stabilizer = useRef(createStabilizer()).current;
  const stableRef = useRef(null); // {label, path}: the object the AI is sure about
  const toastTimer = useRef(null);
  const flash = useRef(new Animated.Value(0)).current;

  const [stable, setStable] = useState(null);
  const [looking, setLooking] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = message => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), TOAST_MS);
  };

  const scan = useCallback(async () => {
    if (busyRef.current || savingRef.current) {
      return;
    }
    busyRef.current = true;
    setLooking(true);
    try {
      const file = await photoOutput.capturePhotoToFile({containerFormat: 'jpeg'}, {});
      const response = await predictPhoto(file.filePath, lang);
      setError('');
      const label = response.status === 'ok' ? response.label : null;
      const stableLabel = stabilizer.push(label);

      const old = stableRef.current ? stableRef.current.path : null;
      let next = stableRef.current;
      if (!stableLabel) {
        next = null;
      } else if (label === stableLabel) {
        next = {label: stableLabel, path: file.filePath};
      }
      stableRef.current = next;
      setStable(next);

      if (old && (!next || next.path !== old)) {
        trash(old);
      }
      if (!next || next.path !== file.filePath) {
        trash(file.filePath); // this photo is not needed any more
      }
    } catch (e) {
      const message = String((e && e.message) || e).split('\n')[0];
      // The camera needs a moment to start: that is not a real error, the next scan simply works
      if (!/not yet attached/i.test(message)) {
        setError(message.length > 110 ? `${message.slice(0, 107)}…` : message || 'Something went wrong.');
      }
    } finally {
      busyRef.current = false;
      setLooking(false);
    }
  }, [photoOutput, lang, stabilizer]);

  // Keep looking while the camera screen is open (and the menu is closed)
  useEffect(() => {
    if (!active || !hasPermission || paused) {
      return undefined;
    }
    const first = setTimeout(scan, 600); // give the camera a moment to start
    const id = setInterval(scan, SCAN_INTERVAL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [active, hasPermission, paused, scan]);

  // Leaving the camera screen: forget the current object
  useEffect(() => {
    if (!active) {
      stabilizer.reset();
      trash(stableRef.current ? stableRef.current.path : null);
      stableRef.current = null;
      setStable(null);
    }
  }, [active, stabilizer]);

  // tell the quiz which object the AI is sure about
  const stableLabel = stable ? stable.label : null;
  useEffect(() => {
    if (onStable) {
      onStable(stableLabel);
    }
  }, [stableLabel]); // eslint-disable-line react-hooks/exhaustive-deps

  // a new quiz question: forget what was seen before
  useEffect(() => {
    stabilizer.reset();
    trash(stableRef.current ? stableRef.current.path : null);
    stableRef.current = null;
    setStable(null);
  }, [resetSignal, stabilizer]);

  const word = stable ? wordFor(dictionary, stable.label, lang) : null;

  const say = async () => {
    if (!word) {
      return;
    }
    const result = await speak(word.text, locale);
    if (!result.ok) {
      setNote('Could not speak this word.');
    } else if (result.missingVoice) {
      setNote('No voice for this language on the phone. Tap to install one.');
    } else {
      setNote('');
    }
  };

  const snapshot = async () => {
    if (!stableRef.current) {
      showToast('Aim the frame at an object first');
      return;
    }
    savingRef.current = true;
    try {
      await library.add(stableRef.current.path, stableRef.current.label);
      Animated.sequence([
        Animated.timing(flash, {toValue: 0.7, duration: 60, useNativeDriver: true}),
        Animated.timing(flash, {toValue: 0, duration: 220, useNativeDriver: true}),
      ]).start();
      showToast('Saved to your library ✓');
      if (onSaved) {
        onSaved();
      }
    } catch (e) {
      showToast('Could not save the photo');
    } finally {
      savingRef.current = false;
    }
  };

  if (!hasPermission) {
    return (
      <View style={[styles.center, {backgroundColor: theme.bg}]}>
        <Text style={[styles.permissionText, {color: theme.text}]}>
          The camera is needed to recognize objects
        </Text>
        <Pressable
          style={[styles.permissionButton, {backgroundColor: theme.accent}]}
          onPress={requestPermission}>
          <Text style={[styles.permissionButtonText, {color: theme.onAccent}]}>Allow camera</Text>
        </Pressable>
      </View>
    );
  }

  const top = (StatusBar.currentHeight || 24) + 8;
  const frameSize = Math.round(Math.min(width * 0.72, height * 0.42));
  const frameTop = Math.round(height * 0.3);
  const bubbleTop = Math.max(frameTop - 124, top + 56);

  return (
    <View style={styles.flex}>
      <Camera style={StyleSheet.absoluteFill} device="back" isActive={active} photoQualityBalance="speed" outputs={[photoOutput]} />

      <View
        pointerEvents="none"
        style={[
          styles.frame,
          {
            left: Math.round((width - frameSize) / 2),
            top: frameTop,
            width: frameSize,
            height: frameSize,
            borderColor: stable ? theme.accent : 'rgba(255,255,255,0.75)',
          },
        ]}
      />

      {!quiz && word && (
        <View style={[styles.bubbleWrap, {top: bubbleTop, width}]}>
          <Bubble
            word={word}
            note={note}
            onSpeak={say}
            onNote={installVoices}
          />
        </View>
      )}

      {!quiz && !word && (
        <View pointerEvents="none" style={[styles.hintWrap, {top: frameTop + frameSize + 14, width}]}>
          <Text style={styles.hint}>{looking ? 'Looking…' : 'Aim the frame at an object'}</Text>
        </View>
      )}

      {quiz && (
        <View pointerEvents="none" style={[styles.hintWrap, {top: frameTop + frameSize + 14, width}]}>
          <Text style={styles.hint}>
            {word ? `Seeing: ${word.text}` : looking ? 'Scanning…' : 'Point at the object'}
          </Text>
        </View>
      )}

      {!quiz && (
      <View style={[styles.topBar, {top}]}>
        <Pressable
          onPress={onOpenMenu}
          accessibilityLabel="Open menu"
          style={[styles.menuButton, {backgroundColor: theme.surface}]}>
          <Text style={[styles.menuIcon, {color: theme.text}]}>☰</Text>
        </Pressable>
        <Pressable onPress={onOpenMenu} style={[styles.langChip, {backgroundColor: theme.surface}]}>
          <Text style={[styles.langText, {color: theme.text}]}>{languageLabel}</Text>
        </Pressable>
      </View>
      )}

      {!!error && (
        <View style={[styles.errorWrap, {top: quiz ? top + 190 : top + 58}]}>
          <Text style={styles.error}>{error}</Text>
        </View>
      )}

      {!!toast && (
        <View style={styles.toastWrap} pointerEvents="none">
          <Text style={styles.toast}>{toast}</Text>
        </View>
      )}

      {!quiz && (
      <View style={styles.bottom}>
        <Pressable
          onPress={snapshot}
          accessibilityLabel="Save to library"
          style={[styles.shutter, {borderColor: theme.accent, opacity: stable ? 1 : 0.55}]}>
          <View style={[styles.shutterInner, {backgroundColor: theme.accent}]} />
        </Pressable>
      </View>
      )}

      <Animated.View pointerEvents="none" style={[styles.flash, {opacity: flash}]} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1, backgroundColor: '#000000'},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24},
  permissionText: {fontSize: 18, fontWeight: '700', textAlign: 'center', marginBottom: 16},
  permissionButton: {paddingHorizontal: 24, paddingVertical: 12, borderRadius: 16},
  permissionButtonText: {fontSize: 16, fontWeight: '700'},
  frame: {position: 'absolute', borderWidth: 3, borderRadius: 32},
  bubbleWrap: {position: 'absolute', alignItems: 'center'},
  hintWrap: {position: 'absolute', alignItems: 'center'},
  hint: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.45)',
paddingHorizontal: 14,
paddingVertical: 6,
borderRadius: 14,
overflow: 'hidden',
},
topBar: {position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center'},
menuButton: {width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center'},
menuIcon: {fontSize: 22, fontWeight: '700'},
langChip: {marginLeft: 10, paddingHorizontal: 14, height: 36, borderRadius: 18, justifyContent: 'center'},
langText: {fontSize: 14, fontWeight: '700'},
errorWrap: {position: 'absolute', left: 16, right: 16, alignItems: 'center'},
error: {
color: '#FFFFFF',
backgroundColor: 'rgba(185,28,28,0.92)',
paddingHorizontal: 14,
paddingVertical: 8,
borderRadius: 14,
overflow: 'hidden',
textAlign: 'center',
fontSize: 13,
},
toastWrap: {position: 'absolute', left: 0, right: 0, bottom: 150, alignItems: 'center'},
toast: {
color: '#FFFFFF',
backgroundColor: 'rgba(0,0,0,0.7)',
paddingHorizontal: 16,
paddingVertical: 8,
borderRadius: 16,
overflow: 'hidden',
fontSize: 14,
fontWeight: '600',
},
bottom: {position: 'absolute', left: 0, right: 0, bottom: 48, alignItems: 'center'},
shutter: {
width: 78,
height: 78,
borderRadius: 39,
borderWidth: 5,
backgroundColor: 'rgba(255,255,255,0.2)',
alignItems: 'center',
justifyContent: 'center',
},
shutterInner: {width: 54, height: 54, borderRadius: 27},
flash: {...StyleSheet.absoluteFillObject, backgroundColor: '#FFFFFF'},
});


