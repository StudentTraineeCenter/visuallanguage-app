import {
  DocumentDirectoryPath,
  copyFile,
  mkdir,
  unlink,
} from '@dr.pogodin/react-native-fs';
import {createLibrary} from './libraryCore';
import storage from './storage';

const dir = `${DocumentDirectoryPath.replace(/\/$/, '')}/library`;

export const library = createLibrary({
  fs: {mkdir, copyFile, unlink},
  storage,
  dir,
});
