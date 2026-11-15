// Temporary admin preview state. Replace these adapters with authenticated Supabase calls later.
import { ADMIN_DEMO_MATERIALS, ADMIN_DEMO_USERS } from '../data/adminDemoData.js';

const KEY = 'studyhub-admin-demo-state';
const EVENT = 'studyhub:admin-demo-state-changed';

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || '{}');
    return data && typeof data === 'object' ? data : {};
  } catch { return {}; }
}

export function getAdminDemoState() {
  const saved = read();
  return {
    users: ADMIN_DEMO_USERS.map((user) => ({ ...user, status: saved.users?.[user.id] || 'active' })),
    materials: ADMIN_DEMO_MATERIALS.map((material, index) => ({ ...material, status: saved.materials?.[material.id] || (index < 3 ? 'pending' : index === 3 ? 'approved' : 'rejected') })),
  };
}

function update(group, id, status) {
  try {
    const data = read(); data[group] = { ...(data[group] || {}), [id]: status };
    localStorage.setItem(KEY, JSON.stringify(data)); window.dispatchEvent(new CustomEvent(EVENT)); return true;
  } catch { return false; }
}

export function setDemoUserStatus(id, status) {
  return ['active', 'suspended'].includes(status) && update('users', id, status);
}
export function setDemoMaterialStatus(id, status) {
  return ['pending', 'approved', 'rejected'].includes(status) && update('materials', id, status);
}
export function subscribeAdminDemoState(callback) {
  const refresh = () => callback(getAdminDemoState());
  const storage = (event) => { if (event.key === KEY || event.key === null) refresh(); };
  window.addEventListener(EVENT, refresh); window.addEventListener('storage', storage);
  return () => { window.removeEventListener(EVENT, refresh); window.removeEventListener('storage', storage); };
}
