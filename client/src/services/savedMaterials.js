// Temporary browser storage adapter. Replace the implementation with Supabase
// bookmarks once authenticated storage is available; no files are stored here.
const STORAGE_KEY = 'studyhub-saved-materials';
const CHANGE_EVENT = 'studyhub:saved-materials-changed';

function readFromStorage() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed.filter((item) => item && item.id != null) : [];
}

export function getSavedMaterials() {
  try { return readFromStorage(); }
  catch { return []; }
}

function notifyChanged() {
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

export function saveMaterialBookmark(material) {
  if (!material || material.id == null) return false;
  try {
    const current = readFromStorage();
    const id = String(material.id);
    const next = [...current.filter((item) => String(item.id) !== id), { ...material, id }];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    notifyChanged();
    return true;
  } catch { return false; }
}

export function removeMaterialBookmark(id) {
  try {
    const next = readFromStorage().filter((item) => String(item.id) !== String(id));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    notifyChanged();
    return true;
  } catch { return false; }
}

export function subscribeSavedMaterials(callback) {
  const handleLocalChange = () => callback(getSavedMaterials());
  const handleStorage = (event) => {
    if (event.key === STORAGE_KEY || event.key === null) handleLocalChange();
  };
  window.addEventListener(CHANGE_EVENT, handleLocalChange);
  window.addEventListener('storage', handleStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, handleLocalChange);
    window.removeEventListener('storage', handleStorage);
  };
}
