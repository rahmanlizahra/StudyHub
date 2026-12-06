import { useCallback, useEffect, useState } from 'react';
import { getMyQuizAttempts } from './services/quizzes.js';
import './styles/QuizHistory.css';

const text = {
  en: {
    eyebrow: 'QUIZ ACTIVITY', title: 'Quiz history', intro: 'Review your previous quiz results and submission dates.',
    loading: 'Loading your quiz history…', error: 'Quiz history could not be loaded. Please try again.', retry: 'Try again',
    emptyTitle: 'No quiz attempts yet', empty: 'Completed quizzes will appear here.', subject: 'Subject', score: 'Score', submitted: 'Submitted',
  },
  az: {
    eyebrow: 'TEST FƏALİYYƏTİ', title: 'Test tarixçəsi', intro: 'Əvvəlki test nəticələrinə və göndərilmə tarixlərinə bax.',
    loading: 'Test tarixçən yüklənir…', error: 'Test tarixçəsini yükləmək mümkün olmadı. Yenidən cəhd et.', retry: 'Yenidən cəhd et',
    emptyTitle: 'Hələ test cəhdi yoxdur', empty: 'Tamamladığın testlər burada görünəcək.', subject: 'Fənn', score: 'Nəticə', submitted: 'Göndərilmə tarixi',
  },
};

function formatDate(value, language) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(language === 'az' ? 'az-AZ' : 'en-US', {
    dateStyle: 'medium', timeStyle: 'short',
  }).format(date);
}

export default function QuizHistoryPage({ language = 'en' }) {
  const t = text[language] || text.en;
  const [attempts, setAttempts] = useState([]);
  const [state, setState] = useState('loading');
  const load = useCallback(() => {
    setState('loading');
    getMyQuizAttempts()
      .then((data) => { setAttempts(data); setState('ready'); })
      .catch(() => setState('error'));
  }, []);

  useEffect(() => { load(); }, [load]);

  return <section className="dash-inner-page quiz-history-page">
    <span className="dash-eyebrow">{t.eyebrow}</span>
    <h1>{t.title}</h1>
    <p className="dash-page-intro">{t.intro}</p>
    {state === 'loading' && <p role="status" className="quiz-history-message">{t.loading}</p>}
    {state === 'error' && <div className="quiz-history-empty" role="alert"><p>{t.error}</p><button type="button" onClick={load}>{t.retry}</button></div>}
    {state === 'ready' && attempts.length === 0 && <div className="quiz-history-empty"><span className="dash-empty-icon" aria-hidden="true">✓</span><h2>{t.emptyTitle}</h2><p>{t.empty}</p></div>}
    {state === 'ready' && attempts.length > 0 && <div className="quiz-history-list">{attempts.map((attempt) => {
      const percentage = Math.max(0, Math.min(100, Number(attempt.percentage) || 0));
      return <article className="quiz-history-card" key={attempt.attemptId}>
        <div className="quiz-history-card-heading"><div><span className="quiz-history-subject">{attempt.subjectName}</span><h2>{attempt.quizTitle}</h2></div><strong className="quiz-history-percentage">{percentage}%</strong></div>
        <div className="quiz-history-progress" role="img" aria-label={`${percentage}%`}><span style={{ width: `${percentage}%` }}/></div>
        <div className="quiz-history-details"><span><small>{t.subject}</small><strong>{attempt.subjectName}</strong></span><span><small>{t.score}</small><strong>{Number(attempt.score)} / {attempt.totalQuestions}</strong></span><span><small>{t.submitted}</small><strong>{formatDate(attempt.submittedAt, language)}</strong></span></div>
      </article>;
    })}</div>}
  </section>;
}
