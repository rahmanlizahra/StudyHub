import { useEffect, useMemo, useState } from 'react';
import { ADMIN_DEMO_ACTIVITY } from './data/adminDemoData.js';
import { UNIVERSITIES, universityOptionLabel } from './data/universities.js';
import { getAdminDemoState, setDemoMaterialStatus, setDemoUserStatus, subscribeAdminDemoState } from './services/adminDemo.js';
import './styles/AdminDashboard.css';

const labels = {
  en: {
    name: 'Admin preview', demo: 'DEMO ADMIN AREA', notice: 'Preview only. This area has no authentication or database connection. Changes are temporary and saved in this browser.',
    nav: ['Overview', 'Users', 'Materials', 'Reports'], back: 'Back to Student Dashboard', dashboard: 'Admin dashboard',
    overview: 'Platform overview', subtitle: 'A snapshot of the StudyHub demo community.', totalUsers: 'Total users', totalMaterials: 'Study materials', totalQuizzes: 'Quizzes', pending: 'Pending submissions', activity: 'Recent platform activity',
    usersTitle: 'User management', usersDesc: 'Search demo accounts and change their temporary status.', materialsTitle: 'Material moderation', materialsDesc: 'Review sample submissions in the demo moderation queue.', reportsTitle: 'Reports and statistics', reportsDesc: 'Illustrative statistics calculated from the demo data.',
    searchUsers: 'Search by name, email, major...', searchMaterials: 'Search title, author, subject...', university: 'University', allUniversities: 'All universities', status: 'Status', allStatuses: 'All statuses', active: 'Active', suspended: 'Suspended', registered: 'Registration date', name: 'Full name', email: 'Email', major: 'Major', actions: 'Actions', suspend: 'Suspend', activate: 'Activate',
    title: 'Title', author: 'Author', subject: 'Subject', uploaded: 'Upload date', category: 'Category', pendingStatus: 'Pending', approved: 'Approved', rejected: 'Rejected', allMaterialStatuses: 'All statuses', approve: 'Approve', reject: 'Reject', reset: 'Set pending',
    byUniversity: 'Materials by university', popularSubjects: 'Most popular subjects', registrations: 'User registrations', approvalStats: 'Material approval statistics', users: 'users', materials: 'materials', noResults: 'No matching records.', savedError: 'The demo change could not be saved in browser storage.',
    activityTypes: { material: 'Material review', user: 'New user', quiz: 'Quiz update' }, chartUsers: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'], footer: 'StudyHub Admin Demo',
  },
  az: {
    name: 'Admin önbaxışı', demo: 'NÜMUNƏ ADMİN SAHƏSİ', notice: 'Yalnız önbaxış üçündür. Bu sahədə autentifikasiya və verilənlər bazası bağlantısı yoxdur. Dəyişikliklər müvəqqətidir və bu brauzerdə saxlanılır.',
    nav: ['İcmal', 'İstifadəçilər', 'Materiallar', 'Hesabatlar'], back: 'Tələbə panelinə qayıt', dashboard: 'Admin paneli',
    overview: 'Platformaya ümumi baxış', subtitle: 'StudyHub nümunə icmasının vəziyyəti.', totalUsers: 'İstifadəçilərin sayı', totalMaterials: 'Dərs materialları', totalQuizzes: 'Testlər', pending: 'Gözləyən göndərişlər', activity: 'Son platforma fəaliyyəti',
    usersTitle: 'İstifadəçilərin idarə edilməsi', usersDesc: 'Nümunə hesabları axtar və müvəqqəti statuslarını dəyiş.', materialsTitle: 'Materialların moderasiyası', materialsDesc: 'Nümunə göndərişləri moderasiya növbəsində yoxla.', reportsTitle: 'Hesabatlar və statistika', reportsDesc: 'Nümunə məlumatlarına əsaslanan göstəricilər.',
    searchUsers: 'Ad, e-poçt və ixtisas üzrə axtar...', searchMaterials: 'Başlıq, müəllif və fənn üzrə axtar...', university: 'Universitet', allUniversities: 'Bütün universitetlər', status: 'Status', allStatuses: 'Bütün statuslar', active: 'Aktiv', suspended: 'Dayandırılıb', registered: 'Qeydiyyat tarixi', name: 'Ad və soyad', email: 'E-poçt', major: 'İxtisas', actions: 'Əməliyyatlar', suspend: 'Dayandır', activate: 'Aktiv et',
    title: 'Başlıq', author: 'Müəllif', subject: 'Fənn', uploaded: 'Yüklənmə tarixi', category: 'Kateqoriya', pendingStatus: 'Gözləyir', approved: 'Təsdiqlənib', rejected: 'Rədd edilib', allMaterialStatuses: 'Bütün statuslar', approve: 'Təsdiqlə', reject: 'Rədd et', reset: 'Gözləməyə qaytar',
    byUniversity: 'Universitetlər üzrə materiallar', popularSubjects: 'Populyar fənlər', registrations: 'İstifadəçi qeydiyyatları', approvalStats: 'Materialların təsdiq statistikası', users: 'istifadəçi', materials: 'material', noResults: 'Uyğun qeyd tapılmadı.', savedError: 'Nümunə dəyişikliyi brauzer yaddaşında saxlamaq mümkün olmadı.',
    activityTypes: { material: 'Material yoxlanışı', user: 'Yeni istifadəçi', quiz: 'Test yeniləməsi' }, chartUsers: ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'İyn'], footer: 'StudyHub Admin Nümunəsi',
  },
};

const universities = UNIVERSITIES.map(({ value }) => value);
const statusText = (status, t) => status === 'active' ? t.active : status === 'suspended' ? t.suspended : status === 'approved' ? t.approved : status === 'rejected' ? t.rejected : t.pendingStatus;
const fmtDate = (value, lang) => new Intl.DateTimeFormat(lang === 'az' ? 'az-AZ' : 'en-US', { dateStyle: 'medium' }).format(new Date(value));

function SideIcon({ type }) {
  const paths = {
    overview: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    users: <><circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5"/></>,
    materials: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20"/></>,
    reports: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[type]}</svg>;
}

function StatCard({ label, value, detail, icon }) {
  return <article className="admin-stat"><span className="admin-stat-icon"><SideIcon type={icon}/></span><span className="admin-stat-label">{label}</span><strong>{value}</strong><small>{detail}</small></article>;
}

function ChartCard({ title, values, formatValue }) {
  const max = Math.max(...values.map((entry) => entry.value), 1);
  return <section className="admin-chart-card"><h2>{title}</h2><div className="admin-bars">{values.map((entry) => <div className="admin-bar-row" key={entry.label}><span>{entry.label}</span><div className="admin-bar-track"><i style={{ width: `${Math.max(entry.value ? entry.value / max * 100 : 0, entry.value ? 5 : 0)}%` }}/></div><strong>{formatValue ? formatValue(entry.value) : entry.value}</strong></div>)}</div></section>;
}

export default function AdminDashboard() {
  const [language, setLanguage] = useState(() => { try { return localStorage.getItem('studyhub-language') === 'az' ? 'az' : 'en'; } catch { return 'en'; } });
  const [section, setSection] = useState(() => ['users', 'materials', 'reports'].includes(window.location.pathname.split('/')[2]) ? window.location.pathname.split('/')[2] : 'overview');
  const [data, setData] = useState(() => getAdminDemoState());
  const [userQuery, setUserQuery] = useState('');
  const [userUniversity, setUserUniversity] = useState('');
  const [userStatus, setUserStatusFilter] = useState('');
  const [materialQuery, setMaterialQuery] = useState('');
  const [materialStatus, setMaterialStatusFilter] = useState('');
  const [storageError, setStorageError] = useState(false);
  const t = labels[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = `${t.dashboard} | StudyHub`;
    try { localStorage.setItem('studyhub-language', language); } catch { /* Browser storage may be unavailable. */ }
  }, [language, t.dashboard]);
  useEffect(() => subscribeAdminDemoState(setData), []);
  useEffect(() => {
    const pop = () => { const path = window.location.pathname.split('/')[2]; setSection(['users', 'materials', 'reports'].includes(path) ? path : 'overview'); };
    window.addEventListener('popstate', pop); return () => window.removeEventListener('popstate', pop);
  }, []);

  function navigate(next) {
    const path = next === 'overview' ? '/admin' : `/admin/${next}`;
    window.history.pushState({}, '', path); setSection(next);
  }
  const filteredUsers = useMemo(() => data.users.filter((user) => `${user.name} ${user.email} ${user.major} ${user.university}`.toLocaleLowerCase().includes(userQuery.trim().toLocaleLowerCase())
    && (!userUniversity || user.university === userUniversity) && (!userStatus || user.status === userStatus)), [data.users, userQuery, userUniversity, userStatus]);
  const filteredMaterials = useMemo(() => data.materials.filter((item) => `${item.title} ${item.author} ${item.subject} ${item.university}`.toLocaleLowerCase().includes(materialQuery.trim().toLocaleLowerCase())
    && (!materialStatus || item.status === materialStatus)), [data.materials, materialQuery, materialStatus]);

  const updateUserStatus = (user, status) => setStorageError(!setDemoUserStatus(user.id, status));
  const updateMaterialStatus = (item, status) => setStorageError(!setDemoMaterialStatus(item.id, status));
  const navItems = [
    { id: 'overview', label: t.nav[0], icon: 'overview' }, { id: 'users', label: t.nav[1], icon: 'users' },
    { id: 'materials', label: t.nav[2], icon: 'materials' }, { id: 'reports', label: t.nav[3], icon: 'reports' },
  ];
  const pendingCount = data.materials.filter((item) => item.status === 'pending').length;
  const universityStats = universities.map((name) => ({ label: universityOptionLabel(name, language), value: data.materials.filter((item) => item.university === name).length }));
  const subjectStats = [...new Set(data.materials.map((item) => item.subject))].map((name) => ({ label: name, value: data.materials.filter((item) => item.subject === name).length })).sort((a, b) => b.value - a.value);
  const months = t.chartUsers.map((name, index) => ({ label: name, value: data.users.filter((user) => Number(user.registeredAt.slice(5, 7)) === index + 1).length }));
  const approvalStats = [
    { label: t.pendingStatus, value: pendingCount }, { label: t.approved, value: data.materials.filter((item) => item.status === 'approved').length }, { label: t.rejected, value: data.materials.filter((item) => item.status === 'rejected').length },
  ];

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <a href="/" className="admin-brand"><span className="admin-mark"><i/><i/><i/><i/></span><span>study<span>hub</span></span></a>
      <div className="admin-side-eyebrow">{t.demo}</div>
      <nav className="admin-nav" aria-label={language === 'az' ? 'Admin naviqasiyası' : 'Admin navigation'}>
        {navItems.map((item) => <button key={item.id} type="button" onClick={() => navigate(item.id)} className={section === item.id ? 'active' : ''}><SideIcon type={item.icon}/><span>{item.label}</span>{item.id === 'materials' && pendingCount > 0 && <b>{pendingCount}</b>}</button>)}
      </nav>
      <a className="admin-back-link" href="/dashboard">← <span>{t.back}</span></a>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><span>{t.dashboard} <b>/</b> {section === 'overview' ? t.nav[0] : t.nav[navItems.findIndex((item) => item.id === section)]}</span><button type="button" onClick={() => setLanguage((current) => current === 'en' ? 'az' : 'en')} aria-label={language === 'en' ? 'Dili dəyiş' : 'Switch language'}>{language === 'en' ? 'AZ' : 'EN'}⌄</button></header>
      <div className="admin-content">
        <div className="admin-demo-notice"><strong>{t.demo}</strong><span>{t.notice}</span></div>
        {storageError && <div className="admin-storage-error" role="alert">{t.savedError}</div>}
        {section === 'overview' && <>
          <header className="admin-page-heading"><div><span className="admin-eyebrow">STUDYHUB</span><h1>{t.overview}</h1><p>{t.subtitle}</p></div></header>
          <div className="admin-stat-grid"><StatCard label={t.totalUsers} value={data.users.length} detail={t.users} icon="users"/><StatCard label={t.totalMaterials} value={data.materials.length} detail={t.materials} icon="materials"/><StatCard label={t.totalQuizzes} value={7} detail={language === 'az' ? 'nümunə test' : 'demo quizzes'} icon="reports"/><StatCard label={t.pending} value={pendingCount} detail={language === 'az' ? 'moderasiya növbəsində' : 'in moderation queue'} icon="materials"/></div>
          <div className="admin-overview-grid"><section className="admin-panel"><div className="admin-panel-title"><h2>{t.activity}</h2><span>DEMO</span></div><div className="admin-activity-list">{ADMIN_DEMO_ACTIVITY.map((item) => <article key={item.id}><i className={`activity-dot activity-${item.type}`}/><div><p>{language === 'az' ? item.textAz : item.text}</p><small>{t.activityTypes[item.type]} · {fmtDate(item.date, language)}</small></div></article>)}</div></section><ChartCard title={t.approvalStats} values={approvalStats}/></div>
        </>}
        {section === 'users' && <>
          <header className="admin-page-heading"><div><span className="admin-eyebrow">{t.demo}</span><h1>{t.usersTitle}</h1><p>{t.usersDesc}</p></div></header>
          <div className="admin-toolbar"><input value={userQuery} onChange={(event) => setUserQuery(event.target.value)} placeholder={t.searchUsers} aria-label={t.searchUsers}/><select value={userUniversity} onChange={(event) => setUserUniversity(event.target.value)} aria-label={t.university}><option value="">{t.allUniversities}</option>{universities.map((university) => <option key={university} value={university}>{universityOptionLabel(university, language)}</option>)}</select><select value={userStatus} onChange={(event) => setUserStatusFilter(event.target.value)} aria-label={t.status}><option value="">{t.allStatuses}</option><option value="active">{t.active}</option><option value="suspended">{t.suspended}</option></select></div>
          <section className="admin-table-panel"><div className="admin-table-caption">{filteredUsers.length} {t.users}</div><div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>{t.name}</th><th>{t.email}</th><th>{t.university}</th><th>{t.major}</th><th>{t.registered}</th><th>{t.status}</th><th>{t.actions}</th></tr></thead><tbody>{filteredUsers.map((user) => <tr key={user.id}><td data-label={t.name}><strong>{user.name}</strong></td><td data-label={t.email}>{user.email}</td><td data-label={t.university}>{universityOptionLabel(user.university, language)}</td><td data-label={t.major}>{user.major}</td><td data-label={t.registered}>{fmtDate(user.registeredAt, language)}</td><td data-label={t.status}><span className={`admin-status status-${user.status}`}>{statusText(user.status, t)}</span></td><td data-label={t.actions}><button className="admin-row-action" type="button" onClick={() => updateUserStatus(user, user.status === 'active' ? 'suspended' : 'active')}>{user.status === 'active' ? t.suspend : t.activate}</button></td></tr>)}</tbody></table>{!filteredUsers.length && <p className="admin-no-results">{t.noResults}</p>}</div></section>
        </>}
        {section === 'materials' && <>
          <header className="admin-page-heading"><div><span className="admin-eyebrow">{t.demo}</span><h1>{t.materialsTitle}</h1><p>{t.materialsDesc}</p></div></header>
          <div className="admin-toolbar"><input value={materialQuery} onChange={(event) => setMaterialQuery(event.target.value)} placeholder={t.searchMaterials} aria-label={t.searchMaterials}/><select value={materialStatus} onChange={(event) => setMaterialStatusFilter(event.target.value)} aria-label={t.status}><option value="">{t.allMaterialStatuses}</option><option value="pending">{t.pendingStatus}</option><option value="approved">{t.approved}</option><option value="rejected">{t.rejected}</option></select></div>
          <section className="admin-table-panel"><div className="admin-table-caption">{filteredMaterials.length} {t.materials}</div><div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>{t.title}</th><th>{t.author}</th><th>{t.university}</th><th>{t.subject}</th><th>{t.uploaded}</th><th>{t.status}</th><th>{t.actions}</th></tr></thead><tbody>{filteredMaterials.map((item) => <tr key={item.id}><td data-label={t.title}><strong>{item.title}</strong><small className="admin-cell-subtitle">{item.category}</small></td><td data-label={t.author}>{item.author}</td><td data-label={t.university}>{universityOptionLabel(item.university, language)}</td><td data-label={t.subject}>{item.subject}</td><td data-label={t.uploaded}>{fmtDate(item.uploadedAt, language)}</td><td data-label={t.status}><span className={`admin-status status-${item.status}`}>{statusText(item.status, t)}</span></td><td data-label={t.actions}><div className="admin-action-group">{item.status !== 'approved' && <button type="button" className="admin-row-action positive" onClick={() => updateMaterialStatus(item, 'approved')}>{t.approve}</button>}{item.status !== 'rejected' && <button type="button" className="admin-row-action negative" onClick={() => updateMaterialStatus(item, 'rejected')}>{t.reject}</button>}{item.status !== 'pending' && <button type="button" className="admin-row-action subtle" onClick={() => updateMaterialStatus(item, 'pending')}>{t.reset}</button>}</div></td></tr>)}</tbody></table>{!filteredMaterials.length && <p className="admin-no-results">{t.noResults}</p>}</div></section>
        </>}
        {section === 'reports' && <>
          <header className="admin-page-heading"><div><span className="admin-eyebrow">{t.demo}</span><h1>{t.reportsTitle}</h1><p>{t.reportsDesc}</p></div></header>
          <div className="admin-report-grid"><ChartCard title={t.byUniversity} values={universityStats} formatValue={(value) => `${value} ${t.materials}`}/><ChartCard title={t.popularSubjects} values={subjectStats}/><ChartCard title={t.registrations} values={months}/><ChartCard title={t.approvalStats} values={approvalStats}/></div>
        </>}
        <footer className="admin-footer">{t.footer} <span>·</span> {t.notice.split('.')[0]}</footer>
      </div>
    </main>
  </div>;
}
