import { useEffect, useMemo, useState } from 'react';
import { getSavedMaterials, removeMaterialBookmark, subscribeSavedMaterials } from './services/savedMaterials.js';
import MaterialVoteControls from './components/MaterialVoteControls.jsx';
import { getMaterialVoteState, subscribeMaterialVotes } from './services/materialVotes.js';
import { UNIVERSITIES, universityOptionLabel } from './data/universities.js';
import './styles/Materials.css';
import './styles/SavedMaterials.css';

const copy = {
  en: {
    home: 'Dashboard', library: 'STUDYHUB LIBRARY', title: 'Saved Materials', intro: 'Your bookmarked study resources, together in one place.', temporary: 'Bookmarks are stored temporarily in this browser. They are not synced to a StudyHub account.',
    search: 'Search saved materials', university: 'University', allUniversities: 'All universities', subject: 'Subject', subjectPlaceholder: 'Any subject',
    language: 'Language', allLanguages: 'All languages', az: 'Azerbaijani', en: 'English', fileType: 'File type', allTypes: 'All file types', types: ['PDF', 'DOCX', 'PPTX', 'Notes'],
    sort: 'Sort by', newest: 'Newest', highestRated: 'Highest rated', mostHelpful: 'Most helpful', clear: 'Clear filters', savedCount: 'saved materials',
    emptyTitle: 'You have no saved materials yet', emptyText: 'Browse Study Materials and bookmark resources you want to revisit.', noMatch: 'No saved materials match these filters.',
    browse: 'Browse Study Materials', remove: 'Remove bookmark', faculty: 'Faculty', major: 'Major', year: 'Study year', years: ['1st year', '2nd year', '3rd year', '4th year', '5th year or above'],
    uploaded: 'Uploaded', rating: 'Rating', removeError: 'Browser storage is unavailable. The bookmark was not removed.', clearAll: 'Clear all',
  },
  az: {
    home: 'İdarə paneli', library: 'STUDYHUB KİTABXANASI', title: 'Yadda saxlanılan materiallar', intro: 'Əlfəcin etdiyin dərs resursları bir yerdə.', temporary: 'Əlfəcinlər müvəqqəti olaraq bu brauzerdə saxlanılır. StudyHub hesabı ilə sinxronlaşdırılmır.',
    search: 'Yadda saxlanılan materiallarda axtar', university: 'Universitet', allUniversities: 'Bütün universitetlər', subject: 'Fənn', subjectPlaceholder: 'İstənilən fənn',
    language: 'Dil', allLanguages: 'Bütün dillər', az: 'Azərbaycan dili', en: 'İngilis dili', fileType: 'Fayl növü', allTypes: 'Bütün fayl növləri', types: ['PDF', 'DOCX', 'PPTX', 'Qeydlər'],
    sort: 'Sıralama', newest: 'Ən yenilər', highestRated: 'Ən yüksək reytinq', mostHelpful: 'Ən faydalı', clear: 'Filtrləri sil',
    emptyTitle: 'Hələ yadda saxlanılan material yoxdur', emptyText: 'Yenidən baxmaq istədiyin resursları əlfəcin etmək üçün dərs materiallarına keç.', noMatch: 'Bu filtrlərə uyğun yadda saxlanılan material yoxdur.',
    browse: 'Dərs materiallarına bax', remove: 'Əlfəcini sil', faculty: 'Fakültə', major: 'İxtisas', year: 'Təhsil ili', years: ['1-ci il', '2-ci il', '3-cü il', '4-cü il', '5-ci il və yuxarı'],
    uploaded: 'Yüklənmə tarixi', rating: 'Reytinq', removeError: 'Brauzer yaddaşı əlçatan deyil. Əlfəcin silinmədi.', clearAll: 'Hamısını sil',
  },
};

const universityOptions = UNIVERSITIES.map(({ value }) => value);

function SavedMaterialCard({ item, t, language, onRemove, onOpen }) {
  const date = item.uploadedAt ? new Intl.DateTimeFormat(language === 'az' ? 'az-AZ' : 'en-US', { dateStyle: 'medium' }).format(new Date(item.uploadedAt)) : '—';
  const year = t.years[Number(item.studyYear) - 1] || item.studyYear || '—';
  return <article className="material-item saved-material-item">
    <div className="material-item-top"><span className={`material-file-badge file-${String(item.fileType || '').toLowerCase()}`}>{language === 'az' && item.fileType === 'Notes' ? t.types[3] : item.fileType}</span><button type="button" className="material-save is-saved" onClick={() => onRemove(item.id)} aria-label={t.remove} title={t.remove}><svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/></svg></button></div>
    {item.isDemo && <span className="material-demo-badge">{language === 'az' ? 'Nümunə material' : 'Demo sample'}</span>}<h3><button type="button" className="material-title-link" onClick={() => onOpen?.(item)}>{language === 'az' ? item.titleAz || item.title : item.title}</button></h3><p className="material-subject">{language === 'az' ? item.subjectAz || item.subject : item.subject}</p>
    <div className="material-tags"><span>{universityOptionLabel(item.university, language)}</span><span>{year}</span><span>{item.language === 'az' ? t.az : t.en}</span></div>
    <dl className="material-details"><div><dt>{t.faculty}</dt><dd>{item.faculty || '—'}</dd></div><div><dt>{t.major}</dt><dd>{item.major || '—'}</dd></div><div><dt>{t.uploaded}</dt><dd>{date}</dd></div><div><dt>{t.rating}</dt><dd className="material-rating">★ {Number(item.rating || 0).toFixed(1)}</dd></div></dl>
    <div className="material-card-actions"><MaterialVoteControls materialId={item.id} language={language} compact/><button type="button" className="material-details-link" onClick={() => onOpen?.(item)}>{language === 'az' ? 'Detallara bax' : 'View details'} →</button></div>
  </article>;
}

export default function SavedMaterialsPage({ language = 'en', onNavigate, onOpenMaterial }) {
  const t = copy[language];
  const [saved, setSaved] = useState(() => getSavedMaterials());
  const [query, setQuery] = useState('');
  const [university, setUniversity] = useState('');
  const [subject, setSubject] = useState('');
  const [materialLanguage, setMaterialLanguage] = useState('');
  const [fileType, setFileType] = useState('');
  const [sort, setSort] = useState('newest');
  const [storageError, setStorageError] = useState(false);
  const [voteRevision, setVoteRevision] = useState(0);

  useEffect(() => subscribeSavedMaterials(setSaved), []);
  useEffect(() => subscribeMaterialVotes(() => setVoteRevision((value) => value + 1)), []);

  const visible = useMemo(() => {
    const search = query.trim().toLocaleLowerCase(language === 'az' ? 'az' : 'en');
    return saved.filter((item) => [item.title, item.subject, item.university, item.faculty, item.major].filter(Boolean).join(' ').toLocaleLowerCase(language === 'az' ? 'az' : 'en').includes(search)
      && (!university || item.university === university)
      && (!subject || String(item.subject || '').toLocaleLowerCase().includes(subject.toLocaleLowerCase()))
      && (!materialLanguage || item.language === materialLanguage)
      && (!fileType || String(item.fileType || '').toUpperCase() === fileType.toUpperCase()))
      .sort((a, b) => sort === 'helpful' ? getMaterialVoteState(b.id).score - getMaterialVoteState(a.id).score : sort === 'rated' ? (b.rating || 0) - (a.rating || 0) : new Date(b.uploadedAt || 0).getTime() - new Date(a.uploadedAt || 0).getTime());
  }, [saved, query, university, subject, materialLanguage, fileType, sort, language, voteRevision]);

  function clearFilters() {
    setQuery(''); setUniversity(''); setSubject(''); setMaterialLanguage(''); setFileType(''); setSort('newest');
  }

  function removeBookmark(id) {
    setStorageError(!removeMaterialBookmark(id));
  }

  return <section className="materials-page saved-materials-page">
    <div className="materials-breadcrumb"><button type="button" onClick={() => onNavigate?.('dashboard')}>{t.home}</button><b>/</b><strong>{t.title}</strong></div>
    <header className="materials-heading"><div><span className="materials-eyebrow">{t.library}</span><h1>{t.title}</h1><p>{t.intro}</p></div><div className="materials-heading-mark" aria-hidden="true"><span>♥</span><i/></div></header>
    <div className="saved-storage-note"><span>i</span><p>{t.temporary}</p></div>
    {storageError && <div className="materials-connection bookmark-error" role="alert"><span/> {t.removeError}</div>}
    <label className="materials-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg><span className="sr-only">{t.search}</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search}/></label>
    <div className="saved-filter-panel"><div className="saved-filter-heading"><h2>{language === 'az' ? 'Filtrlər' : 'Filters'}</h2><button type="button" onClick={clearFilters}>{t.clear}</button></div><div className="saved-filter-grid">
      <label>{t.university}<select value={university} onChange={(e) => setUniversity(e.target.value)}><option value="">{t.allUniversities}</option>{universityOptions.map((item) => <option value={item} key={item}>{universityOptionLabel(item, language)}</option>)}</select></label>
      <label>{t.subject}<input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={t.subjectPlaceholder}/></label>
      <label>{t.language}<select value={materialLanguage} onChange={(e) => setMaterialLanguage(e.target.value)}><option value="">{t.allLanguages}</option><option value="az">{t.az}</option><option value="en">{t.en}</option></select></label>
      <label>{t.fileType}<select value={fileType} onChange={(e) => setFileType(e.target.value)}><option value="">{t.allTypes}</option>{['PDF', 'DOCX', 'PPTX', 'Notes'].map((type, index) => <option value={type} key={type}>{t.types[index]}</option>)}</select></label>
    </div></div>
    <div className="materials-results"><div className="materials-results-head"><p><strong>{visible.length}</strong> {t.savedCount}</p><label>{t.sort}<select value={sort} onChange={(e) => setSort(e.target.value)}><option value="newest">{t.newest}</option><option value="rated">{t.highestRated}</option><option value="helpful">{t.mostHelpful}</option></select></label></div>
      {visible.length ? <div className="materials-grid">{visible.map((item) => <SavedMaterialCard key={item.id} item={item} t={t} language={language} onRemove={removeBookmark} onOpen={onOpenMaterial}/>)}</div> : <div className="materials-empty"><span className="materials-empty-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/></svg></span><h3>{saved.length ? t.noMatch : t.emptyTitle}</h3><p>{saved.length ? t.noMatch : t.emptyText}</p>{!saved.length && <button type="button" onClick={() => onNavigate?.('materials')}>{t.browse}</button>}</div>}
    </div>
  </section>;
}
