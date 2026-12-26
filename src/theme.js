import React from 'react';

// Eight colour themes (pastel, except the dark one). Chosen in the side menu.
// accent = highlights, onAccent = text on an accent background.
export const THEMES = [
  {key: 'white', name: 'White', bg: '#FFFFFF', surface: '#F3F5F9', text: '#1F2430', subtext: '#6B7280', accent: '#7C9EF2', onAccent: '#1F2430', border: '#E3E7EF', dark: false},
  {key: 'grey', name: 'Dark grey', bg: '#2B2D31', surface: '#383B41', text: '#F2F3F5', subtext: '#A9ADB5', accent: '#A8B5FF', onAccent: '#1F2430', border: '#4A4D55', dark: true},
  {key: 'purple', name: 'Purple', bg: '#F6F1FF', surface: '#EBE1FF', text: '#2A2140', subtext: '#6F6590', accent: '#A78BFA', onAccent: '#2A2140', border: '#DCCFF7', dark: false},
  {key: 'blue', name: 'Blue', bg: '#EEF5FF', surface: '#DDEBFF', text: '#1B2A41', subtext: '#5F7391', accent: '#7DB5F5', onAccent: '#1B2A41', border: '#CFE0F7', dark: false},
  {key: 'red', name: 'Red', bg: '#FFF1F1', surface: '#FFE0E0', text: '#3A1E1E', subtext: '#8E6A6A', accent: '#F28B8B', onAccent: '#3A1E1E', border: '#F6CFCF', dark: false},
  {key: 'green', name: 'Green', bg: '#EEF9F1', surface: '#DDF1E3', text: '#1E3326', subtext: '#5E7F69', accent: '#86C99A', onAccent: '#1E3326', border: '#CBE6D3', dark: false},
  {key: 'yellow', name: 'Yellow', bg: '#FFF9E5', surface: '#FFF0BF', text: '#3A3010', subtext: '#85763A', accent: '#F2C94C', onAccent: '#3A3010', border: '#F3E3A0', dark: false},
  {key: 'orange', name: 'Orange', bg: '#FFF3E8', surface: '#FFE4CC', text: '#3A2412', subtext: '#8E6A4D', accent: '#F5A66B', onAccent: '#3A2412', border: '#F6D3B5', dark: false},
];

export const ThemeContext = React.createContext(THEMES[0]);
export const useTheme = () => React.useContext(ThemeContext);
export const themeByKey = key => THEMES.find(t => t.key === key) || THEMES[0];
