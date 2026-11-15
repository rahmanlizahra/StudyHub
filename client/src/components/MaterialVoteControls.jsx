import { useEffect, useState } from 'react';
import { getMaterialVoteState, setMaterialVote, subscribeMaterialVotes } from '../services/materialVotes.js';
import '../styles/MaterialVotes.css';

export default function MaterialVoteControls({ materialId, language = 'en', compact = false }) {
  const [state, setState] = useState(() => getMaterialVoteState(materialId));
  const [error, setError] = useState(false);
  useEffect(() => { const refresh = () => setState(getMaterialVoteState(materialId)); return subscribeMaterialVotes(refresh); }, [materialId]);
  const labels = language === 'az' ? { up: 'Faydalı səs ver', down: 'Faydasız səs ver', score: 'səs', error: 'Səs brauzerdə saxlanmadı.' } : { up: 'Upvote', down: 'Downvote', score: 'score', error: 'Vote could not be saved in this browser.' };
  const vote = (value) => { const next = state.vote === value ? 0 : value; const ok = setMaterialVote(materialId, next); setError(!ok); if (ok) setState(getMaterialVoteState(materialId)); };
  return <div className={`material-votes${compact ? ' material-votes-compact' : ''}`} aria-label={language === 'az' ? 'Material səsverməsi' : 'Material voting'}>
    <button type="button" aria-label={labels.up} aria-pressed={state.vote === 1} className={state.vote === 1 ? 'vote-selected' : ''} onClick={() => vote(1)}><span aria-hidden="true">▲</span>{!compact && labels.up}</button>
    <strong aria-live="polite">{state.score}</strong>
    <button type="button" aria-label={labels.down} aria-pressed={state.vote === -1} className={state.vote === -1 ? 'vote-selected' : ''} onClick={() => vote(-1)}><span aria-hidden="true">▼</span>{!compact && labels.down}</button>
    {!compact && <small>{labels.score}</small>}{error && <span className="vote-error" role="alert">{labels.error}</span>}
  </div>;
}
