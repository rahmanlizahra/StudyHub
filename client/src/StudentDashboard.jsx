import { useEffect, useState } from 'react';
import { updateStudentProfile } from './services/dashboard.js';
import StudyMaterialsPage from './StudyMaterialsPage.jsx';
import UploadMaterialsPage from './UploadMaterialsPage.jsx';
import QuizPage from './QuizPage.jsx';
import SavedMaterialsPage from './SavedMaterialsPage.jsx';
import MarkdownNoteViewer from './MarkdownNoteViewer.jsx';
import './styles/Dashboard.css';

const words = {
  en: {
    brand: 'StudyHub home', nav: ['Dashboard', 'Study materials', 'Upload materials', 'Quizzes', 'Saved materials', 'Profile settings'],
    welcome: 'Welcome to your study space', subtitle: 'Keep your learning organized and take the next step at your own pace.',
    notice: 'Dashboard preview', noticeText: 'Connect your StudyHub account to load your profile, materials, and activity.',
    cards: ['Study Materials', 'Upload Materials', 'Quizzes', 'Saved Materials'],
    cardDesc: ['Browse course notes and resources.', 'Share useful materials with students.', 'Practice and check your knowledge.', 'Quickly return to saved resources.'],
    overview: 'Overview', recent: 'Recent activity', seeAll: 'View all', activityEmpty: 'Your recent activity will appear here once connected.',
    profile: 'Student profile', profileSub: 'Your university and study details', university: 'University', faculty: 'Faculty', major: 'Major', year: 'Study year',
    empty: 'No connected data yet', emptyDesc: 'This section will show your {section} when StudyHub is connected to its data service.',
    uploadUnavailable: 'Uploads will be available when the StudyHub service is connected.',
    profileSettings: 'Profile settings', profileSettingsSub: 'Manage your academic information.', save: 'Save changes', saving: 'Saving…',
    profileUnavailable: 'Profile updates are not connected yet. Your changes have not been saved.', saved: 'Your profile was updated.',
    studentRole: 'Student', language: 'Switch language', signOut: 'Back to StudyHub', menu: 'Open navigation', close: 'Close navigation',
    emptyTitle: 'Nothing to show yet', welcomeCard: 'Your study space is ready',
  },
  az: {
    brand: 'StudyHub ana səhifəsi', nav: ['İdarə paneli', 'Dərs materialları', 'Material yüklə', 'Testlər', 'Yadda saxlanılanlar', 'Profil ayarları'],
    welcome: 'Öyrənmə məkanına xoş gəldin', subtitle: 'Öyrənməni qaydaya sal və növbəti addımını öz tempinlə at.',
    notice: 'İdarə panelinin önbaxışı', noticeText: 'Profilini, materiallarını və fəaliyyətini görmək üçün StudyHub hesabını qoş.',
    cards: ['Dərs materialları', 'Material yüklə', 'Testlər', 'Yadda saxlanılanlar'],
    cardDesc: ['Fənn qeydlərinə və resurslara bax.', 'Faydalı materialları tələbələrlə paylaş.', 'Biliklərini yoxla və məşq et.', 'Yadda saxladığın resurslara qayıt.'],
    overview: 'Ümumi baxış', recent: 'Son fəaliyyət', seeAll: 'Hamısına bax', activityEmpty: 'StudyHub qoşulduqdan sonra son fəaliyyətin burada görünəcək.',
    profile: 'Tələbə profili', profileSub: 'Universitet və təhsil məlumatların', university: 'Universitet', faculty: 'Fakültə', major: 'İxtisas', year: 'Təhsil ili',
    empty: 'Hələ qoşulmuş məlumat yoxdur', emptyDesc: 'StudyHub məlumat xidmətinə qoşulduqdan sonra {section} burada görünəcək.',
    uploadUnavailable: 'StudyHub xidməti qoşulduqdan sonra material yükləmək mümkün olacaq.',
    profileSettings: 'Profil ayarları', profileSettingsSub: 'Təhsil məlumatlarını idarə et.', save: 'Dəyişiklikləri yadda saxla', saving: 'Yadda saxlanılır…',
    profileUnavailable: 'Profil yeniləmələri hələ qoşulmayıb. Dəyişikliklərin yadda saxlanmayıb.', saved: 'Profilin yeniləndi.',
    studentRole: 'Tələbə', language: 'Dili dəyiş', signOut: 'StudyHub ana səhifəsinə qayıt', menu: 'Naviqasiyanı aç', close: 'Naviqasiyanı bağla',
    emptyTitle: 'Hələ göstəriləcək məlumat yoxdur', welcomeCard: 'Öyrənmə məkanın hazırdır',
  },
};

const sections = ['dashboard', 'materials', 'upload', 'quizzes', 'saved', 'profile'];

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
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({ university: '', faculty: '', major: '', year: '' });
  const t = words[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === 'az' ? 'StudyHub — Tələbə paneli' : 'StudyHub — Student dashboard';
    try { localStorage.setItem('studyhub-language', language); } catch { /* Storage may be unavailable. */ }
  }, [language]);

  const changeLanguage = () => setLanguage((current) => current === 'en' ? 'az' : 'en');
  const goTo = (next) => { setSection(next); setMenuOpen(false); setSaveError(''); };
  const openMaterial = (material) => { setActiveMaterial(material); setSection('viewer'); setMenuOpen(false); };
  const sectionIndex = sections.indexOf(section);
  const sectionLabel = section === 'viewer' ? (language === 'az' ? 'Qeyd' : 'Note') : t.nav[sectionIndex];

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setSaveError('');
    try { await updateStudentProfile(profile); }
    catch { setSaveError(t.profileUnavailable); }
    finally { setSaving(false); }
  }

  const nav = sections.map((id, index) => ({ id, label: t.nav[index], icon: id === 'profile' ? 'profile' : id }));
  const cards = ['materials', 'upload', 'quizzes', 'saved'];

  return (
    <div className="dashboard-shell">
      <aside className={`dash-sidebar ${menuOpen ? 'is-open' : ''}`}>
        <div className="dash-side-top"><Brand/><button type="button" className="dash-close" onClick={() => setMenuOpen(false)} aria-label={t.close}>×</button></div>
        <div className="dash-side-label">{t.overview}</div>
        <nav className="dash-nav" aria-label={language === 'az' ? 'Əsas naviqasiya' : 'Main navigation'}>
          {nav.map((item) => <button type="button" className={section === item.id ? 'active' : ''} key={item.id} onClick={() => goTo(item.id)}><Icon name={item.icon}/><span>{item.label}</span>{section === item.id && <i className="dash-active-dot"/>}</button>)}
        </nav>
        <div className="dash-side-bottom"><div className="dash-student-badge"><span className="dash-avatar">S</span><span><strong>{t.studentRole}</strong><small>StudyHub</small></span></div><a href="/" className="dash-home-link">← <span>{t.signOut}</span></a></div>
      </aside>
      {menuOpen && <button type="button" className="dash-backdrop" aria-label={t.close} onClick={() => setMenuOpen(false)}/>}

      <main className="dash-main">
        <header className="dash-topbar"><button type="button" className="dash-menu" onClick={() => setMenuOpen(true)} aria-label={t.menu}><Icon name="menu"/></button><div className="dash-crumb">{t.nav[0]} <span>/</span> <strong>{sectionLabel}</strong></div><button type="button" className="dash-lang" onClick={changeLanguage} aria-label={t.language}>{language === 'en' ? 'AZ' : 'EN'} <span>⌄</span></button></header>
        <div className="dash-content">
          {section === 'dashboard' ? <>
            <section className="dash-welcome"><div><span className="dash-eyebrow">STUDYHUB</span><h1>{t.welcome}</h1><p>{t.subtitle}</p></div><div className="dash-welcome-art"><span className="welcome-orbit"/><span className="welcome-spark">✳</span><div className="welcome-book"><Icon name="materials"/></div></div></section>
            <div className="dash-connection"><span className="connection-dot"/><span><strong>{t.notice}</strong> {t.noticeText}</span></div>
            <section className="dash-section"><div className="dash-section-heading"><div><span className="dash-eyebrow">{t.overview}</span><h2>{language === 'az' ? 'Öyrənməyə davam et' : 'Keep learning'}</h2></div></div>
              <div className="dash-cards">{cards.map((id, index) => <button type="button" className={`dash-card dash-card-${id}`} key={id} onClick={() => goTo(id)}><span className="dash-card-icon"><Icon name={id}/></span><span className="dash-card-arrow"><Icon name="arrow"/></span><strong>{t.cards[index]}</strong><small>{t.cardDesc[index]}</small></button>)}</div>
            </section>
            <div className="dash-lower-grid">
              <section className="dash-panel"><div className="dash-panel-heading"><h2>{t.recent}</h2><button type="button" onClick={() => goTo('materials')}>{t.seeAll} <span>↗</span></button></div><div className="dash-empty-activity"><span className="empty-activity-icon"><Icon name="dashboard"/></span><p>{t.activityEmpty}</p></div></section>
              <section className="dash-panel dash-profile-summary"><div className="dash-panel-heading"><h2>{t.profile}</h2><button type="button" onClick={() => goTo('profile')}>{language === 'az' ? 'Redaktə et' : 'Edit'} <span>↗</span></button></div><p>{t.profileSub}</p><dl>{[['university', t.university], ['faculty', t.faculty], ['major', t.major], ['year', t.year]].map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{profile[key] || '—'}</dd></div>)}</dl></section>
            </div>
          </> : section === 'materials' ? <StudyMaterialsPage language={language} onNavigate={goTo} onOpenMaterial={openMaterial}/> : section === 'upload' ? <UploadMaterialsPage language={language} onNavigate={goTo}/> : section === 'quizzes' ? <QuizPage language={language} onNavigate={goTo}/> : section === 'saved' ? <SavedMaterialsPage language={language} onNavigate={goTo} onOpenMaterial={openMaterial}/> : section === 'viewer' ? <MarkdownNoteViewer material={activeMaterial} language={language} onNavigate={goTo}/> : section === 'profile' ? <section className="dash-inner-page"><span className="dash-eyebrow">{t.profile}</span><h1>{t.profileSettings}</h1><p className="dash-page-intro">{t.profileSettingsSub}</p><div className="dash-connection"><span className="connection-dot"/>{t.noticeText}</div><form className="dash-settings-form" onSubmit={saveProfile}>{[['university', t.university], ['faculty', t.faculty], ['major', t.major], ['year', t.year]].map(([key, label]) => <label key={key}>{label}<input value={profile[key]} onChange={(e) => setProfile({ ...profile, [key]: e.target.value })} placeholder="—" /></label>)}<button type="submit" disabled={saving}>{saving ? t.saving : t.save} <Icon name="arrow"/></button>{saveError && <p role="alert" className="dash-save-error">{saveError}</p>}</form></section> : <section className="dash-inner-page"><span className="dash-eyebrow">{sectionLabel}</span><h1>{sectionLabel}</h1><p className="dash-page-intro">{t.cardDesc[cards.indexOf(section)] || t.subtitle}</p><div className="dash-empty-state"><span className="dash-empty-icon"><Icon name={section === 'upload' ? 'upload' : section}/></span><h2>{t.emptyTitle}</h2><p>{section === 'upload' ? t.uploadUnavailable : t.emptyDesc.replace('{section}', sectionLabel.toLowerCase())}</p></div></section>}
          <footer className="dash-footer"><span>StudyHub</span><span>{language === 'az' ? 'Universitet həyatı üçün yaradılıb.' : 'Made for university life.'}</span></footer>
        </div>
      </main>
    </div>
  );
}

export default StudentDashboard;
