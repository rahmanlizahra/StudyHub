import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getAvailableQuizzes, getQuizQuestions, submitQuizAttempt } from './services/quizzes.js';
import './styles/Quiz.css';

const copy = {
  en: {
    home: 'Dashboard', heading: 'Quizzes', intro: 'Practice a little at a time and build confidence across your subjects.',
    notice: 'Your answers are checked securely and quiz results are saved to your account.', loading: 'Loading quizzes…', loadError: 'Quizzes could not be loaded. Please try again.',
    categories: { mathematics: 'Mathematics', statistics: 'Statistics', 'programming-fundamentals': 'Programming Fundamentals', 'database-management-systems': 'Database Management Systems', 'introduction-to-it-security': 'Introduction to IT Security', 'human-resource-management': 'Human Resource Management', 'project-management': 'Project Management' }, all: 'All subjects', questions: 'questions', minutes: 'min', start: 'Start quiz',
    question: 'Question', of: 'of', previous: 'Previous', next: 'Next', finish: 'Finish quiz', time: 'Time left', map: 'Question navigation', answered: 'Answered', unanswered: 'Not answered',
    confirmTitle: 'Finish this quiz?', confirmText: 'You can still go back and change your answers before finishing.', cancel: 'Continue quiz', confirm: 'Finish quiz',
    resultTitle: 'Quiz complete', correct: 'Correct answers', incorrect: 'Incorrect answers', score: 'Final score', percentage: 'Percentage', timeSpent: 'Time spent',
    review: 'Review answers', reviewTitle: 'Answer review', yourAnswer: 'Your answer', correctAnswer: 'Correct answer', notAnswered: 'Not answered',
    tryAgain: 'Try again', back: 'Back to quizzes', timeUp: 'Time is up. Your answers have been submitted.', empty: 'No quizzes found', emptyDesc: 'No published quizzes are available yet.',
    brand: 'StudyHub quiz practice', submitError: 'Your result could not be saved. Check your connection and try again.',
  },
  az: {
    home: 'İdarə paneli', heading: 'Testlər', intro: 'Fənlər üzrə müntəzəm məşq et və biliklərinə inamını artır.',
    notice: 'Cavabların təhlükəsiz yoxlanılır və test nəticələri hesabında saxlanılır.', loading: 'Testlər yüklənir…', loadError: 'Testləri yükləmək mümkün olmadı. Yenidən cəhd et.',
    categories: { mathematics: 'Riyaziyyat', statistics: 'Statistika', 'programming-fundamentals': 'Proqramlaşdırmanın əsasları', 'database-management-systems': 'Verilənlər bazasının idarə edilməsi', 'introduction-to-it-security': 'İT təhlükəsizliyinə giriş', 'human-resource-management': 'İnsan resurslarının idarə edilməsi', 'project-management': 'Layihələrin idarə edilməsi' }, all: 'Bütün fənlər', questions: 'sual', minutes: 'dəq.', start: 'Testə başla',
    question: 'Sual', of: '/', previous: 'Əvvəlki', next: 'Növbəti', finish: 'Testi bitir', time: 'Qalan vaxt', map: 'Suallar üzrə naviqasiya', answered: 'Cavablandırılıb', unanswered: 'Cavablandırılmayıb',
    confirmTitle: 'Testi bitirmək istəyirsən?', confirmText: 'Bitirməzdən əvvəl geri qayıdıb cavablarını dəyişə bilərsən.', cancel: 'Davam et', confirm: 'Testi bitir',
    resultTitle: 'Test tamamlandı', correct: 'Düzgün cavablar', incorrect: 'Səhv cavablar', score: 'Yekun nəticə', percentage: 'Faiz', timeSpent: 'Sərf olunan vaxt',
    review: 'Cavabları nəzərdən keçir', reviewTitle: 'Cavabların icmalı', yourAnswer: 'Sənin cavabın', correctAnswer: 'Düzgün cavab', notAnswered: 'Cavab verilməyib',
    tryAgain: 'Yenidən başla', back: 'Testlərə qayıt', timeUp: 'Vaxt bitdi. Cavabların göndərildi.', empty: 'Test tapılmadı', emptyDesc: 'Hazırda dərc olunmuş test yoxdur.',
    brand: 'StudyHub test məşqi', submitError: 'Nəticəni yadda saxlamaq mümkün olmadı. Bağlantını yoxlayıb yenidən cəhd et.',
  },
};

function Icon({ kind }) {
  const shapes = {
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    arrow: <><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[kind]}</svg>;
}

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

const titleAzByQuizData = {
  'calculus': 'Hesablama testi',
  'calculus quiz': 'Hesablama testi',
  'statistics': 'Statistika testi',
  'statistics quiz': 'Statistika testi',
  'database management systems': 'Verilənlər bazası testi',
  'database management systems quiz': 'Verilənlər bazası testi',
  'human resource management': 'İnsan resursları testi',
  'human resource management quiz': 'İnsan resursları testi',
  'introduction to it security': 'İT təhlükəsizliyi testi',
  'introduction to it security quiz': 'İT təhlükəsizliyi testi',
  'programming fundamentals': 'Proqramlaşdırmanın əsasları testi',
  'programming fundamentals quiz': 'Proqramlaşdırmanın əsasları testi',
  'project management': 'Layihələrin idarə edilməsi testi',
  'project management quiz': 'Layihələrin idarə edilməsi testi',
};

const titleFor = (quiz, language) => {
  if (language !== 'az') return quiz.title;
  const lookupKeys = [quiz.title, quiz.subject, quiz.subjectName]
    .filter(Boolean)
    .map((value) => value.trim().toLowerCase());
  return lookupKeys.map((key) => titleAzByQuizData[key]).find(Boolean) || quiz.title;
};

export default function QuizPage({ language = 'en', onNavigate }) {
  const t = copy[language] || copy.en;
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [phase, setPhase] = useState('list');
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [remaining, setRemaining] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [timeExpired, setTimeExpired] = useState(false);
  const [result, setResult] = useState(null);
  const [submitError, setSubmitError] = useState(false);
  const [category, setCategory] = useState('all');
  const submitted = useRef(false);
  const categories = useMemo(() => [...new Set(quizzes.map((quiz) => quiz.category))], [quizzes]);

  const loadQuizzes = useCallback(() => {
    setLoading(true); setLoadError(false);
    getAvailableQuizzes().then(setQuizzes).catch(() => setLoadError(true)).finally(() => setLoading(false));
  }, []);
  useEffect(() => { loadQuizzes(); }, [loadQuizzes]);

  const filtered = useMemo(() => quizzes.filter((quiz) => category === 'all' || quiz.category === category), [quizzes, category]);
  const activeQuestion = activeQuiz?.questions[questionIndex];
  const totalSeconds = 10 * 60;
  const correctCount = result?.score ?? 0;
  const incorrectCount = result ? result.totalQuestions - result.score : 0;
  const scorePercent = result ? Math.round((result.score / result.totalQuestions) * 100) : 0;
  const categoryName = (key) => t.categories[key] || key;

  const finishQuiz = useCallback(async (expired = false) => {
    if (!activeQuiz || submitted.current) return;
    submitted.current = true;
    setConfirming(false); setTimeExpired(expired); setSubmitError(false); setPhase('submitting');
    try {
      const submittedAnswers = Object.entries(answers).map(([questionId, answer]) => ({ questionId: Number(questionId), answer }));
      setResult(await submitQuizAttempt(activeQuiz.quizId, submittedAnswers));
      setPhase('results');
    } catch {
      submitted.current = false; setSubmitError(true); setPhase('quiz');
    }
  }, [activeQuiz, answers]);

  useEffect(() => {
    if (phase !== 'quiz') return undefined;
    if (remaining <= 0) { finishQuiz(true); return undefined; }
    const timer = window.setTimeout(() => setRemaining((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [phase, remaining, finishQuiz]);

  async function startQuiz(quiz) {
    setLoadError(false); setSubmitError(false); setPhase('loadingQuestions');
    try {
      const detail = await getQuizQuestions(quiz.quizId);
      setActiveQuiz({ ...quiz, ...detail, minutes: 10 }); setAnswers({}); setResult(null);
      setQuestionIndex(0); setRemaining(totalSeconds); setTimeExpired(false); setConfirming(false); submitted.current = false;
      setPhase('quiz');
    } catch { setPhase('list'); setLoadError(true); }
  }

  function backToList() {
    setPhase('list'); setActiveQuiz(null); setAnswers({}); setResult(null); setTimeExpired(false); setSubmitError(false);
    submitted.current = false;
  }

  const categoryButtons = [{ id: 'all', label: t.all }, ...categories.map((id) => ({ id, label: categoryName(id) }))];
  const correctLetter = (letter) => letter ? 'ABCD'.indexOf(letter) : -1;

  return <section className="quiz-page">
    <div className="quiz-breadcrumb"><button type="button" onClick={() => onNavigate?.('dashboard')}>{t.home}</button><span>/</span><strong>{t.heading}</strong>{activeQuiz && <><span>/</span><strong>{titleFor(activeQuiz, language)}</strong></>}</div>

    {phase === 'list' && <>
      <header className="quiz-heading"><div><span className="quiz-eyebrow">{t.brand}</span><h1>{t.heading}</h1><p>{t.intro}</p></div><div className="quiz-heading-art"><span>?</span><i/></div></header>
      <div className="quiz-demo-notice"><span>i</span>{t.notice}</div>
      <div className="quiz-list-tools"><div><span className="quiz-eyebrow">{language === 'az' ? 'Fənn kateqoriyası' : 'Subject category'}</span><div className="quiz-categories">{categoryButtons.map((item) => <button key={item.id} className={category === item.id ? 'active' : ''} type="button" onClick={() => setCategory(item.id)}>{item.label}</button>)}</div></div></div>
      {loading ? <p role="status">{t.loading}</p> : loadError ? <div className="quiz-list-empty"><h2>{t.loadError}</h2><button type="button" className="quiz-start" onClick={loadQuizzes}>{language === 'az' ? 'Yenidən cəhd et' : 'Try again'}</button></div> : <div className="quiz-card-grid">{filtered.length ? filtered.map((quiz) => <article className="quiz-card" key={quiz.quizId}><div className="quiz-card-top"><span className={`quiz-category-icon quiz-icon-${quiz.category}`}><Icon kind="book"/></span><span className="quiz-level level-medium">{language === 'az' ? 'Orta' : 'Medium'}</span></div><span className="quiz-card-category">{categoryName(quiz.category)}</span><h2>{titleFor(quiz, language)}</h2><p>{quiz.subject}</p><div className="quiz-card-meta"><span>{quiz.questionCount} {t.questions}</span><span><Icon kind="clock"/> 10 {t.minutes}</span></div><button className="quiz-start" type="button" onClick={() => startQuiz(quiz)}>{t.start}<Icon kind="arrow"/></button></article>) : <div className="quiz-list-empty"><h2>{t.empty}</h2><p>{t.emptyDesc}</p></div>}</div>}
    </>}

    {(phase === 'loadingQuestions' || phase === 'submitting') && <p role="status">{phase === 'submitting' ? (language === 'az' ? 'Nəticə yadda saxlanılır…' : 'Saving your result…') : t.loading}</p>}

    {phase === 'quiz' && activeQuiz && <>
      <div className="quiz-session-heading"><div><span className="quiz-eyebrow">{categoryName(activeQuiz.category)}</span><h1>{titleFor(activeQuiz, language)}</h1></div><div className={`quiz-timer ${remaining <= 30 ? 'timer-warning' : ''}`}><Icon kind="clock"/><span><small>{t.time}</small><strong>{formatTime(remaining)}</strong></span></div></div>
      {submitError && <p role="alert" className="quiz-time-expired">{t.submitError}</p>}
      <div className="quiz-session-layout"><section className="quiz-question-panel"><div className="quiz-progress-line"><span>{t.question} {questionIndex + 1} {t.of} {activeQuiz.questions.length}</span><span>{Math.round(((questionIndex + 1) / activeQuiz.questions.length) * 100)}%</span></div><div className="quiz-progress-track"><span style={{ width: `${((questionIndex + 1) / activeQuiz.questions.length) * 100}%` }}/></div><h2 className="quiz-question-title">{activeQuestion.prompt}</h2><div className="quiz-options">{activeQuestion.options.map((option, index) => { const letter = 'ABCD'[index]; return <button type="button" className={answers[activeQuestion.questionId] === letter ? 'selected' : ''} aria-pressed={answers[activeQuestion.questionId] === letter} key={`${index}-${option}`} onClick={() => setAnswers((current) => ({ ...current, [activeQuestion.questionId]: letter }))}><span className="quiz-option-letter">{letter}</span><span>{option}</span>{answers[activeQuestion.questionId] === letter && <span className="quiz-option-check"><Icon kind="check"/></span>}</button>; })}</div><div className="quiz-question-actions"><button type="button" className="quiz-previous" disabled={questionIndex === 0} onClick={() => setQuestionIndex((index) => Math.max(0, index - 1))}>← {t.previous}</button>{questionIndex < activeQuiz.questions.length - 1 ? <button type="button" className="quiz-next" onClick={() => setQuestionIndex((index) => Math.min(activeQuiz.questions.length - 1, index + 1))}>{t.next}<Icon kind="arrow"/></button> : <button type="button" className="quiz-finish" onClick={() => setConfirming(true)}>{t.finish}</button>}</div></section>
        <aside className="quiz-question-map"><h2>{t.map}</h2><p><span className="map-dot answered-dot"/> {t.answered}<span className="map-dot unanswered-dot"/> {t.unanswered}</p><div className="quiz-map-grid">{activeQuiz.questions.map((item, index) => <button type="button" key={item.questionId} aria-label={`${t.question} ${index + 1}`} className={`${index === questionIndex ? 'current' : ''} ${answers[item.questionId] ? 'answered' : ''}`} onClick={() => setQuestionIndex(index)}>{index + 1}</button>)}</div><button type="button" className="quiz-map-finish" onClick={() => setConfirming(true)}>{t.finish}</button></aside></div>
      {confirming && <div className="quiz-modal-backdrop" role="presentation"><section className="quiz-confirm-modal" role="dialog" aria-modal="true"><span className="quiz-modal-icon">?</span><h2>{t.confirmTitle}</h2><p>{t.confirmText}</p><div><button type="button" className="quiz-previous" onClick={() => setConfirming(false)}>{t.cancel}</button><button type="button" className="quiz-finish" onClick={() => finishQuiz(false)}>{t.confirm}</button></div></section></div>}
    </>}

    {phase === 'results' && activeQuiz && result && <>
      <header className="quiz-results-heading"><span className="quiz-result-mark"><Icon kind="check"/></span><span className="quiz-eyebrow">{t.resultTitle}</span><h1>{titleFor(activeQuiz, language)}</h1>{timeExpired && <p className="quiz-time-expired">{t.timeUp}</p>}</header>
      <section className="quiz-result-stats"><div className="score-main"><span>{t.percentage}</span><strong>{scorePercent}%</strong><small>{correctCount} / {result.totalQuestions} {t.correct.toLowerCase()}</small></div><div><span>{t.questions}</span><strong>{result.totalQuestions}</strong></div><div><span>{t.score}</span><strong>{correctCount} / {result.totalQuestions}</strong></div><div><span>{t.correct}</span><strong className="score-correct">{correctCount}</strong></div><div><span>{t.incorrect}</span><strong className="score-incorrect">{incorrectCount}</strong></div><div><span>{t.timeSpent}</span><strong>{formatTime(Math.max(0, totalSeconds - remaining))}</strong></div></section>
      <section className="quiz-result-explanations"><h2>{t.reviewTitle}</h2>{result.review.map((item, index) => <article key={item.questionId}><span>{t.question} {index + 1}</span><h3>{item.prompt}</h3><p><strong>{t.yourAnswer}:</strong> {item.selectedAnswer ? `${item.selectedAnswer}) ${item.options[correctLetter(item.selectedAnswer)]}` : t.notAnswered}</p><p><strong>{t.correctAnswer}:</strong> {item.correctAnswer}) {item.options[correctLetter(item.correctAnswer)]}</p></article>)}</section>
      <div className="quiz-result-actions"><button type="button" className="quiz-next" onClick={() => startQuiz(activeQuiz)}>{t.tryAgain}<Icon kind="arrow"/></button><button type="button" className="quiz-back-button" onClick={backToList}>{t.back}</button></div>
    </>}
  </section>;
}
