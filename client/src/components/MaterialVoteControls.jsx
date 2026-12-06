import { useEffect, useState } from 'react';
import { getStudyMaterialVotes, removeStudyMaterialVote, setStudyMaterialVote } from '../services/materials.js';
import '../styles/MaterialVotes.css';

function normalizeState(value = {}) {
  return {
    likes: Number(value.likes) || 0,
    dislikes: Number(value.dislikes) || 0,
    userVote: Number(value.userVote) || 0,
  };
}

export default function MaterialVoteControls({ materialId, language = 'en', compact = false, initialState, onVoteUpdate }) {
  const [state, setState] = useState(() => normalizeState(initialState));
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    if (initialState) {
      setState(normalizeState(initialState));
      return () => { active = false; };
    }
    getStudyMaterialVotes(materialId)
      .then((value) => {
        if (!active) return;
        const loaded = normalizeState(value);
        setState(loaded);
        onVoteUpdate?.(loaded);
      })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [materialId, initialState?.likes, initialState?.dislikes, initialState?.userVote]);

  const labels = language === 'az'
    ? { like: 'Bəyən', dislike: 'Bəyənmə', error: 'Səs yadda saxlanmadı.' }
    : { like: 'Like', dislike: 'Dislike', error: 'Vote could not be saved.' };

  async function vote(value) {
    if (loading) return;
    const nextVote = state.userVote === value ? 0 : value;
    const optimistic = { ...state };
    if (state.userVote === 1) optimistic.likes -= 1;
    if (state.userVote === -1) optimistic.dislikes -= 1;
    if (nextVote === 1) optimistic.likes += 1;
    if (nextVote === -1) optimistic.dislikes += 1;
    optimistic.userVote = nextVote;
    setState(optimistic);
    setError(false);
    setLoading(true);
    onVoteUpdate?.(optimistic);
    try {
      const saved = nextVote === 0
        ? await removeStudyMaterialVote(materialId)
        : await setStudyMaterialVote(materialId, nextVote);
      const confirmed = normalizeState(saved);
      setState(confirmed);
      onVoteUpdate?.(confirmed);
    } catch {
      setState(state);
      onVoteUpdate?.(state);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return <div className={`material-votes${compact ? ' material-votes-compact' : ''}`} aria-label={language === 'az' ? 'Material səsverməsi' : 'Material voting'}>
    <button type="button" aria-label={labels.like} aria-pressed={state.userVote === 1} className={state.userVote === 1 ? 'vote-selected' : ''} onClick={() => vote(1)} disabled={loading}>
      <span aria-hidden="true">▲</span>{!compact && labels.like}<strong aria-live="polite">{state.likes}</strong>
    </button>
    <button type="button" aria-label={labels.dislike} aria-pressed={state.userVote === -1} className={state.userVote === -1 ? 'vote-selected' : ''} onClick={() => vote(-1)} disabled={loading}>
      <span aria-hidden="true">▼</span>{!compact && labels.dislike}<strong aria-live="polite">{state.dislikes}</strong>
    </button>
    {error && <span className="vote-error" role="alert">{labels.error}</span>}
  </div>;
}
