import React, {useState} from 'react';
import {Pressable, ScrollView, StatusBar, StyleSheet, View} from 'react-native';
import {checkHealth, getBaseUrl, setBaseUrl} from '../api';
import storage from '../storage';
import {useTheme} from '../theme';
import {Text, TextInput} from '../ui';

export default function AboutScreen({onBack}) {
  const theme = useTheme();
  const [url, setUrl] = useState(getBaseUrl());
  const [status, setStatus] = useState('');

  const save = async () => {
    const clean = url.trim().replace(/\/+$/, '');
    if (!/^https?:\/\/.+/.test(clean)) {
      setStatus('The address must start with http:// or https://');
      return;
    }
    setBaseUrl(clean);
    await storage.setItem('api_url', clean);
    setStatus('Testing…');
    try {
      const h = await checkHealth();
      setStatus(h.status === 'ok' ? `Connected ✓ (${h.backend})` : 'The server answers, but the model is not ready.');
    } catch (e) {
      setStatus(e.message);
    }
  };

  return (
    <View style={[styles.screen, {backgroundColor: theme.bg}]}>
      <View style={styles.header}>
        <Pressable onPress={onBack} accessibilityLabel="Close" style={[styles.close, {backgroundColor: theme.surface}]}>
          <Text style={[styles.closeText, {color: theme.text}]}>✕</Text>
        </Pressable>
        <Text style={[styles.title, {color: theme.text}]}>About & server</Text>
      </View>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={[styles.label, {color: theme.subtext}]}>AI SERVER ADDRESS</Text>
        <TextInput
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          autoCorrect={false}
          style={[styles.input, {color: theme.text, backgroundColor: theme.surface, borderColor: theme.accent}]}
        />
        <Pressable onPress={save} style={[styles.button, {backgroundColor: theme.accent}]}>
          <Text style={[styles.buttonText, {color: theme.onAccent}]}>Save and test</Text>
        </Pressable>
        {!!status && <Text style={[styles.text, {color: theme.text}]}>{status}</Text>}

        <Text style={[styles.label, {color: theme.subtext}]}>ABOUT</Text>
        <Text style={[styles.text, {color: theme.text}]}>
          Visual Language teaches vocabulary by looking around you. Graduation project (STC).
        </Text>
        <Text style={[styles.label, {color: theme.subtext}]}>CREDITS</Text>
        <Text style={[styles.text, {color: theme.text}]}>
          Model: NVIDIA TAO fine-tune of C-RADIOv2-L (NVIDIA Open Model License).{'\n'}
          Training and quiz pictures: Open Images (CC BY).{'\n'}
          Font: Comfortaa (SIL Open Font License).
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, paddingTop: (StatusBar.currentHeight || 24) + 8},
  header: {flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16},
  close: {width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center'},
  closeText: {fontSize: 20, fontWeight: '800'},
  title: {fontSize: 20, fontWeight: '800', marginLeft: 12},
  body: {padding: 20, paddingBottom: 60},
  label: {fontSize: 12, fontWeight: '700', letterSpacing: 1, marginTop: 20, marginBottom: 8},
  input: {borderWidth: 2, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15},
  button: {alignSelf: 'flex-start', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 16, marginTop: 12},
  buttonText: {fontSize: 15, fontWeight: '700'},
  text: {fontSize: 14, lineHeight: 22, marginTop: 10},
});
