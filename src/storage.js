import {
  DocumentDirectoryPath,
  exists,
  mkdir,
  readFile,
  writeFile,
} from '@dr.pogodin/react-native-fs';

// A tiny key-value store kept in files inside the app's private folder
// (replaces AsyncStorage, which does not build with the newest React Native yet).
const dir = `${DocumentDirectoryPath.replace(/\/$/, '')}/kv`;
const fileFor = key => `${dir}/${encodeURIComponent(key)}.json`;

export async function getItem(key) {
  try {
    const path = fileFor(key);
    if (!(await exists(path))) {
      return null;
    }
    return await readFile(path, 'utf8');
  } catch (e) {
    return null;
  }
}

export async function setItem(key, value) {
  await mkdir(dir);
  await writeFile(fileFor(key), value, 'utf8');
}

export default {getItem, setItem};
