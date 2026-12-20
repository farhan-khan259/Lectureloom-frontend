import { useState, useRef, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Flag, CheckCircle2, XCircle, Trophy } from 'lucide-react';
import { get, post, errorMessage } from '../api/client';
import { PageHeader, QueryState, Empty, Button, Modal, date, time, useToast, Tabs } from '../components/UI';
export function Quizzes() {
  const [tab, setTab] = useState('Practice quizzes');
  const query = useQuery({
    queryKey: ['quizzes'],
    queryFn: () => get('/quizzes')
  });
  const attempts = useQuery({
    queryKey: ['attempts'],
    queryFn: () => get('/attempts')
  });
  return <><PageHeader eyebrow="A LITTLE PRACTICE GOES A LONG WAY" title="Make understanding stick." text="Practice, reflect and revisit the ideas that need a little more time." /><Tabs items={['Practice quizzes', 'Attempt history']} value={tab} onChange={setTab} /><QueryState query={tab === 'Practice quizzes' ? query : attempts}>{items => items.length ? <div className="panel padded">{items.map(q => <Link key={q._id} className="result-row" to={tab === 'Practice quizzes' ? `/quizzes/${q._id}` : `/attempts/${q._id}`}><div><strong>{q.lecture?.title || 'Lecture quiz'}</strong><small>{date(q.createdAt)} · {tab === 'Practice quizzes' ? `${q.questions.length} questions · ${q.difficulty}` : time(q.duration)}</small></div><span>{tab === 'Practice quizzes' ? 'Start practice' : `${q.percentage}%`}</span></Link>)}</div> : <Empty title={tab === 'Practice quizzes' ? 'Your first quiz is a lecture away' : 'Your progress starts with practice'} text="Process a lecture, then open its quiz to check your understanding." action="Explore lectures" to="/lectures" />}</QueryState></>;
}
function Player({
  quiz
}) {
  const [answers, setAnswers] = useState(Array(quiz.questions.length).fill(-1));
  const [index, setIndex] = useState(0);
  const [marked, setMarked] = useState([]);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const started = useRef(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const navigate = useNavigate();
  const cache = useQueryClient();
  const toast = useToast();
  useEffect(() => {
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - started.current) / 1000)), 1000);
    const warn = e => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      clearInterval(timer);
      window.removeEventListener('beforeunload', warn);
    };
  }, []);
  const question = quiz.questions[index];
  const answered = answers.filter(a => a >= 0).length;
  async function submit() {
    setBusy(true);
    try {
      const result = await post(`/quizzes/${quiz._id}/submit`, {
        answers,
        duration: Math.min(86400, elapsed)
      });
      cache.invalidateQueries();
      navigate(`/attempts/${result._id}`, {
        replace: true
      });
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }
  return <><PageHeader eyebrow="FOCUS MODE" title="You know more than you think." text="Take your time. Every answer is a chance to learn."><span className="badge">{time(elapsed)}</span></PageHeader><div className="quiz-layout"><div className="panel question-panel"><div className="question-meta"><span>QUESTION {index + 1} OF {quiz.questions.length}</span><button className={marked.includes(index) ? 'marked' : ''} onClick={() => setMarked(v => v.includes(index) ? v.filter(i => i !== index) : [...v, index])}><Flag size={16} /> {marked.includes(index) ? 'Marked for review' : 'Mark for review'}</button></div><progress value={answered} max={quiz.questions.length} /><h2>{question.question}</h2><fieldset className="answer-options"><legend className="sr-only">Select one answer</legend>{question.options.map((option, i) => <label className={answers[index] === i ? 'selected' : ''} key={i}><input type="radio" name={`question-${index}`} checked={answers[index] === i} onChange={() => setAnswers(a => a.map((v, j) => j === index ? i : v))} /><span className="option-letter">{'ABCD'[i]}</span><span>{option}</span>{answers[index] === i && <CheckCircle2 size={19} />}</label>)}</fieldset><div className="form-actions"><Button variant="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</Button>{index < quiz.questions.length - 1 ? <Button onClick={() => setIndex(index + 1)}>Next question</Button> : <Button onClick={() => setConfirming(true)}>Review and submit</Button>}</div></div><aside className="panel padded"><h3>Your questions</h3><p>{answered} of {quiz.questions.length} answered</p><div className="question-map">{quiz.questions.map((_, i) => <button className={`${i === index ? 'current' : ''} ${answers[i] >= 0 ? 'answered' : ''} ${marked.includes(i) ? 'marked' : ''}`} key={i} onClick={() => setIndex(i)} aria-label={`Question ${i + 1}${marked.includes(i) ? ', marked for review' : ''}`}>{i + 1}</button>)}</div><Button variant="secondary" className="full" onClick={() => setConfirming(true)}>Submit quiz</Button><p className="muted">Answers and explanations appear after you submit.</p></aside></div>{confirming && <Modal title="Ready to see how you did?" onClose={() => setConfirming(false)}><p>You answered {answered} of {quiz.questions.length} questions. {quiz.questions.length - answered > 0 && 'Unanswered questions count as incorrect.'}</p>{marked.length > 0 && <p>{marked.length} questions are marked for review.</p>}<div className="form-actions"><Button variant="secondary" onClick={() => setConfirming(false)}>Keep reviewing</Button><Button busy={busy} onClick={submit}>Submit answers</Button></div></Modal>}</>;
}
export function QuizPlayer() {
  const {
    id
  } = useParams();
  const query = useQuery({
    queryKey: ['quiz-player', id],
    queryFn: () => get(`/quizzes/${id}`)
  });
  return <QueryState query={query}>{quiz => <Player key={id} quiz={quiz} />}</QueryState>;
}
export function QuizResult() {
  const {
    id
  } = useParams();
  const query = useQuery({
    queryKey: ['attempt', id],
    queryFn: () => get(`/attempts/${id}`)
  });
  return <QueryState query={query}>{a => <><PageHeader eyebrow="PRACTICE COMPLETE" title="Every attempt is a step forward." text={a.lecture?.title} /><div className="result-hero"><span className="trophy-icon"><Trophy size={34} /></span><div><span className="eyebrow">YOUR SCORE</span><h2>{a.percentage}<span>%</span></h2><p>{a.percentage >= 80 ? 'A strong understanding. Keep it fresh.' : 'You’ve found your next learning opportunity.'}</p></div><div className="result-stats"><span><strong>{a.score}</strong> Correct</span><span><strong>{a.quiz.questions.length - a.score}</strong> To revisit</span><span><strong>{time(a.duration)}</strong> Time taken</span></div><Link className="btn primary" to={`/quizzes/${a.quiz._id}`}>Practice again</Link></div><div className="section-heading"><h2>Let’s connect the answers.</h2><Link to="/progress">View progress</Link></div>{a.quiz.questions.map((q, i) => <article key={i} className="panel answer-review"><div className="answer-review-title">{a.answers[i] === q.correctAnswer ? <CheckCircle2 className="success-text" /> : <XCircle className="error-text" />}<h3>{i + 1}. {q.question}</h3></div><p>Your answer: <strong>{a.answers[i] < 0 ? 'Not answered' : q.options[a.answers[i]]}</strong></p>{a.answers[i] !== q.correctAnswer && <p className="success-text">Correct answer: {q.options[q.correctAnswer]}</p>}<div className="explanation"><strong>Why this is correct</strong><p>{q.explanation}</p></div><Link to={`/lectures/${a.lecture._id}?t=${q.sourceTimestamp}`} className="source-link">Review in lecture · {time(q.sourceTimestamp)}</Link></article>)}</>}</QueryState>;
}
