import { useEffect, useState } from 'react';
import './styles/App.css';

const copy = {
  en: {
    nav: ['Explore', 'How it works', 'Universities'], login: 'Log in', signup: 'Sign up',
    pill: 'YOUR CAMPUS, IN YOUR CORNER', titleA: 'Make your next', titleB: 'big thing happen.',
    intro: 'The notes, practice, and people you need to feel ready for what’s next. All in one place, made for university life.',
    start: 'Get started', browse: 'Explore materials', student: 'Students learning together',
    note: 'Good notes. Better days.', trusted: 'A little more prepared, every day.',
    resourceTitle: 'Everything you need to', resourceAccent: 'move forward.', resourceIntro: 'Less searching, more understanding. Find your next useful study session here.',
    materials: 'Study materials', matDesc: 'Find clear notes and useful resources, shared by students who have been there.',
    quizzes: 'Online quizzes', quizDesc: 'Check what you know, spot what to revisit, and build confidence as you go.',
    universities: 'Your university', uniDesc: 'Discover materials around your campus, courses, and the subjects you care about.',
    exploreLink: 'Explore resources', practiceLink: 'Find a quiz', communityLink: 'Find your community',
    campusEyebrow: 'BETTER, TOGETHER', campusTitle: 'Your classmates are already sharing what works.', campusBody: 'A growing library shaped by real students. Pick up a fresh perspective, share your own, and make the next exam feel a little more manageable.',
    join: 'Join the community', footer: 'Made for the moments before “I’ve got this.”',
    toggle: 'Switch language', menu: 'Toggle navigation', shared: 'Shared by your campus', resourcesCount: 'shared study resources',
    heroLabel: 'BUILT FOR STUDENTS', heroTagline: 'MADE TO MOVE YOU FORWARD', toolkit: 'YOUR STUDY TOOLKIT', backTop: 'Back to top',
    heroImage: 'Students studying together', logoHome: 'StudyHub home', navLabel: 'Main navigation', quizSticker: 'NICE WORK!',
  },
  az: {
    nav: ["Kəşf et", "Necə işləyir", "Universitetlər"],
    login: "Daxil ol",
    signup: "Qeydiyyatdan keç",
    pill: "KAMPUSUN SƏNİN YANINDADIR",
    titleA: "Növbəti böyük",
    titleB: "uğuruna hazır ol.",
    intro: "Hazırlaşmaq üçün lazım olan qeydlər, tapşırıqlar və tələbə icması. Universitet həyatı üçün hər şey bir yerdə.",
    start: "Başla",
    browse: "Materiallara bax",
    student: "Birlikdə öyrənən tələbələr",
    note: "Yaxşı qeydlər. Daha rahat günlər.",
    trusted: "Hər gün bir az daha hazırlıqlı.",
    resourceTitle: "İrəli getmək üçün",
    resourceAccent: "hər şey bir yerdə.",
    resourceIntro: "Axtarışa az, öyrənməyə çox vaxt ayır. Növbəti faydalı dərsini burada tap.",
    materials: "Dərs materialları",
    matDesc: "Səndən əvvəl bu yolu keçmiş tələbələrin paylaşdığı qeydləri və faydalı resursları tap.",
    quizzes: "Onlayn testlər",
    quizDesc: "Biliklərini yoxla, təkrar etməli olduğun mövzuları gör və özünə inamını artır.",
    universities: "Universitetin",
    uniDesc: "Kampusuna, fənlərinə və maraqlandığın mövzulara uyğun materialları kəşf et.",
    exploreLink: "Resurslara bax",
    practiceLink: "Test tap",
    communityLink: "İcmanı kəşf et",
    campusEyebrow: "BİRLİKDƏ DAHA GÜCLÜ",
    campusTitle: "Sinif yoldaşların artıq faydalı materiallar paylaşır.",
    campusBody: "Tələbələrin birlikdə yaratdığı kitabxana. Yeni yanaşma kəşf et, öz qeydlərini paylaş və növbəti imtahana daha rahat hazırlaş.",
    join: "İcmaya qoşul",
    footer: "“Mən hazıram” dediyin anlar üçün.",
    toggle: "Dili dəyiş",
    menu: "Naviqasiyanı aç",
    shared: "Kampusundan paylaşılıb",
    resourcesCount: "paylaşılan dərs resursu",
    heroLabel: "TƏLƏBƏLƏR ÜÇÜN YARADILIB",
    heroTagline: "SƏNİ İRƏLİ APARMAQ ÜÇÜN",
    toolkit: "DƏRS ALƏTLƏRİN",
    backTop: "Yuxarı qayıt",
    heroImage: "Birlikdə dərs oxuyan tələbələr",
    logoHome: "StudyHub ana səhifə",
    navLabel: "Əsas naviqasiya",
    quizSticker: "ƏLA İŞ!",
  },
};

function Icon({ name, size = 22 }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  const paths = {
    arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20"/><path d="M8 7h8M8 10h6"/></>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2z"/><path d="m19 15 1 2.5 2 1-2 1-1 2.5-1-2.5-2-1 2-1z"/></>,
    school: <><path d="m3 9 9-5 9 5-9 5z"/><path d="M7 12v5c3 2 7 2 10 0v-5"/><path d="M21 9v6"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function Logo({ language = 'en' }) {
  return <a className="brand" href="#top" aria-label={copy[language].logoHome}><span className="brand-mark"><span/><span/><span/><span/></span><span>study<span className="brand-light">hub</span></span></a>;
}

function App() {
  const [language, setLanguage] = useState(() => {
    try { return localStorage.getItem('studyhub-language') === 'az' ? 'az' : 'en'; }
    catch { return 'en'; }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const t = copy[language];
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === 'az' ? 'StudyHub — Birlikdə öyrənək' : 'StudyHub — Learn together';
    document.querySelector('meta[name="description"]')?.setAttribute('content', language === 'az'
      ? 'Universitet qeydləri, sınaq testləri və tələbə icması ilə daha səmərəli öyrən.'
      : 'Study smarter with university notes, practice quizzes, and a community of learners.');
    try { localStorage.setItem('studyhub-language', language); } catch { /* Storage may be unavailable. */ }
  }, [language]);
  const switchLanguage = () => setLanguage((current) => current === 'en' ? 'az' : 'en');
  const navItems = [
    { label: t.nav[0], href: '/dashboard/materials' },
    { label: t.nav[1], href: '#how-it-works' },
    { label: t.nav[2], href: '#universities' },
  ];

  return (
    <div id="top">
      <header className="site-header">
        <div className="header-inner">
          <Logo language={language} />
          <button className="mobile-menu" aria-label={t.menu} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><Icon name={menuOpen ? 'check' : 'menu'} /></button>
          <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label={t.navLabel}>
            {navItems.map((item) => <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
            <div className="mobile-actions">
              <button className="language-toggle" onClick={switchLanguage} aria-label={t.toggle}>{language === 'en' ? 'AZ' : 'EN'} <span>⌄</span></button>
              <a className="login-link" href="/login">{t.login}</a><a className="button button-small" href="/signup">{t.signup}</a>
            </div>
          </nav>
          <div className="header-actions">
            <button className="language-toggle" onClick={switchLanguage} aria-label={t.toggle}><span className="language-dot"/>{language === 'en' ? 'EN' : 'AZ'} <span className="chevron">⌄</span></button>
            <a className="login-link" href="/login">{t.login}</a>
            <a className="button button-small" href="/signup">{t.signup}<Icon name="arrow" size={16}/></a>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="how-it-works">
          <div className="hero-inner">
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-line"/>{t.pill}</div>
              <h1>{t.titleA}<br/><span>{t.titleB}</span></h1>
              <p className="hero-description">{t.intro}</p>
              <div className="hero-buttons"><a className="button" href="#join">{t.start}<Icon name="arrow" size={18}/></a><a className="text-button" href="/dashboard/materials">{t.browse}<span className="text-arrow">↗</span></a></div>
              <div className="social-proof"><div className="avatar-stack"><span className="avatar avatar-one">A</span><span className="avatar avatar-two">M</span><span className="avatar avatar-three">L</span><span className="avatar avatar-four">+</span></div><div><div className="proof-stars">★★★★★ <span>4.9 / 5</span></div><p>{t.student}</p></div></div>
            </div>
            <div className="hero-art" aria-label={t.heroImage}>
              <div className="art-glow"/>
              <div className="floating-note note-top"><span className="note-icon"><Icon name="check" size={16}/></span><span><strong>{t.note}</strong><small>{t.shared}</small></span></div>
              <div className="photo-frame"><img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=85" alt={t.heroImage}/><div className="photo-wash"/><div className="photo-caption"><span className="caption-dot"/><span>{t.trusted}</span></div></div>
              <div className="floating-note note-bottom"><span className="note-book"><Icon name="book" size={20}/></span><span><strong>2,400+</strong><small>{t.resourcesCount}</small></span><span className="note-spark"><Icon name="spark" size={20}/></span></div>
              <span className="art-star star-one">✳</span><span className="art-star star-two">✳</span>
            </div>
          </div>
          <div className="hero-bottom"><span>{t.heroLabel}</span><span className="bottom-rule"/><span>{t.heroTagline}</span></div>
        </section>

        <section className="resources section-wrap" id="resources">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/>{t.toolkit}</div><h2>{t.resourceTitle}<br/><span>{t.resourceAccent}</span></h2></div><p>{t.resourceIntro}</p></div>
          <div className="resource-grid">
            <article className="resource-card card-sage"><div className="card-top"><span className="card-icon"><Icon name="book" size={24}/></span><span className="card-number">01</span></div><h3>{t.materials}</h3><p>{t.matDesc}</p><a href="/dashboard/materials" className="card-link">{t.exploreLink}<span>↗</span></a><div className="card-illustration materials-art"><div className="paper paper-back"/><div className="paper paper-front"><span/><span/><span/><i/></div><div className="paper-badge">A+</div></div></article>
            <article className="resource-card card-lavender"><div className="card-top"><span className="card-icon"><Icon name="spark" size={24}/></span><span className="card-number">02</span></div><h3>{t.quizzes}</h3><p>{t.quizDesc}</p><a href="#join" className="card-link">{t.practiceLink}<span>↗</span></a><div className="card-illustration quiz-art"><div className="quiz-ring"><span>78<small>%</small></span></div><div className="quiz-sticker">{language === 'az' ? t.quizSticker : <>NICE<br/>WORK!</>}</div><span className="quiz-ray ray-one"/><span className="quiz-ray ray-two"/></div></article>
            <article className="resource-card card-peach" id="universities"><div className="card-top"><span className="card-icon"><Icon name="school" size={24}/></span><span className="card-number">03</span></div><h3>{t.universities}</h3><p>{t.uniDesc}</p><a href="#join" className="card-link">{t.communityLink}<span>↗</span></a><div className="card-illustration campus-art"><div className="campus-sun"/><div className="campus-building"><div className="building-roof"/><div className="building-body"><span/><span/><span/><span/></div><div className="building-door"/></div><div className="campus-ground"/></div></article>
          </div>
        </section>

        <section className="community section-wrap" id="join"><div className="community-copy"><div className="eyebrow"><span className="eyebrow-line"/>{t.campusEyebrow}</div><h2>{t.campusTitle}</h2><p>{t.campusBody}</p><a className="button button-light" href="mailto:hello@studyhub.example">{t.join}<Icon name="arrow" size={18}/></a></div><div className="community-art"><span className="community-orbit orbit-a"/><span className="community-orbit orbit-b"/><div className="community-center"><Logo language={language}/><span>{language === 'az' ? <>birlikdə<br/>öyrənək</> : <>learn<br/>together</>}</span></div><span className="community-bubble bubble-a">✦</span><span className="community-bubble bubble-b">A+</span><span className="community-bubble bubble-c">↗</span><span className="community-bubble bubble-d">✳</span></div></section>
      </main>

      <footer className="site-footer"><Logo language={language}/><span>{t.footer}</span><a href="#top">{t.backTop} ↑</a></footer>
    </div>
  );
}

export default App;
