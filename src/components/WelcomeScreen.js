import React, {useEffect, useRef} from 'react';
import {ActivityIndicator, Animated, Image, StyleSheet, View} from 'react-native';
import {useTheme} from '../theme';
import {Text} from '../ui';

export default function WelcomeScreen() {
  const theme = useTheme();
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, {toValue: 1, duration: 600, useNativeDriver: true}).start();
  }, [fade]);

  return (
    <View style={[styles.screen, {backgroundColor: theme.bg}]}>
      <Animated.View style={[styles.center, {opacity: fade}]}>
        <View style={styles.card}>
          <Image source={require('../assets/logo.png')} style={styles.logo} resizeMode="contain" />
        </View>
        <Text style={[styles.tagline, {color: theme.subtext}]}>Point at an object. Learn its name.</Text>
        <ActivityIndicator color={theme.accent} style={styles.spinner} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  center: {alignItems: 'center', paddingHorizontal: 32},
  card: {backgroundColor: '#FFFFFF', borderRadius: 32, padding: 20},
  logo: {width: 270, height: 180},
  tagline: {fontSize: 15, marginTop: 24, textAlign: 'center'},
  spinner: {marginTop: 28},
});
