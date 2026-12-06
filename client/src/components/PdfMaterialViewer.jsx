import { useEffect, useState } from 'react';
import { getStudyMaterialPdf } from '../services/materials.js';
import { getSavedMaterials, removeMaterialBookmark, saveMaterialBookmark, subscribeSavedMaterials } from '../services/savedMaterials.js';
import MaterialVoteControls from './MaterialVoteControls.jsx';
import '../styles/PdfMaterials.css';

export default function PdfMaterialViewer({ materialId, title, material, language = 'en', onBack, compact = false }) {
  const [state, setState] = useState('loading');
  const [source, setSource] = useState('');
  const [failed, setFailed] = useState(false);
  const [savedMaterials, setSavedMaterials] = useState(() => getSavedMaterials());
  const text = language === 'az'
    ? { loading: 'PDF yüklənir…', error: 'PDF-i açmaq mümkün olmadı.', back: 'Materiallara qayıt', save: 'Materialı yadda saxla', remove: 'Əlfəcini sil' }
    : { loading: 'Loading PDF…', error: 'The PDF could not be opened.', back: 'Back to materials', save: 'Save material', remove: 'Remove bookmark' };

  useEffect(() => subscribeSavedMaterials(setSavedMaterials), []);

  useEffect(() => {
    let active = true;
    let objectUrl;
    setState('loading');
    getStudyMaterialPdf(materialId).then((blob) => {
      if (!active) return;
      objectUrl = URL.createObjectURL(blob);
      setSource(objectUrl);
      setState('ready');
    }).catch(() => { if (active) setState('error'); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [materialId]);

  const isSaved = savedMaterials.some((item) => String(item.id) === String(materialId));
  function toggleBookmark() {
    if (!material) return;
    if (isSaved) removeMaterialBookmark(materialId);
    else saveMaterialBookmark({
      ...material,
      fileType: 'PDF',
      language: String(material.language || '').toLowerCase(),
      uploadedAt: material.uploadedAt || material.createdAt || null,
      rating: Number(material.rating || 0),
    });
  }

  return <section className={`pdf-material-viewer ${compact ? 'is-compact' : ''}`}>
    {!compact && <div className="pdf-viewer-heading"><button type="button" onClick={() => onBack?.()}>{text.back}</button><h1>{title}</h1><button type="button" className={`pdf-viewer-bookmark${isSaved ? ' is-saved' : ''}`} aria-label={isSaved ? text.remove : text.save} aria-pressed={isSaved} title={isSaved ? text.remove : text.save} onClick={toggleBookmark} disabled={!material}><svg viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/></svg>{isSaved ? text.remove : text.save}</button></div>}
    {!compact && material && <div className="pdf-viewer-votes"><MaterialVoteControls materialId={materialId} language={language} initialState={{ likes: material.likes, dislikes: material.dislikes, userVote: material.userVote }}/></div>}
    {state === 'loading' && <p role="status" className="pdf-viewer-message">{text.loading}</p>}
    {state === 'error' && <p role="alert" className="pdf-viewer-message">{text.error}</p>}
    {state === 'ready' && <iframe className="pdf-viewer-frame" title={title || 'Study material PDF'} src={source} onError={() => setFailed(true)}/>}
    {failed && <p role="alert" className="pdf-viewer-message">{text.error}</p>}
  </section>;
}
