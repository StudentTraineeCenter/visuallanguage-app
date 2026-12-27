import {Platform} from 'react-native';
import {
  DocumentDirectoryPath,
  copyFile,
  exists,
  mkdir,
  unlink,
} from '@dr.pogodin/react-native-fs';
import {createLibrary} from './libraryCore';
import storage from './storage';

const dir = `${DocumentDirectoryPath.replace(/\/$/, '')}/library`;

async function fileToDataUrl(filePath) {
  const uri = filePath.startsWith('file://') ? filePath : `file://${filePath}`;
  const res = await fetch(uri);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

const iosFs = {
  async mkdir() {},
  async copyFile(from) {
    return fileToDataUrl(from);
  },
  async unlink() {},
};

const androidFs = {
  async mkdir(path) {
    try {
      if (!(await exists(path))) {
        await mkdir(path);
      }
    } catch (e) {}
  },
  async copyFile(from, to) {
    try {
      if (await exists(to)) {
        await unlink(to);
      }
    } catch (e) {}
    return copyFile(from, to);
  },
  async unlink(path) {
    try {
      if (await exists(path)) {
        await unlink(path);
      }
    } catch (e) {}
  },
};

const baseLibrary = createLibrary({
  fs: Platform.OS === 'ios' ? iosFs : androidFs,
  storage,
  dir,
});

export const library =
  Platform.OS === 'ios'
    ? {
        ...baseLibrary,
        async add(tempPath, label) {
          const dataUrl = await fileToDataUrl(tempPath);
          const item = {
            id: `${Date.now()}_${Math.floor(Math.random() * 10000)}`,
            label,
            path: dataUrl,
            savedAt: Date.now(),
          };
          const prev = await baseLibrary.list();
          await storage.setItem('library_v1', JSON.stringify([item, ...prev]));
          return item;
        },
      }
    : baseLibrary;
