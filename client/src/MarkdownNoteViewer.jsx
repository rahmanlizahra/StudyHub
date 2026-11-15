import { useEffect, useState } from 'react';
import { getSavedMaterials, removeMaterialBookmark, saveMaterialBookmark, subscribeSavedMaterials } from './services/savedMaterials.js';
import MaterialVoteControls from './components/MaterialVoteControls.jsx';
import MarkdownRenderer from './components/MarkdownRenderer.jsx';
import './styles/NoteViewer.css';
import { universityOptionLabel } from './data/universities.js';

const text = {
  en: { back: 'Back to Study Materials', demo: 'DEMO SAMPLE • NOT AN OFFICIAL UPLOAD', notice: 'Sample Markdown content for demonstration. Votes and bookmarks are temporary browser data.', university: 'University', faculty: 'Faculty', major: 'Major', subject: 'Subject', year: 'Study year', language: 'Language', uploaded: 'Upload date', author: 'Author', save: 'Save material', remove: 'Remove bookmark', demoData: 'Demo data', storage: 'Votes and bookmarks are stored temporarily in this browser; they are not sent to a database.' },
  az: { back: 'Dərs materiallarına qayıt', demo: 'NÜMUNƏ MƏZMUN • RƏSMİ YÜKLƏMƏ DEYİL', notice: 'Nümayiş üçün Markdown nümunəsi. Səslər və əlfəcinlər müvəqqəti brauzer məlumatlarıdır.', university: 'Universitet', faculty: 'Fakültə', major: 'İxtisas', subject: 'Fənn', year: 'Təhsil ili', language: 'Dil', uploaded: 'Yüklənmə tarixi', author: 'Müəllif', save: 'Materialı yadda saxla', remove: 'Əlfəcini sil', demoData: 'Nümunə məlumat', storage: 'Səslər və əlfəcinlər müvəqqəti olaraq bu brauzerdə saxlanılır; verilənlər bazasına göndərilmir.' },
};

export default function MarkdownNoteViewer({ material, language = 'en', onNavigate }) {
  const t = text[language] || text.en;
  const [saved, setSaved] = useState(() => getSavedMaterials().some((item) => String(item.id) === String(material?.id)));
  useEffect(() => subscribeSavedMaterials((items) => setSaved(items.some((item) => String(item.id) === String(material?.id)))), [material?.id]);
  if (!material) return <section className="note-viewer"><button type="button" className="note-back" onClick={() => onNavigate?.('materials')}>← {t.back}</button></section>;
  const title = language === 'az' ? material.titleAz || material.title : material.title;
  const metadata = [
    [t.university, universityOptionLabel(material.university, language)], [t.faculty, language === 'az' ? material.facultyAz || material.faculty : material.faculty],
    [t.major, language === 'az' ? material.majorAz || material.major : material.major], [t.subject, language === 'az' ? material.subjectAz || material.subject : material.subject],
    [t.year, material.studyYear], [t.language, material.language === 'az' ? 'Azərbaycan dili' : 'English'],
    [t.uploaded, material.uploadedAt ? new Intl.DateTimeFormat(language === 'az' ? 'az-AZ' : 'en-US', { dateStyle: 'medium' }).format(new Date(material.uploadedAt)) : '—'],
    [t.author, language === 'az' ? material.authorAz || material.author : material.author],
  ];
  const toggleBookmark = () => saved ? removeMaterialBookmark(material.id) : saveMaterialBookmark(material);
  return <main className="note-viewer">
    <nav className="note-breadcrumb"><button type="button" className="note-back" onClick={() => onNavigate?.('materials')}>← {t.back}</button><span>/</span><span>{title}</span></nav>
    <div className="note-layout">
      <article className="note-paper">
        <div className="note-kicker">{t.demo}</div><h1>{title}</h1>
        <p className="note-description">{language === 'az' ? material.descriptionAz || material.description : material.description}</p>
        <div className="note-actions"><button type="button" className={`note-bookmark${saved ? ' saved' : ''}`} aria-pressed={saved} onClick={toggleBookmark}>{saved ? '◆' : '◇'} {saved ? t.remove : t.save}</button><MaterialVoteControls materialId={material.id} language={language}/></div>
        <MarkdownRenderer content={material.markdown || ''}/>
      </article>
      <aside className="note-sidebar"><h2>{t.demoData}</h2><dl>{metadata.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || '—'}</dd></div>)}</dl><p>{t.notice}</p><small>{t.storage}</small></aside>
    </div>
  </main>;
}
