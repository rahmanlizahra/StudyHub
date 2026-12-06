import { useEffect, useMemo, useState } from 'react';
import { listStudyMaterials } from './services/materials.js';
import { getSavedMaterials, removeMaterialBookmark, saveMaterialBookmark, subscribeSavedMaterials } from './services/savedMaterials.js';
import MaterialVoteControls from './components/MaterialVoteControls.jsx';
import './styles/Materials.css';
import './styles/UploadMaterialsStates.css';

const copy = {
  en: {
    crumbHome: 'Dashboard', library: 'STUDYHUB LIBRARY', title: 'Study Materials', intro: 'Find useful notes and resources shared across your university community.',
    search: 'Search materials, subjects, or majors', searchLabel: 'Search materials', filters: 'Filters', clear: 'Clear all',
    university: 'University', allUniversities: 'All universities', faculty: 'Faculty', facultyPlaceholder: 'Any faculty',
    major: 'Major', majorPlaceholder: 'Any major', subject: 'Subject', subjectPlaceholder: 'Any subject',
    year: 'Study year', allYears: 'All study years', language: 'Language', allLanguages: 'All languages', azLanguage: 'Azerbaijani', enLanguage: 'English',
    type: 'File type', allTypes: 'All file types', category: 'Browse categories', allCategories: 'All materials',
    categoryNames: ['Lecture Notes', 'Exam Questions', 'Presentations', 'Summaries', 'Practice Exercises'],
    sort: 'Sort by', newest: 'Newest', alphabetical: 'Title A–Z', results: 'materials', emptyTitle: 'No approved materials yet',
    emptyBody: 'Approved PDF study materials will appear here.', noMatchesTitle: 'No materials match these filters', noMatchesBody: 'Try another search or clear some filters.',
    error: 'Materials could not be loaded. Please try again.', retry: 'Retry', subject: 'Subject', universityLabel: 'University', facultyLabel: 'Faculty',
    majorLabel: 'Major', studyYear: 'Study year', materialLanguage: 'Language', fileSize: 'File size', open: 'Open PDF',
    loadMore: 'Load more', save: 'Save material', remove: 'Remove bookmark', bookmarkError: 'Bookmark could not be updated in this browser.', years: ['1st year', '2nd year', '3rd year', '4th year', '5th year', '6th year'],
    types: ['PDF'], languages: ['Azerbaijani', 'English'],
    categoriesDesc: ['Class notes and lecture resources', 'Past papers and exam preparation', 'Slide decks and class presentations', 'Short, focused topic reviews', 'Exercises to test what you know'],
  },
  az: {
    crumbHome: 'İdarə paneli', library: 'STUDYHUB KİTABXANASI', title: 'Dərs materialları', intro: 'Universitet icmasının paylaşdığı faydalı qeydləri və resursları tap.',
    search: 'Material, fənn və ya ixtisas axtar', searchLabel: 'Material axtar', filters: 'Filtrlər', clear: 'Hamısını sil',
    university: 'Universitet', allUniversities: 'Bütün universitetlər', faculty: 'Fakültə', facultyPlaceholder: 'İstənilən fakültə',
    major: 'İxtisas', majorPlaceholder: 'İstənilən ixtisas', subject: 'Fənn', subjectPlaceholder: 'İstənilən fənn',
    year: 'Təhsil ili', allYears: 'Bütün təhsil illəri', language: 'Dil', allLanguages: 'Bütün dillər', azLanguage: 'Azərbaycan dili', enLanguage: 'İngilis dili',
    type: 'Fayl növü', allTypes: 'Bütün fayl növləri', category: 'Kateqoriyalara bax', allCategories: 'Bütün materiallar',
    categoryNames: ['Mühazirə qeydləri', 'İmtahan sualları', 'Təqdimatlar', 'Xülasələr', 'Məşq tapşırıqları'],
    sort: 'Sıralama', newest: 'Ən yenilər', alphabetical: 'Ada görə A–Z', results: 'material', emptyTitle: 'Hələ təsdiqlənmiş material yoxdur',
    emptyBody: 'Təsdiqlənmiş PDF dərs materialları burada görünəcək.', noMatchesTitle: 'Bu filtrlərə uyğun material tapılmadı', noMatchesBody: 'Axtarışı dəyiş və ya bəzi filtrləri sil.',
    error: 'Materialları yükləmək mümkün olmadı. Yenidən cəhd et.', retry: 'Yenidən cəhd et', subject: 'Fənn', universityLabel: 'Universitet', facultyLabel: 'Fakültə',
    majorLabel: 'İxtisas', studyYear: 'Təhsil ili', materialLanguage: 'Dil', fileSize: 'Faylın ölçüsü', open: 'PDF-i aç',
    loadMore: 'Daha çox göstər', save: 'Materialı yadda saxla', remove: 'Əlfəcini sil', bookmarkError: 'Əlfəcini bu brauzerdə yeniləmək mümkün olmadı.', years: ['1-ci il', '2-ci il', '3-cü il', '4-cü il', '5-ci il', '6-cı il'],
    types: ['PDF'], languages: ['Azərbaycan dili', 'İngilis dili'],
    categoriesDesc: ['Dərs qeydləri və mühazirə resursları', 'Əvvəlki imtahanlar və hazırlıq', 'Slaydlar və dərs təqdimatları', 'Mövzular üzrə qısa xülasələr', 'Biliklərini yoxlamaq üçün tapşırıqlar'],
  },
};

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

function MaterialCard({ item, t, language, onOpen, isSaved, onToggleBookmark, onVoteUpdate }) {
  const year = t.years[Number(item.studyYear) - 1] || item.studyYear;
  const fileSize = item.fileSize < 1024 * 1024 ? `${Math.round(item.fileSize / 1024)} KB` : `${(item.fileSize / (1024 * 1024)).toFixed(1)} MB`;
  const categoryIndex = categoryKeys.indexOf(item.category);
  return <article className="material-item">
    <div className="material-item-top"><span className="material-file-badge">PDF</span><span className="material-file-badge">{categoryIndex >= 0 ? t.categoryNames[categoryIndex] : item.category}</span><button type="button" className={`material-save${isSaved ? ' is-saved' : ''}`} aria-label={isSaved ? t.remove : t.save} aria-pressed={isSaved} title={isSaved ? t.remove : t.save} onClick={() => onToggleBookmark(item)}><svg viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/></svg></button></div>
    <h3><button type="button" className="material-title-link" onClick={() => onOpen?.(item)}>{item.title}</button></h3>
    <p className="material-subject">{item.subject}</p>
    {item.description && <p className="material-description">{item.description}</p>}
    <div className="material-tags"><span>{item.university}</span><span>{year}</span><span>{item.language === 'AZ' ? t.azLanguage : t.enLanguage}</span></div>
    <dl className="material-details"><div><dt>{t.facultyLabel}</dt><dd>{item.faculty}</dd></div><div><dt>{t.majorLabel}</dt><dd>{item.major}</dd></div><div><dt>{t.fileSize}</dt><dd>{fileSize}</dd></div></dl>
    <div className="material-card-actions"><MaterialVoteControls materialId={item.id} language={language} initialState={{ likes: item.likes, dislikes: item.dislikes, userVote: item.userVote }} onVoteUpdate={onVoteUpdate}/><button type="button" className="material-details-link" onClick={() => onOpen?.(item)}>{t.open} →</button></div>
  </article>;
}

export default function StudyMaterialsPage({ language = 'en', onNavigate, onOpenMaterial }) {
  const t = copy[language] || copy.en;
  const [materials, setMaterials] = useState([]);
  const [savedMaterials, setSavedMaterials] = useState(() => getSavedMaterials());
  const [bookmarkError, setBookmarkError] = useState(false);
  const [loadState, setLoadState] = useState('loading');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [filters, setFilters] = useState({ university: '', faculty: '', major: '', subject: '', year: '', language: '', type: '' });

  async function loadMaterials() {
    setLoadState('loading');
    try { setMaterials(await listStudyMaterials()); setLoadState('ready'); }
    catch { setLoadState('error'); }
  }

  useEffect(() => { loadMaterials(); }, []);
  useEffect(() => subscribeSavedMaterials(setSavedMaterials), []);

  function toggleBookmark(item) {
    const saved = savedMaterials.some((savedItem) => String(savedItem.id) === String(item.id));
    const updated = saved
      ? removeMaterialBookmark(item.id)
      : saveMaterialBookmark({
        ...item,
        fileType: 'PDF',
        language: String(item.language || '').toLowerCase(),
        uploadedAt: item.uploadedAt || item.createdAt || null,
        rating: Number(item.rating || 0),
      });
    setBookmarkError(!updated);
  }

  const universities = [...new Set(materials.map((item) => item.university))].sort((a, b) => a.localeCompare(b));
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase(language === 'az' ? 'az' : 'en');
    const matches = materials.filter((item) => {
      const text = [item.title, item.subject, item.faculty, item.major, item.university, item.category].filter(Boolean).join(' ').toLocaleLowerCase(language === 'az' ? 'az' : 'en');
      return (!query || text.includes(query)) && (!category || item.category === category)
        && (!filters.university || item.university === filters.university)
        && (!filters.faculty || String(item.faculty || '').toLocaleLowerCase().includes(filters.faculty.toLocaleLowerCase()))
        && (!filters.major || String(item.major || '').toLocaleLowerCase().includes(filters.major.toLocaleLowerCase()))
        && (!filters.subject || String(item.subject || '').toLocaleLowerCase().includes(filters.subject.toLocaleLowerCase()))
        && (!filters.year || String(item.studyYear) === filters.year)
        && (!filters.language || item.language === filters.language)
        && (!filters.type || filters.type === 'PDF');
    });
    return matches.sort((a, b) => sort === 'title' ? a.title.localeCompare(b.title) : Number(b.id) - Number(a.id));
  }, [materials, search, category, filters, sort, language]);

  const setFilter = (key, value) => { setFilters((current) => ({ ...current, [key]: value })); setVisibleCount(pageSize); };
  const clearFilters = () => { setFilters({ university: '', faculty: '', major: '', subject: '', year: '', language: '', type: '' }); setSearch(''); setCategory(''); setVisibleCount(pageSize); };
  const noFilters = !search && !category && Object.values(filters).every((value) => !value);

  return <section className="materials-page">
    <div className="materials-breadcrumb"><button type="button" onClick={() => onNavigate?.('dashboard')}>{t.crumbHome}</button><b>/</b><strong>{t.title}</strong></div>
    <header className="materials-heading"><div><span className="materials-eyebrow">{t.library}</span><h1>{t.title}</h1><p>{t.intro}</p></div><div className="materials-heading-mark" aria-hidden="true"><span>✳</span><i/></div></header>
    <label className="materials-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg><span className="sr-only">{t.searchLabel}</span><input value={search} onChange={(e) => { setSearch(e.target.value); setVisibleCount(pageSize); }} placeholder={t.search}/><kbd>⌕</kbd></label>

    <div className="materials-categories"><div className="materials-subhead"><div><span className="materials-eyebrow">{t.category}</span></div><button type="button" className={category === '' ? 'selected' : ''} onClick={() => { setCategory(''); setVisibleCount(pageSize); }}>{t.allCategories}</button></div><div className="category-strip">{categoryKeys.map((key, index) => <button type="button" key={key} className={`category-tile category-${index} ${category === key ? 'selected' : ''}`} onClick={() => { setCategory(category === key ? '' : key); setVisibleCount(pageSize); }}><span className="category-icon"><CategoryIcon index={index}/></span><span><strong>{t.categoryNames[index]}</strong><small>{t.categoriesDesc[index]}</small></span></button>)}</div></div>

    {bookmarkError && <div className="materials-connection bookmark-error" role="alert"><span/>{t.bookmarkError}</div>}
    <section className="materials-browser"><div className="materials-filter-panel"><div className="materials-filter-heading"><h2>{t.filters}</h2><button type="button" onClick={clearFilters}>{t.clear}</button></div>
      <div className="materials-filter-grid">
        <label>{t.university}<select value={filters.university} onChange={(e) => setFilter('university', e.target.value)}><option value="">{t.allUniversities}</option>{universities.map((name) => <option key={name}>{name}</option>)}</select></label>
        <label>{t.faculty}<input value={filters.faculty} onChange={(e) => setFilter('faculty', e.target.value)} placeholder={t.facultyPlaceholder}/></label>
        <label>{t.major}<input value={filters.major} onChange={(e) => setFilter('major', e.target.value)} placeholder={t.majorPlaceholder}/></label>
        <label>{t.subject}<input value={filters.subject} onChange={(e) => setFilter('subject', e.target.value)} placeholder={t.subjectPlaceholder}/></label>
        <label>{t.year}<select value={filters.year} onChange={(e) => setFilter('year', e.target.value)}><option value="">{t.allYears}</option>{t.years.map((year, index) => <option key={year} value={index + 1}>{year}</option>)}</select></label>
        <label>{t.language}<select value={filters.language} onChange={(e) => setFilter('language', e.target.value)}><option value="">{t.allLanguages}</option><option value="AZ">{t.azLanguage}</option><option value="EN">{t.enLanguage}</option></select></label>
        <label>{t.type}<select value={filters.type} onChange={(e) => setFilter('type', e.target.value)}><option value="">{t.allTypes}</option><option value="PDF">PDF</option></select></label>
      </div>
    </div>
    <div className="materials-results"><div className="materials-results-head"><p><strong>{filtered.length}</strong> {t.results}</p><label>{t.sort}<select value={sort} onChange={(e) => setSort(e.target.value)}><option value="newest">{t.newest}</option><option value="title">{t.alphabetical}</option></select></label></div>
      {loadState === 'loading' ? <div className="materials-empty" role="status"><p>{language === 'az' ? 'Materiallar yüklənir…' : 'Loading materials…'}</p></div>
        : loadState === 'error' ? <div className="materials-empty"><p role="alert">{t.error}</p><button type="button" onClick={loadMaterials}>{t.retry}</button></div>
          : filtered.length ? <><div className="materials-grid">{filtered.slice(0, visibleCount).map((item) => <MaterialCard key={item.id} item={item} t={t} language={language} onOpen={onOpenMaterial} isSaved={savedMaterials.some((savedItem) => String(savedItem.id) === String(item.id))} onToggleBookmark={toggleBookmark} onVoteUpdate={(voteState) => setMaterials((current) => current.map((material) => String(material.id) === String(item.id) ? { ...material, ...voteState } : material))}/>)}</div>{visibleCount < filtered.length && <button type="button" className="materials-load-more" onClick={() => setVisibleCount((count) => count + pageSize)}>{t.loadMore}</button>}</>
            : <div className="materials-empty"><span className="materials-empty-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20"/></svg></span><h3>{!noFilters ? t.noMatchesTitle : t.emptyTitle}</h3><p>{!noFilters ? t.noMatchesBody : t.emptyBody}</p>{!noFilters && <button type="button" onClick={clearFilters}>{t.clear}</button>}</div>}
    </div></section>
  </section>;
}
