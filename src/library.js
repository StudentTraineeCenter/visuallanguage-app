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

const safeFs = {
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

export const library = createLibrary({
  fs: safeFs,
  storage,
  dir,
});
