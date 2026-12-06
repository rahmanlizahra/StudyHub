import { useEffect, useState } from 'react';
import { signIn, signUp } from './services/auth.js';
import { getPostLoginPath } from './utils/authRedirect.js';
import { getFaculties, getSubjects, getUniversities } from './services/academic.js';
import './styles/Auth.css';

const text = {
  en: {
    back: 'Back to StudyHub', loginTitle: 'Welcome back', loginIntro: 'Sign in to continue your study journey.',
    signupTitle: 'Find your study rhythm', signupIntro: 'Create your student account and make your next step easier.',
    login: 'Log in', signup: 'Create account', name: 'Full name', email: 'Email address', password: 'Password',
    university: 'University', choose: 'Choose your university', other: 'Other university', faculty: 'Faculty',
    chooseFaculty: 'Choose your faculty', subject: 'Subject', chooseSubject: 'Choose your subject',
    loadingOptions: 'Loading options…', lookupError: 'Could not load study options. Please try again.',
    facultyPlaceholder: 'e.g. Information Technology', major: 'Major', majorPlaceholder: 'e.g. Computer Science',
    year: 'Study year', yearChoose: 'Choose your study year', yearOptions: ['1st year', '2nd year', '3rd year', '4th year', '5th year or above'],
    show: 'Show password', hide: 'Hide password', haveAccount: 'Already have an account?', noAccount: 'New to StudyHub?',
    createLogin: 'Log in', createSignup: 'Sign up', required: 'Please complete all required fields.',
    validEmail: 'Enter a valid email address.', passwordLength: 'Password must contain at least 8 characters.',
    backend: 'Authentication is not connected yet. Your details have not been sent or saved.',
    successRegister: 'Account created successfully. You are now signed in.',
    studentNotice: 'Public registration creates student accounts. Admin access is managed separately.',
    roleStudent: 'Student account', language: 'Switch language', brandHome: 'StudyHub home',
  },
  az: {
    back: 'StudyHub ana səhifəsinə qayıt', loginTitle: 'Yenidən xoş gəldin', loginIntro: 'Öyrənməyə davam etmək üçün hesabına daxil ol.',
    signupTitle: 'Öyrənməyə öz ritmində davam et', signupIntro: 'Tələbə hesabı yarat və növbəti addımını asanlaşdır.',
    login: 'Daxil ol', signup: 'Hesab yarat', name: 'Ad və soyad', email: 'E-poçt ünvanı', password: 'Şifrə',
    university: 'Universitet', choose: 'Universitetini seç', other: 'Digər universitet', faculty: 'Fakültə',
    facultyPlaceholder: 'məsələn, İnformasiya texnologiyaları', major: 'İxtisas', majorPlaceholder: 'məsələn, Kompüter elmləri',
    year: 'Təhsil ili', yearChoose: 'Təhsil ilini seç', yearOptions: ['1-ci il', '2-ci il', '3-cü il', '4-cü il', '5-ci il və yuxarı'],
    show: 'Şifrəni göstər', hide: 'Şifrəni gizlət', haveAccount: 'Artıq hesabın var?', noAccount: 'StudyHub-da yenisən?',
    createLogin: 'Daxil ol', createSignup: 'Qeydiyyatdan keç', required: 'Zəhmət olmasa, bütün xanaları doldur.',
    validEmail: 'Düzgün e-poçt ünvanı daxil et.', passwordLength: 'Şifrə ən azı 8 simvoldan ibarət olmalıdır.',
    backend: 'Giriş sistemi hələ qoşulmayıb. Məlumatların göndərilməyib və yadda saxlanmayıb.',
    successRegister: 'Hesab uğurla yaradıldı. Artıq hesaba daxil olmusunuz.',
    studentNotice: 'Açıq qeydiyyat yalnız tələbə hesabı yaradır. Administrator girişi ayrıca idarə olunur.',
    roleStudent: 'Tələbə hesabı', language: 'Dili dəyiş', brandHome: 'StudyHub ana səhifəsi',
  },
};

export default function AuthPage({ initialPage }) {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem('studyhub-language') === 'az' ? 'az' : 'en'; }
    catch { return 'en'; }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [university, setUniversity] = useState('');
  const [faculty, setFaculty] = useState('');
  const [subject, setSubject] = useState('');
  const [universities, setUniversities] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [lookupLoading, setLookupLoading] = useState({ universities: false, faculties: false, subjects: false });
  const [lookupError, setLookupError] = useState('');
  const [busy, setBusy] = useState(false);
  const isSignup = initialPage === 'signup';
  const t = text[language];

  useEffect(() => {
    let active = true;
    setLookupLoading((current) => ({ ...current, universities: true }));
    getUniversities()
      .then((items) => { if (active) setUniversities(items); })
      .catch(() => { if (active) setLookupError(text.en.lookupError); })
      .finally(() => { if (active) setLookupLoading((current) => ({ ...current, universities: false })); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setFaculty(''); setSubject(''); setFaculties([]); setSubjects([]);
    if (!university) return undefined;
    let active = true;
    setLookupLoading((current) => ({ ...current, faculties: true }));
    setLookupError('');
    getFaculties(university)
      .then((items) => { if (active) setFaculties(items); })
      .catch(() => { if (active) setLookupError(text.en.lookupError); })
      .finally(() => { if (active) setLookupLoading((current) => ({ ...current, faculties: false })); });
    return () => { active = false; };
  }, [university]);

  useEffect(() => {
    setSubject(''); setSubjects([]);
    if (!faculty) return undefined;
    let active = true;
    setLookupLoading((current) => ({ ...current, subjects: true }));
    setLookupError('');
    getSubjects(faculty)
      .then((items) => { if (active) setSubjects(items); })
      .catch(() => { if (active) setLookupError(text.en.lookupError); })
      .finally(() => { if (active) setLookupLoading((current) => ({ ...current, subjects: false })); });
    return () => { active = false; };
  }, [faculty]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === 'az' ? 'StudyHub — Hesaba giriş' : 'StudyHub — Account access';
    document.querySelector('meta[name="description"]')?.setAttribute('content', language === 'az'
      ? 'StudyHub tələbə hesabına daxil ol və ya yeni hesab yarat.'
      : 'Sign in to your StudyHub account or create a student account.');
  }, [language]);

  const changeLanguage = () => {
    const next = language === 'en' ? 'az' : 'en';
    setLanguage(next);
    try { localStorage.setItem('studyhub-language', next); } catch { /* Storage may be unavailable. */ }
    document.documentElement.lang = next;
    document.title = next === 'az' ? 'StudyHub — Hesabına daxil ol' : 'StudyHub — Account access';
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!form.checkValidity()) { setError(t.required); return; }
    const email = String(data.get('email')).trim();
    const password = String(data.get('password'));
    if (!/^\S+@\S+\.\S+$/.test(email)) { setError(t.validEmail); return; }
    if (password.length < 8) { setError(t.passwordLength); return; }

    const payload = Object.fromEntries(data.entries());
    payload.email = email;
    if (isSignup) {
      payload.universityId = Number(university);
      payload.facultyId = Number(faculty);
      payload.subjectId = Number(subject);
    }
    setBusy(true);
    try {
      if (isSignup) {
        await signUp(payload);
        setSuccess(t.successRegister);
      } else {
        const session = await signIn({ email, password });
        window.location.assign(getPostLoginPath(session.user));
      }
    } catch (err) {
      const messages = language === 'az'
        ? { 'Validation failed': 'Daxil etdiyiniz məlumatları yoxlayın.', 'Faculty does not belong to the selected university': 'Seçilmiş fakültə bu universitetə aid deyil.', 'An account with this email already exists': 'Bu e-poçt ünvanı ilə hesab artıq mövcuddur.', 'Invalid email or password': 'E-poçt və ya şifrə yanlışdır.', 'Authentication is not configured': 'Giriş xidməti konfiqurasiya edilməyib.', 'Login response did not include a valid session': 'Giriş cavabı etibarlı sessiya məlumatı təqdim etmədi.', 'Login session could not be saved': 'Giriş sessiyasını yadda saxlamaq mümkün olmadı.' }
        : {};
      setError(messages[err?.message] || err?.message || t.backend);
    } finally { setBusy(false); }
  }

  return (
    <main className="auth-page">
      <header className="auth-header">
        <a className="auth-brand" href="/" aria-label={t.brandHome}><span className="auth-mark"><i/><i/><i/><i/></span><span>study<span>hub</span></span></a>
        <button className="auth-language" type="button" onClick={changeLanguage} aria-label={t.language}>{language === 'en' ? 'AZ' : 'EN'} <span>⌄</span></button>
      </header>
      <div className="auth-main">
          <div className="auth-decoration" aria-hidden="true"><span className="auth-orbit orbit-one"/><span className="auth-orbit orbit-two"/><span className="auth-decoration-dot dot-one">✳</span><span className="auth-decoration-dot dot-two">✦</span><div className="auth-decoration-copy"><span className="auth-kicker">{language === 'az' ? 'BİRLİKDƏ DAHA GÜCLÜ' : 'BETTER, TOGETHER'}</span><h2>{language === 'az' ? <>Yaxşı qeydlər.<br/>Daha rahat günlər.</> : <>Good notes.<br/>Better days.</>}</h2><p>{language === 'az' ? 'Tələbə icması ilə növbəti imtahana daha inamlı hazırlaş.' : 'Get ready for your next exam with a community of students.'}</p></div></div>
        <section className="auth-card" aria-labelledby="auth-title">
          <a className="auth-back" href="/">← <span>{t.back}</span></a>
          <div className="auth-heading"><span className="auth-kicker">{isSignup ? (language === 'az' ? 'TƏLƏBƏ İCMASI' : 'THE STUDENT COMMUNITY') : 'STUDYHUB'}</span><h1 id="auth-title">{isSignup ? t.signupTitle : t.loginTitle}</h1><p>{isSignup ? t.signupIntro : t.loginIntro}</p></div>
          {error && <p className="auth-error" role="alert">{error}</p>}
          {success && <p className="auth-note" role="status">{success}</p>}
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {isSignup && <>
              <label>{t.name}<input name="fullName" type="text" autoComplete="name" required minLength="2" placeholder={language === 'az' ? 'Adın və soyadın' : 'Your full name'} /></label>
            </>}
            <label>{t.email}<input name="email" type="email" autoComplete="email" required placeholder="name@example.com" /></label>
            <label>{t.password}<span className="auth-password"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete={isSignup ? 'new-password' : 'current-password'} required minLength="8" placeholder={language === 'az' ? 'Ən azı 8 simvol' : 'At least 8 characters'} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? t.hide : t.show}>{showPassword ? '◉' : '◎'}</button></span></label>
            {isSignup && <>
              <label>{t.university}<select name="university" value={university} onChange={(e) => setUniversity(e.target.value)} required disabled={lookupLoading.universities}><option value="">{lookupLoading.universities ? 'Loading options…' : t.choose}</option>{universities.map((item) => <option key={item.universityId} value={item.universityId}>{item.name}</option>)}</select></label>
              {university === 'other' && <label>{t.other}<input name="otherUniversity" type="text" required minLength="2" placeholder={language === 'az' ? 'Universitetin adı' : 'University name'} /></label>}
              <div className="auth-field-row"><label>{t.faculty}<select name="faculty" value={faculty} onChange={(e) => setFaculty(e.target.value)} required disabled={!university || lookupLoading.faculties}><option value="">{lookupLoading.faculties ? 'Loading options…' : 'Choose your faculty'}</option>{faculties.map((item) => <option key={item.facultyId} value={item.facultyId}>{item.name}</option>)}</select></label><label>{t.major}<input name="major" type="text" required placeholder={t.majorPlaceholder} /></label></div>
              <label>Subject<select name="subject" value={subject} onChange={(e) => setSubject(e.target.value)} required disabled={!faculty || lookupLoading.subjects}><option value="">{lookupLoading.subjects ? 'Loading options…' : 'Choose your subject'}</option>{subjects.map((item) => <option key={item.subjectId} value={item.subjectId}>{item.name}</option>)}</select></label>
              {lookupError && <p className="auth-error" role="alert">{lookupError}</p>}
              <label>{t.year}<select name="studyYear" required defaultValue=""><option value="" disabled>{t.yearChoose}</option>{t.yearOptions.map((year, index) => <option key={year} value={index + 1}>{year}</option>)}</select></label>
              <div className="auth-role"><span className="auth-role-dot"/><span>{t.roleStudent}</span></div>
              <p className="auth-note">{t.studentNotice}</p>
            </>}
            <button className="auth-submit" type="submit" disabled={busy}>{busy ? '…' : isSignup ? t.signup : t.login}<span>↗</span></button>
          </form>
          <p className="auth-switch">{isSignup ? t.haveAccount : t.noAccount} <a href={isSignup ? '/login' : '/signup'}>{isSignup ? t.createLogin : t.createSignup}</a></p>
        </section>
      </div>
      <footer className="auth-footer"><span>StudyHub</span><span>{language === 'az' ? 'Universitet həyatı üçün yaradılıb.' : 'Made for university life.'}</span></footer>
    </main>
  );
}
