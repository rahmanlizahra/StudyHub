import { useEffect, useState } from 'react';
import { signOut } from './services/auth.js';
import { getStudentProfile, updateStudentProfile } from './services/dashboard.js';
import { getFaculties, getUniversities } from './services/academic.js';
import StudyMaterialsPage from './StudyMaterialsPage.jsx';
import UploadMaterialsPage from './UploadMaterialsPage.jsx';
import QuizPage from './QuizPage.jsx';
import QuizHistoryPage from './QuizHistoryPage.jsx';
import SavedMaterialsPage from './SavedMaterialsPage.jsx';
import PdfMaterialViewer from './components/PdfMaterialViewer.jsx';
import './styles/Dashboard.css';
import './styles/SidebarLogout.css';

const words = {
  en: {
    brand: 'StudyHub home', nav: ['Dashboard', 'Study materials', 'Upload materials', 'Quizzes', 'Quiz history', 'Saved materials', 'Profile settings'],
    welcome: 'Welcome to your study space', subtitle: 'Keep your learning organized and take the next step at your own pace.',
    notice: 'Connected profile', noticeText: 'Your profile information is loaded from your StudyHub account.',
    profileLoading: 'Loading your profile…', profileLoadError: 'Your profile could not be loaded. Please log in again or retry.', profileEmpty: 'No profile information is available.',
    cards: ['Study Materials', 'Upload Materials', 'Quizzes', 'Saved Materials'],
    cardDesc: ['Browse course notes and resources.', 'Share useful materials with students.', 'Practice and check your knowledge.', 'Quickly return to saved resources.'],
    overview: 'Overview', recent: 'Recent activity', seeAll: 'View all', activityEmpty: 'Your recent activity will appear here once connected.',
    profile: 'Student profile', profileSub: 'Your university and study details', university: 'University', faculty: 'Faculty', major: 'Major', year: 'Study year',
    empty: 'No connected data yet', emptyDesc: 'This section will show your {section} when StudyHub is connected to its data service.',
    uploadUnavailable: 'Uploads will be available when the StudyHub service is connected.',
    profileSettings: 'Profile settings', profileSettingsSub: 'Manage your academic information.', save: 'Save changes', saving: 'Saving…',
    profileUnavailable: 'Profile updates are not available yet.', saved: 'Your profile was updated.',
    editProfile: 'Edit profile', cancel: 'Cancel',
    loadingOptions: 'Loading options…', lookupError: 'Academic options could not be loaded.',
    fieldErrors: { fullName: 'Enter a full name between 2 and 150 characters.', universityId: 'Choose a valid university.', facultyId: 'Choose a faculty for this university.', major: 'Enter a major of at most 150 characters.', studyYear: 'Choose a study year from 1 to 6.' },
    studentRole: 'Student', language: 'Switch language', signOut: 'Log out', menu: 'Open navigation', close: 'Close navigation',
    emptyTitle: 'Nothing to show yet', welcomeCard: 'Your study space is ready',
  },
  az: {
    brand: 'StudyHub ana səhifəsi', nav: ['İdarə paneli', 'Dərs materialları', 'Material yüklə', 'Testlər', 'Test tarixçəsi', 'Yadda saxlanılanlar', 'Profil ayarları'],
    welcome: 'Öyrənmə məkanına xoş gəldin', subtitle: 'Öyrənməni qaydaya sal və növbəti addımını öz tempinlə at.',
    notice: 'Profil qoşulub', noticeText: 'Profil məlumatların StudyHub hesabından yüklənib.',
    profileLoading: 'Profilin yüklənir…', profileLoadError: 'Profil yüklənmədi. Yenidən daxil ol və ya təkrar cəhd et.', profileEmpty: 'Profil məlumatı mövcud deyil.',
    cards: ['Dərs materialları', 'Material yüklə', 'Testlər', 'Yadda saxlanılanlar'],
    cardDesc: ['Fənn qeydlərinə və resurslara bax.', 'Faydalı materialları tələbələrlə paylaş.', 'Biliklərini yoxla və məşq et.', 'Yadda saxladığın resurslara qayıt.'],
    overview: 'Ümumi baxış', recent: 'Son fəaliyyət', seeAll: 'Hamısına bax', activityEmpty: 'StudyHub qoşulduqdan sonra son fəaliyyətin burada görünəcək.',
    profile: 'Tələbə profili', profileSub: 'Universitet və təhsil məlumatların', university: 'Universitet', faculty: 'Fakültə', major: 'İxtisas', year: 'Təhsil ili',
    empty: 'Hələ qoşulmuş məlumat yoxdur', emptyDesc: 'StudyHub məlumat xidmətinə qoşulduqdan sonra {section} burada görünəcək.',
    uploadUnavailable: 'StudyHub xidməti qoşulduqdan sonra material yükləmək mümkün olacaq.',
    profileSettings: 'Profil ayarları', profileSettingsSub: 'Təhsil məlumatlarını idarə et.', save: 'Dəyişiklikləri yadda saxla', saving: 'Yadda saxlanılır…',
    profileUnavailable: 'Profil yeniləmələri hələ qoşulmayıb. Dəyişikliklərin yadda saxlanmayıb.', saved: 'Profilin yeniləndi.',
    editProfile: 'Profili redaktə et', cancel: 'Ləğv et',
    loadingOptions: 'Seçimlər yüklənir…', lookupError: 'Təhsil seçimləri yüklənmədi.',
    fieldErrors: { fullName: '2–150 simvol arasında tam ad daxil et.', universityId: 'Universitet seç.', facultyId: 'Bu universitetə aid fakültə seç.', major: '150 simvoldan qısa ixtisas daxil et.', studyYear: '1–6 arası təhsil ili seç.' },
    studentRole: 'Tələbə', language: 'Dili dəyiş', signOut: 'Çıxış', menu: 'Naviqasiyanı aç', close: 'Naviqasiyanı bağla',
    emptyTitle: 'Hələ göstəriləcək məlumat yoxdur', welcomeCard: 'Öyrənmə məkanın hazırdır',
  },
};

const sections = ['dashboard', 'materials', 'upload', 'quizzes', 'quiz-history', 'saved', 'profile'];

function Brand() {
  return <a className="dash-brand" href="/" aria-label="StudyHub"><span className="dash-mark"><i/><i/><i/><i/></span><span>study<span>hub</span></span></a>;
}

function Icon({ name }) {
  const paths = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    materials: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h6"/></>,
    upload: <><path d="M12 16V4m-5 5 5-5 5 5"/><path d="M5 14v5h14v-5"/></>,
    quizzes: <><path d="M9 11 11 13 15.5 8.5"/><circle cx="12" cy="12" r="9"/></>,
    saved: <><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/></>,
    profile: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function StudentDashboard() {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem('studyhub-language') === 'az' ? 'az' : 'en'; } catch { return 'en'; }
  });
  const [section, setSection] = useState(() => window.location.pathname.endsWith('/materials') ? 'materials' : 'dashboard');
  const [activeMaterial, setActiveMaterial] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [profileStatus, setProfileStatus] = useState('loading');
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState(null);
  const [universities, setUniversities] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveFields, setSaveFields] = useState({});
  const [saveSuccess, setSaveSuccess] = useState(false);
  const t = words[language];

  useEffect(() => {
    let active = true;
    getStudentProfile()
      .then((user) => {
        if (!active) return;
        setProfile(user);
        setProfileStatus(user ? 'ready' : 'empty');
      })
      .catch(() => { if (active) setProfileStatus('error'); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!editingProfile || !profileDraft?.universityId) return undefined;
    let active = true;
    setLookupLoading(true);
    setLookupError('');
    getFaculties(profileDraft.universityId)
      .then((items) => { if (active) setFaculties(items); })
      .catch(() => { if (active) setLookupError(t.lookupError); })
      .finally(() => { if (active) setLookupLoading(false); });
    return () => { active = false; };
  }, [editingProfile, profileDraft?.universityId, t.lookupError]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === 'az' ? 'StudyHub — Tələbə paneli' : 'StudyHub — Student dashboard';
    try { localStorage.setItem('studyhub-language', language); } catch { /* Storage may be unavailable. */ }
  }, [language]);

  const changeLanguage = () => setLanguage((current) => current === 'en' ? 'az' : 'en');
  const logout = () => { signOut(); window.location.replace('/login'); };
  const goTo = (next) => { setSection(next); setMenuOpen(false); };
  const openMaterial = (material) => { setActiveMaterial(material); setSection('viewer'); setMenuOpen(false); };
  const sectionIndex = sections.indexOf(section);
  const sectionLabel = section === 'viewer' ? (language === 'az' ? 'Qeyd' : 'Note') : t.nav[sectionIndex];

  async function beginProfileEdit() {
    if (!profile) return;
    setLookupError(''); setSaveError(''); setSaveFields({}); setSaveSuccess(false);
    setLookupLoading(true);
    try {
      const options = await getUniversities();
      setUniversities(options);
      setProfileDraft({ fullName: profile.fullName, universityId: profile.universityId, facultyId: profile.facultyId, major: profile.major, studyYear: profile.studyYear });
      setEditingProfile(true);
    } catch {
      setLookupError(t.lookupError);
    } finally { setLookupLoading(false); }
  }

  function cancelProfileEdit() {
    setProfileDraft(null); setEditingProfile(false); setFaculties([]); setLookupError(''); setSaveError(''); setSaveFields({});
  }

  async function saveProfile(event) {
    event.preventDefault();
    setSaveLoading(true); setSaveError(''); setSaveFields({}); setSaveSuccess(false);
    try {
      const refreshed = await updateStudentProfile(profileDraft);
      setProfile(refreshed); setProfileDraft(null); setEditingProfile(false); setFaculties([]); setSaveSuccess(true);
    } catch (error) {
      setSaveFields(error?.fields || {});
      setSaveError(error?.message === 'Faculty does not belong to the selected university'
        ? (language === 'az' ? 'Fakültə seçilmiş universitetə aid deyil.' : error.message)
        : error?.message === 'Validation failed'
          ? (language === 'az' ? 'Məlumatları yoxlayın.' : error.message)
          : (language === 'az' ? 'Profil yadda saxlanmadı. Yenidən cəhd et.' : 'Profile could not be saved. Please try again.'));
    } finally { setSaveLoading(false); }
  }

  const nav = sections.map((id, index) => ({ id, label: t.nav[index], icon: id === 'profile' ? 'profile' : id === 'quiz-history' ? 'quizzes' : id }));
  const cards = ['materials', 'upload', 'quizzes', 'saved'];

  return (
    <div className="dashboard-shell">
      <aside className={`dash-sidebar ${menuOpen ? 'is-open' : ''}`}>
        <div className="dash-side-top"><Brand/><button type="button" className="dash-close" onClick={() => setMenuOpen(false)} aria-label={t.close}>×</button></div>
        <div className="dash-side-label">{t.overview}</div>
        <nav className="dash-nav" aria-label={language === 'az' ? 'Əsas naviqasiya' : 'Main navigation'}>
          {nav.map((item) => <button type="button" className={section === item.id ? 'active' : ''} key={item.id} onClick={() => goTo(item.id)}><Icon name={item.icon}/><span>{item.label}</span>{section === item.id && <i className="dash-active-dot"/>}</button>)}
        </nav>
        <div className="dash-side-bottom"><div className="dash-student-badge"><span className="dash-avatar">{profile?.fullName?.[0] || 'S'}</span><span><strong>{profile?.fullName || t.studentRole}</strong><small>{profile?.role || 'StudyHub'}</small></span></div><button type="button" className="dash-logout-button" onClick={logout}>{t.signOut}</button></div>
      </aside>
      {menuOpen && <button type="button" className="dash-backdrop" aria-label={t.close} onClick={() => setMenuOpen(false)}/>}

      <main className="dash-main">
        <header className="dash-topbar"><button type="button" className="dash-menu" onClick={() => setMenuOpen(true)} aria-label={t.menu}><Icon name="menu"/></button><div className="dash-crumb">{t.nav[0]} <span>/</span> <strong>{sectionLabel}</strong></div><button type="button" className="dash-lang" onClick={changeLanguage} aria-label={t.language}>{language === 'en' ? 'AZ' : 'EN'} <span>⌄</span></button></header>
        <div className="dash-content">
          {section === 'dashboard' ? <>
            <section className="dash-welcome"><div><span className="dash-eyebrow">STUDYHUB</span><h1>{profileStatus === 'loading' ? t.profileLoading : profileStatus === 'error' ? t.profileLoadError : profileStatus === 'empty' ? t.profileEmpty : profile.fullName}</h1><p>{t.subtitle}</p></div><div className="dash-welcome-art"><span className="welcome-orbit"/><span className="welcome-spark">✳</span><div className="welcome-book"><Icon name="materials"/></div></div></section>
            {profileStatus === 'ready' && <div className="dash-connection"><span className="connection-dot"/><span><strong>{t.notice}</strong> {t.noticeText}</span></div>}
            <section className="dash-section"><div className="dash-section-heading"><div><span className="dash-eyebrow">{t.overview}</span><h2>{language === 'az' ? 'Öyrənməyə davam et' : 'Keep learning'}</h2></div></div>
              <div className="dash-cards">{cards.map((id, index) => <button type="button" className={`dash-card dash-card-${id}`} key={id} onClick={() => goTo(id)}><span className="dash-card-icon"><Icon name={id}/></span><span className="dash-card-arrow"><Icon name="arrow"/></span><strong>{t.cards[index]}</strong><small>{t.cardDesc[index]}</small></button>)}</div>
            </section>
            <div className="dash-lower-grid">
              <section className="dash-panel"><div className="dash-panel-heading"><h2>{t.recent}</h2><button type="button" onClick={() => goTo('materials')}>{t.seeAll} <span>↗</span></button></div><div className="dash-empty-activity"><span className="empty-activity-icon"><Icon name="dashboard"/></span><p>{t.activityEmpty}</p></div></section>
              <section className="dash-panel dash-profile-summary"><div className="dash-panel-heading"><h2>{t.profile}</h2><button type="button" onClick={() => goTo('profile')}>{language === 'az' ? 'Bax' : 'View'} <span>↗</span></button></div><p>{t.profileSub}</p>{profileStatus === 'loading' ? <p role="status">{t.profileLoading}</p> : profileStatus === 'error' ? <p role="alert">{t.profileLoadError}</p> : profileStatus === 'empty' ? <p>{t.profileEmpty}</p> : <dl>{[['universityName', t.university], ['facultyName', t.faculty], ['major', t.major], ['studyYear', t.year]].map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{profile[key] ?? '—'}</dd></div>)}</dl>}</section>
            </div>
          </> : section === 'materials' ? <StudyMaterialsPage language={language} onNavigate={goTo} onOpenMaterial={openMaterial}/> : section === 'upload' ? <UploadMaterialsPage language={language} onNavigate={goTo} profile={profile}/> : section === 'quizzes' ? <QuizPage language={language} onNavigate={goTo}/> : section === 'quiz-history' ? <QuizHistoryPage language={language}/> : section === 'saved' ? <SavedMaterialsPage language={language} onNavigate={goTo} onOpenMaterial={openMaterial}/> : section === 'viewer' ? <PdfMaterialViewer materialId={activeMaterial?.id} title={activeMaterial?.title} material={activeMaterial} language={language} onBack={() => goTo('materials')}/> : section === 'profile' ? <section className="dash-inner-page">
            <span className="dash-eyebrow">{t.profile}</span><h1>{t.profileSettings}</h1><p className="dash-page-intro">{t.profileSettingsSub}</p>
            {profileStatus === 'loading' ? <p role="status">{t.profileLoading}</p> : profileStatus === 'error' ? <p role="alert" className="dash-save-error">{t.profileLoadError}</p> : profileStatus === 'empty' ? <p>{t.profileEmpty}</p> : <>
              <div className="dash-connection"><span className="connection-dot"/>{t.noticeText}</div>
              {saveSuccess && <p role="status" className="dash-save-error">{t.saved}</p>}
              {editingProfile ? <form className="dash-settings-form" onSubmit={saveProfile}>
                <label>{language === 'az' ? 'Ad və soyad' : 'Full name'}<input value={profileDraft.fullName} maxLength="150" required onChange={(e) => setProfileDraft({ ...profileDraft, fullName: e.target.value })}/>{saveFields.fullName && <small role="alert">{t.fieldErrors.fullName}</small>}</label>
                <label>{language === 'az' ? 'E-poçt' : 'Email'}<input value={profile.email} readOnly /></label>
                <label>{t.university}<select value={profileDraft.universityId} required onChange={(e) => setProfileDraft({ ...profileDraft, universityId: Number(e.target.value), facultyId: 0 })}><option value="">{t.choose || 'Choose'}</option>{universities.map((item) => <option key={item.universityId} value={item.universityId}>{item.name}</option>)}</select>{saveFields.universityId && <small role="alert">{t.fieldErrors.universityId}</small>}</label>
                <label>{t.faculty}<select value={profileDraft.facultyId || ''} required disabled={!profileDraft.universityId || lookupLoading} onChange={(e) => setProfileDraft({ ...profileDraft, facultyId: Number(e.target.value) })}><option value="">{lookupLoading ? t.loadingOptions : (language === 'az' ? 'Fakültə seç' : 'Choose a faculty')}</option>{faculties.map((item) => <option key={item.facultyId} value={item.facultyId}>{item.name}</option>)}</select>{saveFields.facultyId && <small role="alert">{t.fieldErrors.facultyId}</small>}</label>
                <label>{t.major}<input value={profileDraft.major} maxLength="150" required onChange={(e) => setProfileDraft({ ...profileDraft, major: e.target.value })}/>{saveFields.major && <small role="alert">{t.fieldErrors.major}</small>}</label>
                <label>{t.year}<select value={profileDraft.studyYear} required onChange={(e) => setProfileDraft({ ...profileDraft, studyYear: Number(e.target.value) })}><option value="">{language === 'az' ? 'Təhsil ilini seç' : 'Choose study year'}</option>{Array.from({ length: 6 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}</select>{saveFields.studyYear && <small role="alert">{t.fieldErrors.studyYear}</small>}</label>
                <label>{language === 'az' ? 'Rol' : 'Role'}<input value={profile.role} readOnly /></label>
                {lookupError && <p role="alert" className="dash-save-error">{lookupError}</p>}
                {saveError && <p role="alert" className="dash-save-error">{saveError}</p>}
                <div className="profile-edit-actions"><button type="submit" disabled={saveLoading || lookupLoading}>{saveLoading ? t.saving : t.save} <Icon name="arrow"/></button><button type="button" disabled={saveLoading} onClick={cancelProfileEdit}>{t.cancel}</button></div>
              </form> : <>
                <div className="dash-settings-form">{[[language === 'az' ? 'Ad və soyad' : 'Full name', profile.fullName], [language === 'az' ? 'E-poçt' : 'Email', profile.email], [t.university, profile.universityName], [t.faculty, profile.facultyName], [t.major, profile.major], [t.year, profile.studyYear], [language === 'az' ? 'Rol' : 'Role', profile.role]].map(([label, value]) => <label key={label}>{label}<input value={value ?? ''} readOnly /></label>)}</div>
                {lookupError && <p role="alert" className="dash-save-error">{lookupError}</p>}
                <button type="button" className="profile-edit-button" disabled={lookupLoading} onClick={beginProfileEdit}>{lookupLoading ? t.loadingOptions : t.editProfile}</button>
              </>}
            </>}</section> : <section className="dash-inner-page"><span className="dash-eyebrow">{sectionLabel}</span><h1>{sectionLabel}</h1><p className="dash-page-intro">{t.cardDesc[cards.indexOf(section)] || t.subtitle}</p><div className="dash-empty-state"><span className="dash-empty-icon"><Icon name={section === 'upload' ? 'upload' : section}/></span><h2>{t.emptyTitle}</h2><p>{section === 'upload' ? t.uploadUnavailable : t.emptyDesc.replace('{section}', sectionLabel.toLowerCase())}</p></div></section>}
          <footer className="dash-footer"><span>StudyHub</span><span>{language === 'az' ? 'Universitet həyatı üçün yaradılıb.' : 'Made for university life.'}</span></footer>
        </div>
      </main>
    </div>
  );
}

export default StudentDashboard;
