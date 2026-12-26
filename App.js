import React, {useEffect, useState} from 'react';
import {BackHandler, StatusBar, StyleSheet, View} from 'react-native';
import {getLanguages, setBaseUrl} from './src/api';
import Drawer from './src/components/Drawer';
import WelcomeScreen from './src/components/WelcomeScreen';
import {
  fallbackDictionary,
  languagesFromDictionary,
  loadDictionary,
} from './src/dictionary';
import CameraScreen from './src/screens/CameraScreen';
import LibraryScreen from './src/screens/LibraryScreen';
import AboutScreen from './src/screens/AboutScreen';
import QuizFindScreen from './src/screens/QuizFindScreen';
import QuizTypeScreen from './src/screens/QuizTypeScreen';
import quizImages from './src/quiz/quizImages';
import storage from './src/storage';
import {ThemeContext, themeByKey} from './src/theme';
import {WELCOME_MIN_MS} from './src/tuning';

export default function App() {
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState('camera'); // 'camera' | 'library' | 'quizType' | 'quizFind' | 'about'
  const [menuOpen, setMenuOpen] = useState(false);
  const [lang, setLang] = useState('en');
  const [themeKey, setThemeKey] = useState('white');
  const [dictionary, setDictionary] = useState(fallbackDictionary);
  const [languages, setLanguages] = useState(languagesFromDictionary(fallbackDictionary));
  const [source, setSource] = useState('bundled');
  const [libraryVersion, setLibraryVersion] = useState(0);
  const [stableLabel, setStableLabel] = useState(null);
  const [resetSignal, setResetSignal] = useState(0);

  // the phone's back button closes the menu or goes back to the camera
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (menuOpen) {
        setMenuOpen(false);
        return true;
      }
      if (screen !== 'camera') {
        setScreen('camera');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [menuOpen, screen]);

  // Welcome screen: load settings and the dictionary, then open the camera
  useEffect(() => {
    (async () => {
      const started = Date.now();
      const savedLang = await storage.getItem('lang');
      const savedTheme = await storage.getItem('theme');
      const savedUrl = await storage.getItem('api_url');
      if (savedUrl) {
        setBaseUrl(savedUrl);
      }
      if (savedLang) {
        setLang(savedLang);
      }
      if (savedTheme) {
        setThemeKey(savedTheme);
      }
      const loaded = await loadDictionary();
      setDictionary(loaded.dictionary);
      setSource(loaded.source);
      try {
        setLanguages(await getLanguages());
      } catch (e) {
        setLanguages(languagesFromDictionary(loaded.dictionary));
      }
      const wait = WELCOME_MIN_MS - (Date.now() - started);
      if (wait > 0) {
        await new Promise(resolve => setTimeout(resolve, wait));
      }
      setReady(true);
    })();
  }, []);

  const theme = themeByKey(themeKey);
  const current = languages.find(l => l.code === lang) || languages[0];
  const locale = current ? current.tts : 'en-US';

  const chooseLanguage = code => {
    setLang(code);
    storage.setItem('lang', code);
  };

  const chooseTheme = key => {
    setThemeKey(key);
    storage.setItem('theme', key);
  };

  const go = name => {
    setMenuOpen(false);
    setStableLabel(null);
    setScreen(name);
  };
  const cameraOn = screen === 'camera' || screen === 'quizFind';

  return (
    <ThemeContext.Provider value={theme}>
      <View style={[styles.root, {backgroundColor: theme.bg}]}>
        <StatusBar
          translucent
          backgroundColor="transparent"
          barStyle={(ready && cameraOn) || theme.dark ? 'light-content' : 'dark-content'}
        />
        {!ready ? (
          <WelcomeScreen />
        ) : (
          <>
            <View style={[styles.flex, !cameraOn && styles.hidden]}>
              <CameraScreen
                lang={lang}
                locale={locale}
                languageLabel={current ? current.native : ''}
                dictionary={dictionary}
                active={cameraOn}
                mode={screen === 'quizFind' ? 'quiz' : 'explore'}
                onStable={setStableLabel}
                resetSignal={resetSignal}
                paused={menuOpen}
                onOpenMenu={() => setMenuOpen(true)}
                onSaved={() => setLibraryVersion(v => v + 1)}
              />
            </View>
            <View style={[styles.flex, screen !== 'library' && styles.hidden]}>
              <LibraryScreen
                lang={lang}
                locale={locale}
                dictionary={dictionary}
                version={libraryVersion}
                onBack={() => setScreen('camera')}
              />
            </View>
            {screen === 'quizType' && (
              <View style={styles.flex}>
                <QuizTypeScreen
                  lang={lang}
                  locale={locale}
                  dictionary={dictionary}
                  images={quizImages}
                  onExit={() => go('camera')}
                />
              </View>
            )}
            {screen === 'quizFind' && (
              <QuizFindScreen
                lang={lang}
                locale={locale}
                dictionary={dictionary}
                stableLabel={stableLabel}
                onNewQuestion={() => {
                  setStableLabel(null);
                  setResetSignal(n => n + 1);
                }}
                onExit={() => go('camera')}
              />
            )}
            {screen === 'about' && (
              <View style={styles.flex}>
                <AboutScreen onBack={() => go('camera')} />
              </View>
            )}
            <Drawer
              open={menuOpen}
              onClose={() => setMenuOpen(false)}
              languages={languages}
              lang={lang}
              onLanguage={chooseLanguage}
              themeKey={themeKey}
              onTheme={chooseTheme}
              onCamera={() => go('camera')}
              onLibrary={() => go('library')}
              onQuizType={() => go('quizType')}
              onQuizFind={() => go('quizFind')}
              onAbout={() => go('about')}
              source={source}
            />
          </>
        )}
      </View>
    </ThemeContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1},
  flex: {flex: 1},
  hidden: {display: 'none'},
});
