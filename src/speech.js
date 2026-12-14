import {Platform} from 'react-native';
import Speech from '@mhpdev/react-native-speech';

// Says a word aloud with the phone's own voice. locale: for example "el-GR".
// missingVoice = the phone reports no voice for that language (the user can install one).
export async function speak(text, locale) {
  try {
    let missingVoice = false;
    try {
      const voices = await Speech.getAvailableVoices(locale);
      missingVoice = !voices || voices.length === 0;
    } catch (e) {
      // the voice list is only a hint; still try to speak
    }
    await Speech.stop();
    await Speech.speak(text, {language: locale});
    return {ok: true, missingVoice};
  } catch (e) {
    return {ok: false, missingVoice: false, message: String((e && e.message) || e)};
  }
}

export function installVoices() {
  if (Platform.OS === 'android') {
    return Speech.openVoiceDataInstaller().catch(() => {});
  }
  return Promise.resolve();
}
