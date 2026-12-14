// The local library: photos with their label, kept in the app's PRIVATE storage
// (not in the gallery, no storage permission needed).
// Only the class key (for example "cup") is saved, never the translated word,
// so a saved item shows up in whichever language is chosen later.
export function createLibrary({fs, storage, dir, now = () => Date.now()}) {
  const KEY = 'library_v1';

  async function list() {
    const raw = await storage.getItem(KEY);
    try {
      const items = raw ? JSON.parse(raw) : [];
      return Array.isArray(items) ? items : [];
    } catch (e) {
      return [];
    }
  }

  async function write(items) {
    await storage.setItem(KEY, JSON.stringify(items));
  }

  async function add(tempPath, label) {
    await fs.mkdir(dir);
    const id = `${now()}_${Math.floor(Math.random() * 10000)}`;
    const path = `${dir}/${id}.jpg`;
    await fs.copyFile(tempPath, path);
    const item = {id, label, path, savedAt: now()};
    await write([item, ...(await list())]);
    return item;
  }

  async function remove(id) {
    const items = await list();
    const target = items.find(i => i.id === id);
    await write(items.filter(i => i.id !== id));
    if (target) {
      try {
        await fs.unlink(target.path);
      } catch (e) {
        // the file was already gone
      }
    }
  }

  return {list, add, remove};
}
