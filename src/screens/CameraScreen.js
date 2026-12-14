import React, {useCallback, useEffect, useRef, useState} from 'react';
import {ActivityIndicator, Pressable, StyleSheet, Text, View} from 'react-native';
import {Camera, useCameraPermission, usePhotoOutput} from 'react-native-vision-camera';
import {unlink} from '@dr.pogodin/react-native-fs';
import {predictPhoto} from '../api';
import {SCAN_INTERVAL_MS} from '../config';
import {wordFor} from '../dictionary';
import {library} from '../library';
import {installVoices, speak} from '../speech';

export default function CameraScreen({lang, locale, dictionary, active, onSaved}) {
  const {hasPermission, requestPermission} = useCameraPermission();
  const photoOutput = usePhotoOutput();

  const busyRef = useRef(false); // never send two photos at the same time
  const tempRef = useRef(null); // the newest temporary photo
  const [busy, setBusy] = useState(false);
  const [auto, setAuto] = useState(false);
  const [result, setResult] = useState(null); // {response, path}
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  const scan = useCallback(async () => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setError('');
    try {
      const file = await photoOutput.capturePhotoToFile({}, {});
      const response = await predictPhoto(file.filePath, lang);
      const previous = tempRef.current;
      tempRef.current = file.filePath;
      setResult({response, path: file.filePath});
      setSaved(false);
      setNote('');
      if (previous) {
        unlink(previous).catch(() => {}); // saved photos are copied, so the temp file can go
      }
    } catch (e) {
      setError(e.message || 'Something went wrong.');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [photoOutput, lang]);

  // "Auto scan": keep looking while this screen is open
  useEffect(() => {
    if (!auto || !active || !hasPermission) {
      return undefined;
    }
    const id = setInterval(scan, SCAN_INTERVAL_MS);
    return () => clearInterval(id);
  }, [auto, active, hasPermission, scan]);

  const label = result ? result.response.label : null;
  const confident = result ? result.response.status === 'ok' : false;
  const word = label ? wordFor(dictionary, label, lang) : null;
  const english = label && lang !== 'en' ? wordFor(dictionary, label, 'en').text : null;

  const say = async () => {
    if (!word) {
      return;
    }
    const r = await speak(word.text, locale);
    if (!r.ok) {
      setNote('Could not speak this word.');
    } else if (r.missingVoice) {
      setNote(`No ${locale} voice found on this phone. Tap here to install one.`);
    } else {
      setNote('');
    }
  };

  const save = async () => {
    if (!result || !confident || saved) {
      return;
    }
    try {
      await library.add(result.path, label);
      setSaved(true);
      if (onSaved) {
        onSaved();
      }
    } catch (e) {
      setError('Could not save the photo.');
    }
  };

  if (!hasPermission) {
    return (
      <View style={styles.center}>
        <Text style={styles.big}>Camera permission is needed</Text>
        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Allow camera</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <Camera style={styles.flex} device="back" isActive={active} outputs={[photoOutput]} />

      <View style={styles.panel}>
        {!!error && <Text style={styles.error}>{error}</Text>}

        {word && confident && (
          <Pressable onPress={say} style={styles.wordBox}>
            <Text style={styles.word}>{word.text} 🔊</Text>
            {!!word.roman && <Text style={styles.roman}>{word.roman}</Text>}
            {!!english && <Text style={styles.english}>{english}</Text>}
          </Pressable>
        )}

        {word && !confident && (
          <View style={styles.wordBox}>
            <Text style={styles.unsure}>Not sure. Move closer and keep the object in the middle.</Text>
            {result.response.top.map((t, i) => (
              <Text key={`${t.label}-${i}`} style={styles.english}>
                {wordFor(dictionary, t.label, lang).text} · {Math.round(t.confidence * 100)}%
              </Text>
            ))}
          </View>
        )}

        {!word && !error && (
          <Text style={styles.hint}>
            {busy ? 'Looking…' : 'Point the camera at an object and tap Scan.'}
          </Text>
        )}

        {!!note && (
          <Pressable onPress={installVoices}>
            <Text style={styles.note}>{note}</Text>
          </Pressable>
        )}

        <View style={styles.row}>
          <Pressable
            style={[styles.small, auto && styles.smallOn]}
            onPress={() => setAuto(!auto)}>
            <Text style={[styles.smallText, auto && styles.smallTextOn]}>
              {auto ? 'Auto: on' : 'Auto: off'}
            </Text>
          </Pressable>

          <Pressable style={styles.shutter} onPress={scan} disabled={busy}>
            {busy ? <ActivityIndicator color="#2563eb" /> : null}
          </Pressable>

          <Pressable
            style={[styles.small, (!confident || saved) && styles.smallOff]}
            onPress={save}
            disabled={!confident || saved}>
            <Text style={styles.smallText}>{saved ? 'Saved ✓' : 'Save'}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  center: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24},
  big: {fontSize: 18, fontWeight: '600', color: '#111827', marginBottom: 16},
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    alignItems: 'center',
  },
  wordBox: {alignItems: 'center', marginBottom: 8},
  word: {fontSize: 40, fontWeight: '800', color: '#111827'},
  roman: {fontSize: 20, color: '#2563eb'},
  english: {fontSize: 14, color: '#6b7280', marginTop: 2},
  unsure: {fontSize: 15, color: '#92400e', textAlign: 'center', marginBottom: 4},
  hint: {fontSize: 15, color: '#6b7280', marginBottom: 8, textAlign: 'center'},
  error: {fontSize: 14, color: '#b91c1c', textAlign: 'center', marginBottom: 8},
  note: {fontSize: 13, color: '#92400e', textDecorationLine: 'underline', marginBottom: 8},
  row: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%'},
  small: {
    minWidth: 96,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#eef1f6',
    alignItems: 'center',
  },
  smallOn: {backgroundColor: '#2563eb'},
  smallOff: {opacity: 0.4},
  smallText: {fontSize: 15, fontWeight: '600', color: '#111827'},
  smallTextOn: {color: '#ffffff'},
  shutter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 5,
    borderColor: '#2563eb',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {backgroundColor: '#2563eb', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12},
  buttonText: {color: '#ffffff', fontSize: 16, fontWeight: '600'},
});
