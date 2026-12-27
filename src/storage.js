import {Platform, Settings} from 'react-native';
import {
  DocumentDirectoryPath,
  exists,
  mkdir,
  readFile,
  writeFile,
} from '@dr.pogodin/react-native-fs';

const dir = `${DocumentDirectoryPath.replace(/\/$/, '')}/kv`;
const fileFor = key => `${dir}/${encodeURIComponent(key)}.json`;

export async function getItem(key) {
  try {
    if (Platform.OS === 'ios') {
      const val = Settings.get(key);
      return typeof val === 'string' ? val : null;
    }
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
  try {
    if (Platform.OS === 'ios') {
      Settings.set({[key]: value});
      return;
    }
    if (!(await exists(dir))) {
      await mkdir(dir);
    }
    await writeFile(fileFor(key), value, 'utf8');
  } catch (e) {}
}

export default {getItem, setItem};
