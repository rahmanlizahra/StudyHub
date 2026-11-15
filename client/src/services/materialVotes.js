// Browser-only demo voting adapter. Replace with an authenticated Supabase service later.
const VOTES_KEY = 'studyhub-demo-material-votes';
const VOTER_KEY = 'studyhub-demo-voter-id';
const CHANGE_EVENT = 'studyhub:material-votes-changed';

function readVotes() {
  try { const value = JSON.parse(localStorage.getItem(VOTES_KEY) || '{}'); return value && typeof value === 'object' ? value : {}; }
  catch { return {}; }
}
function voterId() {
  try {
    let id = localStorage.getItem(VOTER_KEY);
    if (!id) { id = globalThis.crypto?.randomUUID?.() || `voter-${Date.now()}-${Math.random().toString(36).slice(2)}`; localStorage.setItem(VOTER_KEY, id); }
    return id;
  } catch { return 'session-voter'; }
}
export function getMaterialVoteState(materialId) {
  const votes = readVotes()[String(materialId)] || {};
  return { score: Object.values(votes).reduce((sum, value) => sum + (value === 1 || value === -1 ? value : 0), 0), vote: votes[voterId()] || 0 };
}
export function setMaterialVote(materialId, value) {
  if (materialId == null || ![-1, 0, 1].includes(value)) return false;
  try {
    const all = readVotes(); const id = String(materialId); const votes = { ...(all[id] || {}) }; const user = voterId();
    if (value === 0 || votes[user] === value) delete votes[user]; else votes[user] = value;
    if (Object.keys(votes).length) all[id] = votes; else delete all[id];
    localStorage.setItem(VOTES_KEY, JSON.stringify(all));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT)); return true;
  } catch { return false; }
}
export function subscribeMaterialVotes(callback) {
  const notify = () => callback();
  const storage = (event) => { if (event.key === VOTES_KEY || event.key === null) notify(); };
  window.addEventListener(CHANGE_EVENT, notify); window.addEventListener('storage', storage);
  return () => { window.removeEventListener(CHANGE_EVENT, notify); window.removeEventListener('storage', storage); };
}
