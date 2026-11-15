import { useEffect, useMemo, useState } from 'react';
import { listStudyMaterials } from './services/materials.js';
import { getSavedMaterials, removeMaterialBookmark, saveMaterialBookmark, subscribeSavedMaterials } from './services/savedMaterials.js';
import { getMaterialVoteState, subscribeMaterialVotes } from './services/materialVotes.js';
import { DEMO_MATERIALS } from './data/demoMaterials.js';
import MaterialVoteControls from './components/MaterialVoteControls.jsx';
import { UNIVERSITIES, universityOptionLabel } from './data/universities.js';
import './styles/Materials.css';

const copy = {
  en: {
    crumbHome: 'Dashboard', library: 'STUDYHUB LIBRARY', title: 'Study Materials', intro: 'Find useful notes and resources shared across your university community.',
    search: 'Search materials, subjects, or majors', searchLabel: 'Search materials', filters: 'Filters', clear: 'Clear all',
    university: 'University', allUniversities: 'All universities', faculty: 'Faculty', facultyPlaceholder: 'Any faculty',
    major: 'Major', majorPlaceholder: 'Any major', subject: 'Subject', subjectPlaceholder: 'Any subject',
    year: 'Study year', allYears: 'All study years', language: 'Language', allLanguages: 'All languages',
    azLanguage: 'Azerbaijani', enLanguage: 'English', type: 'File type', allTypes: 'All file types',
    category: 'Browse categories', allCategories: 'All materials', categoryNames: ['Lecture Notes', 'Exam Questions', 'Presentations', 'Summaries', 'Practice Exercises'],
    sort: 'Sort by', newest: 'Newest', downloads: 'Most downloaded', rated: 'Highest rated',
    results: 'materials', emptyTitle: 'No materials to display yet', emptyBody: 'Study materials will appear here when the StudyHub materials service is connected.',
    noMatchesTitle: 'No materials match these filters', noMatchesBody: 'Try another search or clear some filters.',
    unavailable: 'Material data is not connected. No files have been loaded.',
    subject: 'Subject', universityLabel: 'University', facultyLabel: 'Faculty', majorLabel: 'Major', studyYear: 'Study year',
    materialLanguage: 'Language', uploaded: 'Uploaded', downloadsLabel: 'downloads', rating: 'Rating', save: 'Save material', removeSave: 'Remove saved material', saved: 'Saved', bookmarkError: 'Browser storage is unavailable. The bookmark was not saved.',
    loadMore: 'Load more', years: ['1st year', '2nd year', '3rd year', '4th year', '5th year or above'],
    types: ['PDF', 'DOCX', 'PPTX', 'Notes'], languages: ['Azerbaijani', 'English'],
    categoriesDesc: ['Class notes and lecture resources', 'Past papers and exam preparation', 'Slide decks and class presentations', 'Short, focused topic reviews', 'Exercises to test what you know'],
    helpful: 'Most helpful', details: 'View details', demo: 'Demo sample', helpfulLeader: 'Most helpful by community votes', voteScore: 'community score',
  },
  az: {
    crumbHome: 'İdarə paneli', library: 'STUDYHUB KİTABXANASI', title: 'Dərs materialları', intro: 'Universitet icmasının paylaşdığı faydalı qeydləri və resursları tap.',
    search: 'Material, fənn və ya ixtisas axtar', searchLabel: 'Material axtar', filters: 'Filtrlər', clear: 'Hamısını sil',
    university: 'Universitet', allUniversities: 'Bütün universitetlər', faculty: 'Fakültə', facultyPlaceholder: 'İstənilən fakültə',
    major: 'İxtisas', majorPlaceholder: 'İstənilən ixtisas', subject: 'Fənn', subjectPlaceholder: 'İstənilən fənn',
    year: 'Təhsil ili', allYears: 'Bütün təhsil illəri', language: 'Dil', allLanguages: 'Bütün dillər',
    azLanguage: 'Azərbaycan dili', enLanguage: 'İngilis dili', type: 'Fayl növü', allTypes: 'Bütün fayl növləri',
    category: 'Kateqoriyalara bax', allCategories: 'Bütün materiallar', categoryNames: ['Mühazirə qeydləri', 'İmtahan sualları', 'Təqdimatlar', 'Xülasələr', 'Məşq tapşırıqları'],
    sort: 'Sıralama', newest: 'Ən yenilər', downloads: 'Ən çox yüklənən', rated: 'Ən yüksək reytinq',
    results: 'material', emptyTitle: 'Hələ göstəriləcək material yoxdur', emptyBody: 'StudyHub material xidməti qoşulduqda dərs materialları burada görünəcək.',
    noMatchesTitle: 'Bu filtrlərə uyğun material tapılmadı', noMatchesBody: 'Axtarışı dəyiş və ya bəzi filtrləri sil.',
    unavailable: 'Material məlumatları qoşulmayıb. Heç bir fayl yüklənməyib.',
    subject: 'Fənn', universityLabel: 'Universitet', facultyLabel: 'Fakültə', majorLabel: 'İxtisas', studyYear: 'Təhsil ili',
    materialLanguage: 'Dil', uploaded: 'Yüklənmə tarixi', downloadsLabel: 'yüklənmə', rating: 'Reytinq', save: 'Materialı yadda saxla', removeSave: 'Yadda saxlanılan materialı sil', saved: 'Yadda saxlanılıb', bookmarkError: 'Brauzer yaddaşı əlçatan deyil. Əlfəcin yadda saxlanmadı.',
    loadMore: 'Daha çox göstər', years: ['1-ci il', '2-ci il', '3-cü il', '4-cü il', '5-ci il və yuxarı'],
    types: ['PDF', 'DOCX', 'PPTX', 'Qeydlər'], languages: ['Azərbaycan dili', 'İngilis dili'],
    categoriesDesc: ['Dərs qeydləri və mühazirə resursları', 'Əvvəlki imtahanlar və hazırlıq', 'Slaydlar və dərs təqdimatları', 'Mövzular üzrə qısa xülasələr', 'Biliklərini yoxlamaq üçün tapşırıqlar'],
    helpful: 'Ən faydalı', details: 'Detallara bax', demo: 'Nümunə material', helpfulLeader: 'İcma səslərinə görə ən faydalı', voteScore: 'icma səsi',
  },
};

const universities = UNIVERSITIES.map(({ value }) => value);
const categoryKeys = ['lecture-notes', 'exam-questions', 'presentations', 'summaries', 'practice-exercises'];
const pageSize = 8;

function CategoryIcon({ index }) {
  const shapes = [
    <><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v16H6.5A1.5 1.5 0 0 0 5 20.5z"/><path d="M5 5v15.5A1.5 1.5 0 0 1 6.5 19H19M9 7h6M9 10h6"/></>,
    <><path d="M7 3h10v18l-5-3-5 3z"/><path d="m9.5 10.5 1.5 1.5 3.5-4"/></>,
    <><rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="m10 20 2-3 2 3M8 8h8M8 11h5"/></>,
    <><path d="M6 4h12v16H6z"/><path d="M9 8h6M9 11h6M9 14h4"/></>,
    <><path d="m4 17 5-5 3 3 7-8"/><path d="M14 7h5v5"/></>,
  ];
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[index]}</svg>;
}

function MaterialCard({ item, t, language, isSaved, onToggleBookmark, onOpen }) {
  const uploadDate = item.uploadedAt ? new Intl.DateTimeFormat(language === 'az' ? 'az-AZ' : 'en-US', { dateStyle: 'medium' }).format(new Date(item.uploadedAt)) : '—';
  const studyYear = t.years[Number(item.studyYear) - 1] || item.studyYear || '—';
  return <article className="material-item">
    <div className="material-item-top"><span className={`material-file-badge file-${String(item.fileType || '').toLowerCase()}`}>{item.fileType}</span><button type="button" className={`material-save ${isSaved ? 'is-saved' : ''}`} aria-label={isSaved ? t.removeSave : t.save} title={isSaved ? t.removeSave : t.save} aria-pressed={isSaved} onClick={() => onToggleBookmark(item)}><svg viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/></svg></button></div>
    {item.isDemo && <span className="material-demo-badge">{t.demo}</span>}<h3><button type="button" className="material-title-link" onClick={() => onOpen?.(item)}>{language === 'az' ? item.titleAz || item.title : item.title}</button></h3><p className="material-subject">{language === 'az' ? item.subjectAz || item.subject : item.subject}</p>
    <div className="material-tags"><span>{universityOptionLabel(item.university, language)}</span><span>{studyYear}</span><span>{item.language === 'az' ? t.azLanguage : t.enLanguage}</span></div>
    <dl className="material-details">
      <div><dt>{t.facultyLabel}</dt><dd>{item.faculty}</dd></div><div><dt>{t.majorLabel}</dt><dd>{item.major}</dd></div>
      <div><dt>{t.uploaded}</dt><dd>{uploadDate}</dd></div><div><dt>{t.downloadsLabel}</dt><dd>{Number(item.downloads || 0).toLocaleString(language === 'az' ? 'az-AZ' : 'en-US')}</dd></div>
      <div><dt>{t.rating}</dt><dd className="material-rating">★ {Number(item.rating || 0).toFixed(1)}</dd></div>
    </dl><div className="material-card-actions"><MaterialVoteControls materialId={item.id} language={language} compact/><button type="button" className="material-details-link" onClick={() => onOpen?.(item)}>{t.details} →</button></div>
  </article>;
}

export default function StudyMaterialsPage({ language = 'en', onNavigate, onOpenMaterial }) {
  const t = copy[language];
  const [materials, setMaterials] = useState([]);
  const [dataReady, setDataReady] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [filters, setFilters] = useState({ university: '', faculty: '', major: '', subject: '', year: '', language: '', type: '' });
  const [savedIds, setSavedIds] = useState(() => new Set(getSavedMaterials().map((item) => String(item.id))));
  const [bookmarkError, setBookmarkError] = useState(false);
  const [voteRevision, setVoteRevision] = useState(0);

  useEffect(() => subscribeSavedMaterials((items) => setSavedIds(new Set(items.map((item) => String(item.id))))), []);
  useEffect(() => subscribeMaterialVotes(() => setVoteRevision((value) => value + 1)), []);

  function toggleBookmark(item) {
    const ok = savedIds.has(String(item.id)) ? removeMaterialBookmark(item.id) : saveMaterialBookmark(item);
    setBookmarkError(!ok);
  }

  useEffect(() => {
    let active = true;
    listStudyMaterials().then((records) => {
      if (active) { setMaterials([...DEMO_MATERIALS, ...(Array.isArray(records) ? records.filter((item) => !DEMO_MATERIALS.some((demo) => String(demo.id) === String(item.id))) : [])]); setDataReady(true); }
    }).catch(() => { if (active) { setMaterials(DEMO_MATERIALS); setDataReady(false); } });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase(language === 'az' ? 'az' : 'en');
    const matches = materials.filter((item) => {
      const text = [item.title, item.subject, item.faculty, item.major, item.university, item.category].filter(Boolean).join(' ').toLocaleLowerCase(language === 'az' ? 'az' : 'en');
      return (!query || text.includes(query))
        && (!category || item.category === category)
        && (!filters.university || item.university === filters.university)
        && (!filters.faculty || String(item.faculty || '').toLocaleLowerCase().includes(filters.faculty.toLocaleLowerCase()))
        && (!filters.major || String(item.major || '').toLocaleLowerCase().includes(filters.major.toLocaleLowerCase()))
        && (!filters.subject || String(item.subject || '').toLocaleLowerCase().includes(filters.subject.toLocaleLowerCase()))
        && (!filters.year || String(item.studyYear) === filters.year)
        && (!filters.language || item.language === filters.language)
        && (!filters.type || String(item.fileType || '').toUpperCase() === filters.type.toUpperCase());
    });
    return matches.sort((a, b) => sort === 'helpful' ? getMaterialVoteState(b.id).score - getMaterialVoteState(a.id).score : sort === 'downloads' ? (b.downloads || 0) - (a.downloads || 0)
      : sort === 'rated' ? (b.rating || 0) - (a.rating || 0)
        : new Date(b.uploadedAt || 0).getTime() - new Date(a.uploadedAt || 0).getTime());
  }, [materials, search, category, filters, sort, language, voteRevision]);

  const setFilter = (key, value) => { setFilters((current) => ({ ...current, [key]: value })); setVisibleCount(pageSize); };
  const clearFilters = () => { setFilters({ university: '', faculty: '', major: '', subject: '', year: '', language: '', type: '' }); setSearch(''); setCategory(''); setVisibleCount(pageSize); };
  const noFilters = !search && !category && Object.values(filters).every((value) => !value);
  const mostHelpful = [...filtered].sort((a, b) => getMaterialVoteState(b.id).score - getMaterialVoteState(a.id).score)[0];
  const mostHelpfulScore = mostHelpful ? getMaterialVoteState(mostHelpful.id).score : 0;

  return <section className="materials-page">
    <div className="materials-breadcrumb"><button type="button" onClick={() => onNavigate?.('dashboard')}>{t.crumbHome}</button><b>/</b><strong>{t.title}</strong></div>
    <header className="materials-heading"><div><span className="materials-eyebrow">{t.library}</span><h1>{t.title}</h1><p>{t.intro}</p></div><div className="materials-heading-mark" aria-hidden="true"><span>✳</span><i/></div></header>
    {mostHelpful && mostHelpfulScore > 0 && <div className="material-demo-highlight"><span><strong>{t.helpfulLeader}:</strong> {language === 'az' ? mostHelpful.titleAz || mostHelpful.title : mostHelpful.title} · {mostHelpfulScore} {t.voteScore}</span><button type="button" onClick={() => onOpenMaterial?.(mostHelpful)}>{t.details} →</button></div>}
    {!dataReady && <div className="materials-connection"><span/> {language === 'az' ? 'Canlı material xidməti qoşulmayıb; aşağıda nümayiş üçün nümunə qeydlər göstərilir.' : 'The live materials service is not connected; demo notes are shown below for preview.'}</div>}
    {bookmarkError && <div className="materials-connection bookmark-error" role="alert"><span/> {t.bookmarkError}</div>}
    <label className="materials-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg><span className="sr-only">{t.searchLabel}</span><input value={search} onChange={(e) => { setSearch(e.target.value); setVisibleCount(pageSize); }} placeholder={t.search}/><kbd>⌕</kbd></label>

    <div className="materials-categories"><div className="materials-subhead"><div><span className="materials-eyebrow">{t.category}</span></div><button type="button" className={category === '' ? 'selected' : ''} onClick={() => { setCategory(''); setVisibleCount(pageSize); }}>{t.allCategories}</button></div><div className="category-strip">{categoryKeys.map((key, index) => <button type="button" key={key} className={`category-tile category-${index} ${category === key ? 'selected' : ''}`} onClick={() => { setCategory(category === key ? '' : key); setVisibleCount(pageSize); }}><span className="category-icon"><CategoryIcon index={index}/></span><span><strong>{t.categoryNames[index]}</strong><small>{t.categoriesDesc[index]}</small></span></button>)}</div></div>

    <section className="materials-browser">
      <div className="materials-filter-panel"><div className="materials-filter-heading"><h2>{t.filters}</h2><button type="button" onClick={clearFilters}>{t.clear}</button></div>
        <div className="materials-filter-grid">
          <label>{t.university}<select value={filters.university} onChange={(e) => setFilter('university', e.target.value)}><option value="">{t.allUniversities}</option>{universities.map((u) => <option key={u} value={u}>{universityOptionLabel(u, language)}</option>)}</select></label>
          <label>{t.faculty}<input value={filters.faculty} onChange={(e) => setFilter('faculty', e.target.value)} placeholder={t.facultyPlaceholder}/></label>
          <label>{t.major}<input value={filters.major} onChange={(e) => setFilter('major', e.target.value)} placeholder={t.majorPlaceholder}/></label>
          <label>{t.subject}<input value={filters.subject} onChange={(e) => setFilter('subject', e.target.value)} placeholder={t.subjectPlaceholder}/></label>
          <label>{t.year}<select value={filters.year} onChange={(e) => setFilter('year', e.target.value)}><option value="">{t.allYears}</option>{t.years.map((y, i) => <option key={i} value={i + 1}>{y}</option>)}</select></label>
          <label>{t.language}<select value={filters.language} onChange={(e) => setFilter('language', e.target.value)}><option value="">{t.allLanguages}</option><option value="az">{t.azLanguage}</option><option value="en">{t.enLanguage}</option></select></label>
          <label>{t.type}<select value={filters.type} onChange={(e) => setFilter('type', e.target.value)}><option value="">{t.allTypes}</option>{['PDF', 'DOCX', 'PPTX', 'Notes'].map((type, i) => <option value={type} key={type}>{language === 'az' ? t.types[i] : type}</option>)}</select></label>
        </div>
      </div>

      <div className="materials-results"><div className="materials-results-head"><p><strong>{filtered.length}</strong> {t.results}</p><label>{t.sort}<select value={sort} onChange={(e) => setSort(e.target.value)}><option value="newest">{t.newest}</option><option value="downloads">{t.downloads}</option><option value="rated">{t.rated}</option><option value="helpful">{t.helpful}</option></select></label></div>
        {filtered.length ? <><div className="materials-grid">{filtered.slice(0, visibleCount).map((item) => <MaterialCard key={item.id} item={item} t={t} language={language} isSaved={savedIds.has(String(item.id))} onToggleBookmark={toggleBookmark} onOpen={onOpenMaterial}/>)}</div>{visibleCount < filtered.length && <button type="button" className="materials-load-more" onClick={() => setVisibleCount((count) => count + pageSize)}>{t.loadMore}</button>}</> : <div className="materials-empty"><span className="materials-empty-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20"/></svg></span><h3>{!noFilters ? t.noMatchesTitle : t.emptyTitle}</h3><p>{!noFilters ? t.noMatchesBody : t.emptyBody}</p>{!noFilters && <button type="button" onClick={clearFilters}>{t.clear}</button>}</div>}
      </div>
    </section>
  </section>;
}
