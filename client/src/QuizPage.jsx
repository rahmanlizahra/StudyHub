import { useEffect, useMemo, useState } from 'react';
import { getAvailableQuizzes } from './services/quizzes.js';
import './styles/Quiz.css';

const categories = ['mathematics', 'computer-science', 'programming', 'economics', 'statistics', 'business', 'english'];
const ui = {
  en: {
    home: 'Dashboard', heading: 'Quizzes', intro: 'Practice a little at a time and build confidence across your subjects.', demo: 'DEMO QUIZZES', demoNote: 'These sample quizzes run in your browser. Results are not saved.',
    categories: ['Mathematics', 'Computer Science', 'Programming', 'Economics', 'Statistics', 'Business Management', 'English'], allCategories: 'All subjects',
    difficulty: 'Difficulty', allDifficulties: 'All levels', levels: ['Easy', 'Medium', 'Hard'], questions: 'questions', minutes: 'min', start: 'Start quiz',
    question: 'Question', of: 'of', previous: 'Previous', next: 'Next', finish: 'Finish quiz', time: 'Time left',
    questionMap: 'Question navigation', answered: 'Answered', unanswered: 'Not answered',
    confirmTitle: 'Finish this quiz?', confirmText: 'You can still go back and change your answers before finishing.', cancel: 'Continue quiz', confirm: 'Finish quiz',
    resultTitle: 'Quiz complete', correct: 'Correct answers', incorrect: 'Incorrect answers', score: 'Final score', percentage: 'Percentage', timeSpent: 'Time spent',
    review: 'Review answers', reviewTitle: 'Answer review', yourAnswer: 'Your answer', correctAnswer: 'Correct answer', explanation: 'Explanation', notAnswered: 'Not answered',
    tryAgain: 'Try again', back: 'Back to quizzes', demoResult: 'This result is temporary and is not saved to an account.', timeUp: 'Time is up. Your answers are shown below.',
    empty: 'No quizzes found', emptyDesc: 'Choose another subject or difficulty.', selectCategory: 'Subject category', filterDifficulty: 'Filter by difficulty',
    brand: 'StudyHub quiz practice', notSelected: 'Choose an answer to continue.',
  },
  az: {
    home: 'İdarə paneli', heading: 'Testlər', intro: 'Fənlər üzrə müntəzəm məşq et və biliklərinə inamını artır.', demo: 'NÜMUNƏ TESTLƏR', demoNote: 'Bu nümunə testlər brauzerində işləyir. Nəticələr yadda saxlanmır.',
    categories: ['Riyaziyyat', 'Kompüter elmləri', 'Proqramlaşdırma', 'İqtisadiyyat', 'Statistika', 'Biznesin idarə edilməsi', 'İngilis dili'], allCategories: 'Bütün fənlər',
    difficulty: 'Çətinlik', allDifficulties: 'Bütün səviyyələr', levels: ['Asan', 'Orta', 'Çətin'], questions: 'sual', minutes: 'dəq.', start: 'Testə başla',
    question: 'Sual', of: '/', previous: 'Əvvəlki', next: 'Növbəti', finish: 'Testi bitir', time: 'Qalan vaxt',
    questionMap: 'Suallar üzrə naviqasiya', answered: 'Cavablandırılıb', unanswered: 'Cavablandırılmayıb',
    confirmTitle: 'Testi bitirmək istəyirsən?', confirmText: 'Bitirməzdən əvvəl geri qayıdıb cavablarını dəyişə bilərsən.', cancel: 'Testə davam et', confirm: 'Testi bitir',
    resultTitle: 'Test tamamlandı', correct: 'Düzgün cavablar', incorrect: 'Səhv cavablar', score: 'Yekun nəticə', percentage: 'Faiz', timeSpent: 'Sərf olunan vaxt',
    review: 'Cavabları nəzərdən keçir', reviewTitle: 'Cavabların icmalı', yourAnswer: 'Sənin cavabın', correctAnswer: 'Düzgün cavab', explanation: 'İzah', notAnswered: 'Cavab verilməyib',
    tryAgain: 'Yenidən başla', back: 'Testlərə qayıt', demoResult: 'Bu nəticə müvəqqətidir və hesabda yadda saxlanmır.', timeUp: 'Vaxt bitdi. Cavabların aşağıda göstərilib.',
    empty: 'Test tapılmadı', emptyDesc: 'Başqa fənn və ya çətinlik seç.', selectCategory: 'Fənn kateqoriyası', filterDifficulty: 'Çətinliyə görə süzgəc',
    brand: 'StudyHub test məşqi', notSelected: 'Davam etmək üçün cavab seç.',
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
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function QuizPage({ language = 'en', onNavigate }) {
  const t = ui[language];
  const quizzes = getAvailableQuizzes();
  const [phase, setPhase] = useState('list');
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [category, setCategory] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [remaining, setRemaining] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [timeExpired, setTimeExpired] = useState(false);

  const filtered = useMemo(() => quizzes.filter((quiz) => (category === 'all' || quiz.category === category) && (difficulty === 'all' || quiz.difficulty === difficulty)), [quizzes, category, difficulty]);
  const activeQuestion = activeQuiz?.questions[questionIndex];
  const totalSeconds = activeQuiz ? activeQuiz.minutes * 60 : 0;
  const correctCount = activeQuiz ? activeQuiz.questions.reduce((sum, item, index) => sum + (answers[index] === item.answer ? 1 : 0), 0) : 0;
  const incorrectCount = activeQuiz ? activeQuiz.questions.length - correctCount : 0;
  const scorePercent = activeQuiz ? Math.round((correctCount / activeQuiz.questions.length) * 100) : 0;
  const categoryName = (key) => t.categories[categories.indexOf(key)] || key;
  const levelName = (key) => t.levels[['easy', 'medium', 'hard'].indexOf(key)] || key;

  useEffect(() => {
    if (phase !== 'quiz') return undefined;
    if (remaining <= 0) {
      setTimeExpired(true);
      setPhase('results');
      return undefined;
    }
    const timer = window.setInterval(() => setRemaining((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [phase, remaining]);

  function startQuiz(quiz) {
    setActiveQuiz(quiz);
    setAnswers({});
    setQuestionIndex(0);
    setRemaining(quiz.minutes * 60);
    setTimeExpired(false);
    setConfirming(false);
    setPhase('quiz');
  }

  function finishQuiz() {
    setConfirming(false);
    setPhase('results');
  }

  function backToList() {
    setPhase('list');
    setActiveQuiz(null);
    setAnswers({});
    setTimeExpired(false);
  }

  const categoryButtons = [{ id: 'all', label: t.allCategories }, ...categories.map((id, index) => ({ id, label: t.categories[index] }))];

  return <section className="quiz-page">
    <div className="quiz-breadcrumb"><button type="button" onClick={() => onNavigate?.('dashboard')}>{t.home}</button><span>/</span><strong>{t.heading}</strong>{activeQuiz && <><span>/</span><strong>{activeQuiz.title[language]}</strong></>}</div>

    {phase === 'list' && <>
      <header className="quiz-heading"><div><span className="quiz-eyebrow">{t.demo}</span><h1>{t.heading}</h1><p>{t.intro}</p></div><div className="quiz-heading-art"><span>?</span><i/></div></header>
      <div className="quiz-demo-notice"><span>i</span>{t.demoNote}</div>
      <div className="quiz-list-tools"><div><span className="quiz-eyebrow">{t.selectCategory}</span><div className="quiz-categories">{categoryButtons.map((item) => <button key={item.id} className={category === item.id ? 'active' : ''} type="button" onClick={() => setCategory(item.id)}>{item.label}</button>)}</div></div><label className="quiz-difficulty-filter">{t.filterDifficulty}<select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}><option value="all">{t.allDifficulties}</option>{['easy', 'medium', 'hard'].map((level, index) => <option value={level} key={level}>{t.levels[index]}</option>)}</select></label></div>
      <div className="quiz-card-grid">{filtered.length ? filtered.map((quiz) => <article className="quiz-card" key={quiz.id}><div className="quiz-card-top"><span className={`quiz-category-icon quiz-icon-${quiz.category}`}><Icon kind="book"/></span><span className={`quiz-level level-${quiz.difficulty}`}>{levelName(quiz.difficulty)}</span></div><span className="quiz-card-category">{categoryName(quiz.category)}</span><h2>{quiz.title[language]}</h2><p>{quiz.description[language]}</p><div className="quiz-card-meta"><span>{quiz.questions.length} {t.questions}</span><span><Icon kind="clock"/> {quiz.minutes} {t.minutes}</span></div><button className="quiz-start" type="button" onClick={() => startQuiz(quiz)}>{t.start}<Icon kind="arrow"/></button></article>) : <div className="quiz-list-empty"><h2>{t.empty}</h2><p>{t.emptyDesc}</p></div>}</div>
    </>}

    {phase === 'quiz' && activeQuiz && <>
      <div className="quiz-session-heading"><div><span className="quiz-eyebrow">{categoryName(activeQuiz.category)}</span><h1>{activeQuiz.title[language]}</h1></div><div className={`quiz-timer ${remaining <= 30 ? 'timer-warning' : ''}`} aria-label={`${t.time}: ${formatTime(remaining)}`}><Icon kind="clock"/><span><small>{t.time}</small><strong>{formatTime(remaining)}</strong></span></div></div>
      <div className="quiz-session-layout"><section className="quiz-question-panel"><div className="quiz-progress-line"><span>{t.question} {questionIndex + 1} {t.of} {activeQuiz.questions.length}</span><span>{Math.round(((questionIndex + 1) / activeQuiz.questions.length) * 100)}%</span></div><div className="quiz-progress-track"><span style={{ width: `${((questionIndex + 1) / activeQuiz.questions.length) * 100}%` }}/></div><h2 className="quiz-question-title">{activeQuestion.prompt[language]}</h2><div className="quiz-options">{activeQuestion.options[language].map((option, index) => <button type="button" className={answers[questionIndex] === index ? 'selected' : ''} aria-pressed={answers[questionIndex] === index} key={`${index}-${option}`} onClick={() => setAnswers((current) => ({ ...current, [questionIndex]: index }))}><span className="quiz-option-letter">{String.fromCharCode(65 + index)}</span><span>{option}</span>{answers[questionIndex] === index && <span className="quiz-option-check"><Icon kind="check"/></span>}</button>)}</div><div className="quiz-question-actions"><button type="button" className="quiz-previous" disabled={questionIndex === 0} onClick={() => setQuestionIndex((index) => Math.max(0, index - 1))}>← {t.previous}</button>{questionIndex < activeQuiz.questions.length - 1 ? <button type="button" className="quiz-next" onClick={() => setQuestionIndex((index) => Math.min(activeQuiz.questions.length - 1, index + 1))}>{t.next}<Icon kind="arrow"/></button> : <button type="button" className="quiz-finish" onClick={() => setConfirming(true)}>{t.finish}</button>}</div></section>
        <aside className="quiz-question-map"><h2>{t.questionMap}</h2><p><span className="map-dot answered-dot"/> {t.answered}<span className="map-dot unanswered-dot"/> {t.unanswered}</p><div className="quiz-map-grid">{activeQuiz.questions.map((_, index) => <button type="button" key={index} aria-label={`${t.question} ${index + 1}`} className={`${index === questionIndex ? 'current' : ''} ${answers[index] !== undefined ? 'answered' : ''}`} onClick={() => setQuestionIndex(index)}>{index + 1}</button>)}</div><button type="button" className="quiz-map-finish" onClick={() => setConfirming(true)}>{t.finish}</button></aside></div>
      {confirming && <div className="quiz-modal-backdrop" role="presentation"><section className="quiz-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="quiz-confirm-title"><span className="quiz-modal-icon">?</span><h2 id="quiz-confirm-title">{t.confirmTitle}</h2><p>{t.confirmText}</p><div><button type="button" className="quiz-previous" onClick={() => setConfirming(false)}>{t.cancel}</button><button type="button" className="quiz-finish" onClick={finishQuiz}>{t.confirm}</button></div></section></div>}
    </>}

    {phase === 'results' && activeQuiz && <>
      <header className="quiz-results-heading"><span className="quiz-result-mark"><Icon kind="check"/></span><span className="quiz-eyebrow">{t.resultTitle}</span><h1>{activeQuiz.title[language]}</h1><p>{t.demoResult}</p>{timeExpired && <p className="quiz-time-expired">{t.timeUp}</p>}</header>
      <section className="quiz-result-stats"><div className="score-main"><span>{t.percentage}</span><strong>{scorePercent}%</strong><small>{correctCount} / {activeQuiz.questions.length} {t.correct.toLowerCase()}</small></div><div><span>{t.questions}</span><strong>{activeQuiz.questions.length}</strong></div><div><span>{t.score}</span><strong>{correctCount} / {activeQuiz.questions.length}</strong></div><div><span>{t.correct}</span><strong className="score-correct">{correctCount}</strong></div><div><span>{t.incorrect}</span><strong className="score-incorrect">{incorrectCount}</strong></div><div><span>{t.timeSpent}</span><strong>{formatTime(Math.max(0, totalSeconds - remaining))}</strong></div></section>
      <section className="quiz-result-explanations"><h2>{t.reviewTitle}</h2>{activeQuiz.questions.map((item, index) => <article key={index}><span>{t.question} {index + 1}</span><h3>{item.prompt[language]}</h3><p><strong>{t.correctAnswer}:</strong> {item.options[language][item.answer]}</p><p>{item.explanation[language]}</p></article>)}</section>
      <div className="quiz-result-actions"><button type="button" className="quiz-previous" onClick={() => setPhase('review')}>{t.review}</button><button type="button" className="quiz-next" onClick={() => startQuiz(activeQuiz)}>{t.tryAgain}<Icon kind="arrow"/></button><button type="button" className="quiz-back-button" onClick={backToList}>{t.back}</button></div>
      <p className="quiz-result-disclaimer">{t.demoResult}</p>
    </>}

    {phase === 'review' && activeQuiz && <>
      <header className="quiz-review-heading"><span className="quiz-eyebrow">{t.reviewTitle}</span><h1>{activeQuiz.title[language]}</h1><p>{correctCount} / {activeQuiz.questions.length} · {scorePercent}%</p></header>
      <div className="quiz-review-list">{activeQuiz.questions.map((item, index) => <article className="quiz-review-card" key={index}><div className="quiz-review-question-head"><span>{t.question} {index + 1}</span><span className={answers[index] === item.answer ? 'review-correct' : 'review-incorrect'}>{answers[index] === item.answer ? t.correct : t.incorrect}</span></div><h2>{item.prompt[language]}</h2><div className="quiz-review-options">{item.options[language].map((option, optionIndex) => <div key={optionIndex} className={`${optionIndex === item.answer ? 'is-correct' : ''} ${answers[index] === optionIndex && optionIndex !== item.answer ? 'is-wrong' : ''}`}><span>{String.fromCharCode(65 + optionIndex)}</span>{option}{optionIndex === item.answer && <strong>{t.correctAnswer}</strong>}{answers[index] === optionIndex && optionIndex !== item.answer && <strong>{t.yourAnswer}</strong>}</div>)}</div><div className="quiz-explanation"><strong>{t.explanation}</strong><p>{item.explanation[language]}</p></div></article>)}</div>
      <div className="quiz-review-footer"><button type="button" className="quiz-previous" onClick={() => setPhase('results')}>{t.resultTitle}</button><button type="button" className="quiz-back-button" onClick={backToList}>{t.back}</button></div>
    </>}
  </section>;
}
