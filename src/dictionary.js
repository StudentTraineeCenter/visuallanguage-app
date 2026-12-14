import storage from './storage';
import {getDictionary} from './api';
import fallback from './dictionary.fallback.json';

const KEY = 'dictionary_v1';

// Order of preference: fresh from the server, the copy saved last time, the copy bundled in the app.
export async function loadDictionary() {
  try {
    const fresh = await getDictionary();
    await storage.setItem(KEY, JSON.stringify(fresh));
    return {dictionary: fresh, source: 'server'};
  } catch (e) {
    try {
      const cached = await storage.getItem(KEY);
      if (cached) {
        return {dictionary: JSON.parse(cached), source: 'cache'};
      }
    } catch (e2) {
      // ignore a broken cache
    }
    return {dictionary: fallback, source: 'bundled'};
  }
}

export function languagesFromDictionary(dictionary) {
  return Object.entries(dictionary.languages).map(([code, info]) => ({code, ...info}));
}

// The word for a class key ("cup") in a language, with English as the fallback.
export function wordFor(dictionary, label, lang) {
  const entry = dictionary && dictionary.words && dictionary.words[label];
  if (!entry) {
    return {text: label, roman: null};
  }
  const hit = entry[lang] || entry.en || {text: label};
  return {text: hit.text, roman: hit.roman || null};
}

export const fallbackDictionary = fallback;
