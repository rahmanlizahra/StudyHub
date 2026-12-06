import { useCallback, useEffect, useMemo, useState } from 'react';
import { getStudentProfile } from './services/dashboard.js';
import { signOut } from './services/auth.js';
import {
  createAdminQuiz, getAdminMaterial, getAdminMaterials, getAdminOverview, getAdminQuiz,
  getAdminQuizzes, getAdminSubjects, getAdminUniversities, getAdminUser, getAdminUsers,
  updateAdminMaterialStatus, updateAdminUserRole, updateAdminQuiz,
} from './services/admin.js';
import PdfMaterialViewer from './components/PdfMaterialViewer.jsx';
import './styles/AdminDashboard.css';
import './styles/AdminPanel.css';
import './styles/SidebarLogout.css';

const words = {
  en: {
    brand: 'StudyHub home', admin: 'ADMIN AREA', title: 'Admin dashboard', back: 'Student dashboard', logout: 'Log out',
    nav: ['Overview', 'Users', 'Materials', 'Quizzes', 'Reports'], overview: 'Platform overview',
    subtitle: 'Live statistics from the StudyHub database.', users: 'Registered users', students: 'Students', admins: 'Administrators',
    materials: 'Study materials', quizzes: 'Quizzes', attempts: 'Quiz attempts', pending: 'Pending review', activity: 'Recent quiz activity',
    userManagement: 'User management', materialManagement: 'Study material moderation', quizManagement: 'Quiz management', reports: 'Reports and statistics',
    searchUsers: 'Search name or email', searchMaterials: 'Search title, author or subject', allRoles: 'All roles', allUniversities: 'All universities', allStatuses: 'All statuses', role: 'Role', university: 'University', status: 'Status',
    name: 'Full name', email: 'Email', faculty: 'Faculty', major: 'Major', year: 'Study year', actions: 'Actions', view: 'View details', changeRole: 'Change role', makeAdmin: 'Make Admin', makeStudent: 'Make Student',
    titleLabel: 'Title', subject: 'Subject', author: 'Uploaded by', questions: 'Questions', createdBy: 'Created by', pendingLabel: 'Pending', approved: 'Approved', rejected: 'Rejected', approve: 'Approve', reject: 'Reject',
    noResults: 'No matching records.', noActivity: 'No quiz attempts have been submitted yet.', loading: 'Loading…', error: 'Could not load this section. Please try again.', retry: 'Try again',
    save: 'Save changes', cancel: 'Cancel', create: 'Create quiz', edit: 'Edit quiz', addQuestion: 'Add question', question: 'Question', optionA: 'Option A', optionB: 'Option B', optionC: 'Option C', optionD: 'Option D', correct: 'Correct answer', saveSuccess: 'Changes saved.', saveError: 'Changes could not be saved.',
    accessChecking: 'Verifying admin access…', accessDenied: 'Admin access is required.', quizSubject: 'Choose a subject', confirmRole: 'Change this user’s role?', confirmStatus: 'Update this material’s moderation status?', recent: 'Recent', score: 'Score', percentage: 'Percentage', date: 'Date', details: 'Details', file: 'File', description: 'Description', allMaterials: 'All statuses', quizCreated: 'Quiz created.', quizUpdated: 'Quiz updated.', userUpdated: 'User role updated.', materialUpdated: 'Material status updated.',
    noDeletion: 'Deletion is disabled to protect existing StudyHub data.',
  },
  az: {
    brand: 'StudyHub ana səhifəsi', admin: 'ADMİN SAHƏSİ', title: 'Admin paneli', back: 'Tələbə paneli', logout: 'Çıxış',
    nav: ['İcmal', 'İstifadəçilər', 'Materiallar', 'Testlər', 'Hesabatlar'], overview: 'Platformaya ümumi baxış',
    subtitle: 'StudyHub verilənlər bazasından canlı statistika.', users: 'Qeydiyyatdan keçmiş istifadəçilər', students: 'Tələbələr', admins: 'Administratorlar',
    materials: 'Dərs materialları', quizzes: 'Testlər', attempts: 'Test cəhdləri', pending: 'Yoxlama gözləyir', activity: 'Son test fəaliyyəti',
    userManagement: 'İstifadəçilərin idarə edilməsi', materialManagement: 'Dərs materiallarının moderasiyası', quizManagement: 'Testlərin idarə edilməsi', reports: 'Hesabatlar və statistika',
    searchUsers: 'Ad və ya e-poçt üzrə axtar', searchMaterials: 'Başlıq, müəllif və ya fənn üzrə axtar', allRoles: 'Bütün rollar', allUniversities: 'Bütün universitetlər', allStatuses: 'Bütün statuslar', role: 'Rol', university: 'Universitet', status: 'Status',
    name: 'Ad və soyad', email: 'E-poçt', faculty: 'Fakültə', major: 'İxtisas', year: 'Təhsil ili', actions: 'Əməliyyatlar', view: 'Ətraflı bax', changeRole: 'Rolu dəyiş', makeAdmin: 'Admin et', makeStudent: 'Tələbə et',
    titleLabel: 'Başlıq', subject: 'Fənn', author: 'Yükləyən', questions: 'Suallar', createdBy: 'Yaradıb', pendingLabel: 'Gözləyir', approved: 'Təsdiqlənib', rejected: 'Rədd edilib', approve: 'Təsdiqlə', reject: 'Rədd et',
    noResults: 'Uyğun qeyd tapılmadı.', noActivity: 'Hələ test cəhdi göndərilməyib.', loading: 'Yüklənir…', error: 'Bu bölməni yükləmək mümkün olmadı. Yenidən cəhd et.', retry: 'Yenidən cəhd et',
    save: 'Dəyişiklikləri yadda saxla', cancel: 'Ləğv et', create: 'Test yarat', edit: 'Testi redaktə et', addQuestion: 'Sual əlavə et', question: 'Sual', optionA: 'A variantı', optionB: 'B variantı', optionC: 'C variantı', optionD: 'D variantı', correct: 'Düzgün cavab', saveSuccess: 'Dəyişikliklər yadda saxlanıldı.', saveError: 'Dəyişiklikləri yadda saxlamaq mümkün olmadı.',
    accessChecking: 'Admin girişi yoxlanılır…', accessDenied: 'Admin girişi tələb olunur.', quizSubject: 'Fənn seç', confirmRole: 'Bu istifadəçinin rolunu dəyişmək istəyirsən?', confirmStatus: 'Materialın moderasiya statusunu dəyişmək istəyirsən?', recent: 'Son', score: 'Nəticə', percentage: 'Faiz', date: 'Tarix', details: 'Ətraflı', file: 'Fayl', description: 'Təsvir', allMaterials: 'Bütün statuslar', quizCreated: 'Test yaradıldı.', quizUpdated: 'Test yeniləndi.', userUpdated: 'İstifadəçi rolu yeniləndi.', materialUpdated: 'Materialın statusu yeniləndi.',
    noDeletion: 'Mövcud StudyHub məlumatlarını qorumaq üçün silmə söndürülüb.',
  },
};

const pageSections = ['overview', 'users', 'materials', 'quizzes', 'reports'];
const statusLabel = (status, t) => status === 'Approved' ? t.approved : status === 'Rejected' ? t.rejected : t.pendingLabel;
const formatDate = (value, language) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat(language === 'az' ? 'az-AZ' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
};

function SideIcon({ type }) {
  const paths = {
    overview: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    users: <><circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5"/></>,
    materials: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20"/></>,
    quizzes: <><path d="M9 11 11 13 15.5 8.5"/><circle cx="12" cy="12" r="9"/></>,
    reports: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[type]}</svg>;
}

function StatCard({ label, value, detail, icon }) {
  return <article className="admin-stat"><span className="admin-stat-icon"><SideIcon type={icon}/></span><span className="admin-stat-label">{label}</span><strong>{value ?? '—'}</strong><small>{detail}</small></article>;
}

function ChartCard({ title, values }) {
  const max = Math.max(...values.map((entry) => Number(entry.value) || 0), 1);
  return <section className="admin-chart-card"><h2>{title}</h2><div className="admin-bars">{values.map((entry) => <div className="admin-bar-row" key={entry.label}><span>{entry.label}</span><div className="admin-bar-track"><i style={{ width: `${Math.max(Number(entry.value) ? Number(entry.value) / max * 100 : 0, Number(entry.value) ? 5 : 0)}%` }}/></div><strong>{entry.value}</strong></div>)}</div></section>;
}

function emptyQuestion() {
  return { questionText: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'A' };
}

export default function AdminDashboard() {
  const [language, setLanguage] = useState(() => { try { return localStorage.getItem('studyhub-language') === 'az' ? 'az' : 'en'; } catch { return 'en'; } });
  const [section, setSection] = useState(() => pageSections.includes(window.location.pathname.split('/')[2]) ? window.location.pathname.split('/')[2] : 'overview');
  const [access, setAccess] = useState('checking');
  const [adminProfile, setAdminProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState(false);
  const [success, setSuccess] = useState('');
  const [overview, setOverview] = useState(null);
  const [referenceError, setReferenceError] = useState(false);
  const [users, setUsers] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRole, setUserRole] = useState('');
  const [userUniversity, setUserUniversity] = useState('');
  const [materialSearch, setMaterialSearch] = useState('');
  const [materialStatus, setMaterialStatus] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [quizEditor, setQuizEditor] = useState(null);
  const [saving, setSaving] = useState(false);
  const t = words[language];

  const loadOverview = useCallback(async () => setOverview(await getAdminOverview()), []);
  const loadUsers = useCallback(async () => setUsers(await getAdminUsers({ search: userSearch, role: userRole, universityId: userUniversity })), [userSearch, userRole, userUniversity]);
  const loadMaterials = useCallback(async () => setMaterials(await getAdminMaterials({ search: materialSearch, status: materialStatus })), [materialSearch, materialStatus]);
  const loadQuizzes = useCallback(async () => setQuizzes(await getAdminQuizzes()), []);
  const loadReferences = useCallback(async () => {
    setReferenceError(false);
    try {
      const [universityRows, subjectRows] = await Promise.all([getAdminUniversities(), getAdminSubjects()]);
      setUniversities(universityRows); setSubjects(subjectRows);
    } catch { setReferenceError(true); }
  }, []);

  useEffect(() => {
    let alive = true;
    getStudentProfile().then((profile) => {
      if (!alive) return;
      if (profile?.role !== 'Admin') { setAccess('denied'); window.location.replace('/dashboard'); return; }
      setAdminProfile(profile);
      setAccess('ready');
      loadReferences();
    }).catch(() => { if (alive) { setAccess('denied'); window.location.replace('/login'); } });
    return () => { alive = false; };
  }, [loadReferences]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${t.title} | StudyHub`;
    try { localStorage.setItem('studyhub-language', language); } catch { /* Browser storage may be unavailable. */ }
  }, [language, t.title]);

  useEffect(() => {
    const pop = () => setSection(pageSections.includes(window.location.pathname.split('/')[2]) ? window.location.pathname.split('/')[2] : 'overview');
    window.addEventListener('popstate', pop); return () => window.removeEventListener('popstate', pop);
  }, []);

  const loadSection = useCallback(async () => {
    if (access !== 'ready') return;
    setLoading(true); setPageError(false);
    try {
      if (section === 'overview' || section === 'reports') await loadOverview();
      if (section === 'users') await loadUsers();
      if (section === 'materials') await loadMaterials();
      if (section === 'quizzes') await loadQuizzes();
    } catch { setPageError(true); }
    finally { setLoading(false); }
  }, [access, section, loadOverview, loadUsers, loadMaterials, loadQuizzes]);
  useEffect(() => { loadSection(); }, [loadSection]);

  function navigate(next) {
    const path = next === 'overview' ? '/admin' : `/admin/${next}`;
    window.history.pushState({}, '', path); setSection(next); setSuccess(''); setPageError(false);
  }

  function logout() {
    signOut();
    window.location.replace('/login');
  }

  async function changeUserRole(user) {
    const nextRole = user.role === 'Admin' ? 'Student' : 'Admin';
    if (!window.confirm(t.confirmRole)) return;
    setSuccess('');
    try {
      await updateAdminUserRole(user.userId, nextRole);
      await loadUsers();
      if (selectedUser?.userId === user.userId) setSelectedUser(await getAdminUser(user.userId));
      setSuccess(t.userUpdated);
    } catch (error) { setPageError(true); setSuccess(error?.message || t.saveError); }
  }

  async function moderateMaterial(material, status) {
    if (!window.confirm(t.confirmStatus)) return;
    setSuccess('');
    try {
      await updateAdminMaterialStatus(material.materialId, status);
      await loadMaterials();
      if (selectedMaterial?.materialId === material.materialId) setSelectedMaterial(await getAdminMaterial(material.materialId));
      setSuccess(t.materialUpdated);
    } catch (error) { setPageError(true); setSuccess(error?.message || t.saveError); }
  }

  async function showUser(userId) {
    setSelectedUser({ loading: true });
    try { setSelectedUser(await getAdminUser(userId)); } catch { setSelectedUser({ error: true }); }
  }

  async function showMaterial(materialId) {
    setSelectedMaterial({ loading: true });
    try { setSelectedMaterial(await getAdminMaterial(materialId)); } catch { setSelectedMaterial({ error: true }); }
  }

  async function openQuiz(quizId) {
    try { setQuizEditor({ loading: true, id: quizId }); setQuizEditor({ ...(await getAdminQuiz(quizId)), id: quizId }); }
    catch { setQuizEditor({ error: true, id: quizId }); }
  }

  function editQuestion(index, key, value) {
    setQuizEditor((current) => ({ ...current, questions: current.questions.map((question, questionIndex) => questionIndex === index ? { ...question, [key]: value } : question) }));
  }

  async function saveQuiz(event) {
    event.preventDefault(); setSaving(true); setSuccess('');
    const payload = { title: quizEditor.title, subjectId: Number(quizEditor.subjectId), questions: quizEditor.questions };
    try {
      if (quizEditor.id) await updateAdminQuiz(quizEditor.id, payload);
      else await createAdminQuiz(payload);
      setQuizEditor(null); await loadQuizzes(); setSuccess(quizEditor.id ? t.quizUpdated : t.quizCreated);
    } catch (error) { setQuizEditor((current) => ({ ...current, error: error?.message || t.saveError })); }
    finally { setSaving(false); }
  }

  const navItems = pageSections.map((id, index) => ({ id, label: t.nav[index], icon: id }));
  const pendingCount = useMemo(() => Number(overview?.pendingMaterials) || 0, [overview]);
  const reports = overview ? [
    { title: language === 'az' ? 'İstifadəçilər' : 'Users', values: [{ label: t.students, value: overview.totalStudents }, { label: t.admins, value: overview.totalAdmins }] },
    { title: language === 'az' ? 'Material statusları' : 'Material statuses', values: [{ label: t.pendingLabel, value: overview.pendingMaterials }, { label: t.approved, value: Math.max(0, Number(overview.totalMaterials) - Number(overview.pendingMaterials)) }] },
    { title: t.quizzes, values: [{ label: t.quizzes, value: overview.totalQuizzes }, { label: t.attempts, value: overview.totalQuizAttempts }] },
  ] : [];

  if (access !== 'ready') return <div className="admin-access-state" role="status">{access === 'checking' ? t.accessChecking : t.accessDenied}</div>;

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <a href="/" className="admin-brand"><span className="admin-mark"><i/><i/><i/><i/></span><span>study<span>hub</span></span></a>
      <div className="admin-side-eyebrow">{t.admin}</div>
      <nav className="admin-nav" aria-label={language === 'az' ? 'Admin naviqasiyası' : 'Admin navigation'}>
        {navItems.map((item) => <button key={item.id} type="button" onClick={() => navigate(item.id)} className={section === item.id ? 'active' : ''}><SideIcon type={item.icon}/><span>{item.label}</span>{item.id === 'materials' && pendingCount > 0 && <b>{pendingCount}</b>}</button>)}
      </nav>
      <div className="admin-sidebar-account"><span className="admin-account-avatar">{adminProfile?.fullName?.[0] || 'A'}</span><span className="admin-account-copy"><strong>{adminProfile?.fullName || 'Admin'}</strong><small>Admin</small></span><button type="button" className="admin-logout-button" onClick={logout}>{t.logout}</button></div>
      <a className="admin-back-link" href="/dashboard">← <span>{t.back}</span></a>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><span>{t.title} <b>/</b> {t.nav[pageSections.indexOf(section)]}</span><button type="button" onClick={() => setLanguage((current) => current === 'en' ? 'az' : 'en')} aria-label={language === 'en' ? 'Dili dəyiş' : 'Switch language'}>{language === 'en' ? 'AZ' : 'EN'}⌄</button></header>
      <div className="admin-content">
        {success && <div className={pageError ? 'admin-storage-error' : 'admin-success'} role={pageError ? 'alert' : 'status'}>{success}</div>}
        {pageError && <div className="admin-storage-error" role="alert">{t.error} <button type="button" onClick={loadSection}>{t.retry}</button></div>}
        {referenceError && <div className="admin-storage-error" role="alert">{t.error} <button type="button" onClick={loadReferences}>{t.retry}</button></div>}
        {loading && <p role="status" className="admin-loading">{t.loading}</p>}

        {section === 'overview' && !loading && !pageError && overview && <>
          <header className="admin-page-heading"><div><span className="admin-eyebrow">STUDYHUB</span><h1>{t.overview}</h1><p>{t.subtitle}</p></div></header>
          <div className="admin-stat-grid"><StatCard label={t.users} value={overview.totalUsers} detail={t.users} icon="users"/><StatCard label={t.students} value={overview.totalStudents} detail={t.users} icon="users"/><StatCard label={t.admins} value={overview.totalAdmins} detail={t.users} icon="users"/><StatCard label={t.materials} value={overview.totalMaterials} detail={`${overview.pendingMaterials} ${t.pending.toLowerCase()}`} icon="materials"/><StatCard label={t.quizzes} value={overview.totalQuizzes} detail={t.quizzes} icon="quizzes"/><StatCard label={t.attempts} value={overview.totalQuizAttempts} detail={t.activity} icon="reports"/></div>
          <div className="admin-overview-grid"><section className="admin-panel"><div className="admin-panel-title"><h2>{t.activity}</h2><span>{t.recent}</span></div><div className="admin-activity-list">{overview.recentActivity?.length ? overview.recentActivity.map((item) => <article key={item.activityId}><i className="activity-dot activity-quiz"/><div><p>{item.userName} · {item.quizTitle} ({item.subjectName})</p><small>{t.score}: {item.score}/{item.totalQuestions} · {formatDate(item.occurredAt, language)}</small></div></article>) : <p className="admin-no-results">{t.noActivity}</p>}</div></section><ChartCard title={t.materials} values={[{ label: t.pendingLabel, value: overview.pendingMaterials }, { label: t.approved, value: Number(overview.totalMaterials) - Number(overview.pendingMaterials) }]}/></div>
        </>}

        {section === 'users' && <>
          <header className="admin-page-heading"><div><span className="admin-eyebrow">{t.admin}</span><h1>{t.userManagement}</h1></div></header>
          <div className="admin-toolbar"><input value={userSearch} onChange={(event) => setUserSearch(event.target.value)} placeholder={t.searchUsers} aria-label={t.searchUsers}/><select value={userRole} onChange={(event) => setUserRole(event.target.value)} aria-label={t.role}><option value="">{t.allRoles}</option><option>Student</option><option>Admin</option></select><select value={userUniversity} onChange={(event) => setUserUniversity(event.target.value)} aria-label={t.university}><option value="">{t.allUniversities}</option>{universities.map((university) => <option key={university.universityId} value={university.universityId}>{university.name}</option>)}</select></div>
          {!loading && !pageError && <section className="admin-table-panel"><div className="admin-table-caption">{users.length} {t.users.toLowerCase()}</div><div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>{t.name}</th><th>{t.email}</th><th>{t.university}</th><th>{t.role}</th><th>{t.actions}</th></tr></thead><tbody>{users.map((user) => <tr key={user.userId}><td data-label={t.name}><strong>{user.fullName}</strong></td><td data-label={t.email}>{user.email}</td><td data-label={t.university}>{user.universityName}</td><td data-label={t.role}><span className={`admin-status ${user.role === 'Admin' ? 'status-approved' : 'status-pending'}`}>{user.role}</span></td><td data-label={t.actions}><div className="admin-action-group"><button type="button" className="admin-row-action" onClick={() => showUser(user.userId)}>{t.view}</button><button type="button" className="admin-row-action subtle" onClick={() => changeUserRole(user)}>{user.role === 'Admin' ? t.makeStudent : t.makeAdmin}</button></div></td></tr>)}</tbody></table>{!users.length && <p className="admin-no-results">{t.noResults}</p>}</div></section>}
        </>}

        {section === 'materials' && <>
          <header className="admin-page-heading"><div><span className="admin-eyebrow">{t.admin}</span><h1>{t.materialManagement}</h1></div></header>
          <div className="admin-toolbar"><input value={materialSearch} onChange={(event) => setMaterialSearch(event.target.value)} placeholder={t.searchMaterials} aria-label={t.searchMaterials}/><select value={materialStatus} onChange={(event) => setMaterialStatus(event.target.value)} aria-label={t.status}><option value="">{t.allStatuses}</option><option value="Pending">{t.pendingLabel}</option><option value="Approved">{t.approved}</option><option value="Rejected">{t.rejected}</option></select></div>
          {!loading && !pageError && <section className="admin-table-panel"><div className="admin-table-caption">{materials.length} {t.materials.toLowerCase()}</div><div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>{t.titleLabel}</th><th>{t.author}</th><th>{t.university}</th><th>{t.subject}</th><th>{t.status}</th><th>{t.actions}</th></tr></thead><tbody>{materials.map((item) => <tr key={item.materialId}><td data-label={t.titleLabel}><strong>{item.title}</strong></td><td data-label={t.author}>{item.authorName}</td><td data-label={t.university}>{item.universityName}</td><td data-label={t.subject}>{item.subjectName}</td><td data-label={t.status}><span className={`admin-status status-${item.status.toLowerCase()}`}>{statusLabel(item.status, t)}</span></td><td data-label={t.actions}><div className="admin-action-group"><button type="button" className="admin-row-action" onClick={() => showMaterial(item.materialId)}>{t.view}</button>{item.status !== 'Approved' && <button type="button" className="admin-row-action positive" onClick={() => moderateMaterial(item, 'Approved')}>{t.approve}</button>}{item.status !== 'Rejected' && <button type="button" className="admin-row-action negative" onClick={() => moderateMaterial(item, 'Rejected')}>{t.reject}</button>}</div></td></tr>)}</tbody></table>{!materials.length && <p className="admin-no-results">{t.noResults}</p>}</div></section>}
        </>}

        {section === 'quizzes' && <>
          <header className="admin-page-heading admin-heading-with-action"><div><span className="admin-eyebrow">{t.admin}</span><h1>{t.quizManagement}</h1></div><button type="button" className="admin-primary-button" onClick={() => setQuizEditor({ title: '', subjectId: '', questions: [emptyQuestion()] })}>{t.create}</button></header>
          {!loading && !pageError && <section className="admin-table-panel"><div className="admin-table-caption">{quizzes.length} {t.quizzes.toLowerCase()} <span className="admin-no-delete-note">{t.noDeletion}</span></div><div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>{t.titleLabel}</th><th>{t.subject}</th><th>{t.questions}</th><th>{t.createdBy}</th><th>{t.actions}</th></tr></thead><tbody>{quizzes.map((quiz) => <tr key={quiz.quizId}><td data-label={t.titleLabel}><strong>{quiz.title}</strong></td><td data-label={t.subject}>{quiz.subjectName}</td><td data-label={t.questions}>{quiz.questionCount}</td><td data-label={t.createdBy}>{quiz.createdBy}</td><td data-label={t.actions}><button type="button" className="admin-row-action" onClick={() => openQuiz(quiz.quizId)}>{t.edit}</button></td></tr>)}</tbody></table>{!quizzes.length && <p className="admin-no-results">{t.noResults}</p>}</div></section>}
        </>}

        {section === 'reports' && <>
          <header className="admin-page-heading"><div><span className="admin-eyebrow">STUDYHUB</span><h1>{t.reports}</h1><p>{t.subtitle}</p></div></header>
          {overview && <div className="admin-report-grid">{reports.map((report) => <ChartCard key={report.title} title={report.title} values={report.values}/>)}</div>}
          {!overview && !loading && <button type="button" className="admin-primary-button" onClick={loadOverview}>{t.retry}</button>}
        </>}

        <footer className="admin-footer">StudyHub <span>·</span> {t.admin}</footer>
      </div>
    </main>

    {selectedUser && <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedUser(null); }}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="user-detail-title"><button type="button" className="admin-modal-close" onClick={() => setSelectedUser(null)}>×</button>{selectedUser.loading ? <p>{t.loading}</p> : selectedUser.error ? <p role="alert">{t.error}</p> : <><span className="admin-eyebrow">{t.details}</span><h2 id="user-detail-title">{selectedUser.fullName}</h2><dl className="admin-detail-list">{[[t.email, selectedUser.email],[t.role, selectedUser.role],[t.university, selectedUser.universityName],[t.faculty, selectedUser.facultyName],[t.major, selectedUser.major],[t.year, selectedUser.studyYear]].map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></>}</section></div>}
    {selectedMaterial && <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedMaterial(null); }}><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="material-detail-title"><button type="button" className="admin-modal-close" onClick={() => setSelectedMaterial(null)}>×</button>{selectedMaterial.loading ? <p>{t.loading}</p> : selectedMaterial.error ? <p role="alert">{t.error}</p> : <><span className="admin-eyebrow">{t.details}</span><h2 id="material-detail-title">{selectedMaterial.title}</h2><dl className="admin-detail-list">{[[t.author, selectedMaterial.authorName],[t.university, selectedMaterial.universityName],[t.faculty, selectedMaterial.facultyName],[t.subject, selectedMaterial.subjectName],[t.status, statusLabel(selectedMaterial.status,t)],[t.file, selectedMaterial.fileName || '—'],[t.description, selectedMaterial.description || '—']].map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{selectedMaterial.fileName && <PdfMaterialViewer materialId={selectedMaterial.materialId} title={selectedMaterial.title} language={language} compact/>}</>}</section></div>}
    {quizEditor && <div className="admin-modal-backdrop admin-quiz-modal-backdrop" role="presentation"><form className="admin-modal admin-quiz-modal" onSubmit={saveQuiz}><button type="button" className="admin-modal-close" onClick={() => setQuizEditor(null)}>×</button>{quizEditor.loading ? <p>{t.loading}</p> : quizEditor.error && !quizEditor.questions ? <p role="alert">{t.error}</p> : <><span className="admin-eyebrow">{t.admin}</span><h2>{quizEditor.id ? t.edit : t.create}</h2>{quizEditor.error && <p className="admin-storage-error" role="alert">{quizEditor.error}</p>}<label>{t.titleLabel}<input required maxLength="250" value={quizEditor.title} onChange={(event) => setQuizEditor({ ...quizEditor, title: event.target.value })}/></label><label>{t.subject}<select required value={quizEditor.subjectId} onChange={(event) => setQuizEditor({ ...quizEditor, subjectId: event.target.value })}><option value="">{t.quizSubject}</option>{subjects.map((subject) => <option key={subject.subjectId} value={subject.subjectId}>{subject.name} · {subject.universityName}</option>)}</select></label>{quizEditor.questions.map((question,index) => <fieldset className="admin-question-fields" key={question.questionId || `new-${index}`}><legend>{t.question} {index+1}</legend><label>{t.question}<textarea required maxLength="10000" value={question.questionText} onChange={(event) => editQuestion(index,'questionText',event.target.value)}/></label><div className="admin-question-option-grid">{['optionA','optionB','optionC','optionD'].map((key,optionIndex) => <label key={key}>{t[['optionA','optionB','optionC','optionD'][optionIndex]]}<input required maxLength="500" value={question[key]} onChange={(event) => editQuestion(index,key,event.target.value)}/></label>)}</div><label>{t.correct}<select value={question.correctAnswer} onChange={(event) => editQuestion(index,'correctAnswer',event.target.value)}>{['A','B','C','D'].map((letter) => <option key={letter}>{letter}</option>)}</select></label></fieldset>)}<button type="button" className="admin-row-action" onClick={() => setQuizEditor({ ...quizEditor, questions: [...quizEditor.questions, emptyQuestion()] })}>{t.addQuestion}</button><p className="admin-no-delete-note">{t.noDeletion}</p><div className="admin-modal-actions"><button className="admin-primary-button" type="submit" disabled={saving}>{saving ? t.loading : t.save}</button><button className="admin-row-action" type="button" onClick={() => setQuizEditor(null)}>{t.cancel}</button></div></>}</form></div>}
  </div>;
}
