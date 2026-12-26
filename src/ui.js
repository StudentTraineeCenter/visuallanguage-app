import React from 'react';
import {StyleSheet, Text as RNText, TextInput as RNTextInput} from 'react-native';

// Every text in the app goes through here, so the whole app uses the Comfortaa font.
// (Android finds the font files in android/app/src/main/assets/fonts/.)
const REGULAR = 'Comfortaa-Regular';
const BOLD = 'Comfortaa-Bold';

function withFont(style) {
  const flat = StyleSheet.flatten(style) || {};
  const {fontWeight, ...rest} = flat;
  const bold = fontWeight === 'bold' || Number(fontWeight) >= 600;
  return {...rest, fontFamily: rest.fontFamily || (bold ? BOLD : REGULAR)};
}

export const Text = ({style, ...props}) => <RNText {...props} style={withFont(style)} />;
export const TextInput = ({style, ...props}) => <RNTextInput {...props} style={withFont(style)} />;
