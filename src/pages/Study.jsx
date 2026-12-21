import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, Clock3, Video, ClipboardCheck, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts';
import { get } from '../api/client';
import { PageHeader, QueryState, Empty, time, date } from '../components/UI';
import FlashcardDeck from '../components/FlashcardDeck';
export function Flashcards() {
  const query = useQuery({
    queryKey: ['flashcards'],
    queryFn: () => get('/flashcards')
  });
  const [filter, setFilter] = useState('');
  const [reviewOnly, setReviewOnly] = useState(false);
  return <><PageHeader eyebrow="SMALL STEPS, STRONGER MEMORY" title="Give your knowledge a little practice." text="Think of the answer before you flip. That’s where the learning happens." /><QueryState query={query}>{cards => <><div className="toolbar"><select aria-label="Filter lecture" value={filter} onChange={e => setFilter(e.target.value)}><option value="">All lectures</option>{[...new Map(cards.map(c => [c.lecture?._id, c.lecture])).values()].filter(Boolean).map(l => <option key={l._id} value={l._id}>{l.title}</option>)}</select><label className="checkbox-label"><input type="checkbox" checked={reviewOnly} onChange={e => setReviewOnly(e.target.checked)} /> Still learning</label><span className="muted">{cards.filter(c => c.known).length} cards known</span></div><FlashcardDeck key={`${filter}-${reviewOnly}`} cards={cards.filter(c => (!filter || c.lecture?._id === filter) && (!reviewOnly || !c.known))} onReview={query.refetch} /></>}</QueryState></>;
}
export function Progress() {
  const query = useQuery({
    queryKey: ['progress'],
    queryFn: () => get('/progress')
  });
  return <><PageHeader eyebrow="THE BIGGER PICTURE" title="Look how far you’re coming." text="Your learning, measured in understanding—not just hours." /><QueryState query={query}>{p => <><div className="stat-grid progress-stats">{[[Clock3, `${Math.round(p.totalStudyTime / 60)} min`, 'Study time'], [Video, p.lecturesReviewed, 'Lectures reviewed'], [ClipboardCheck, p.quizzesCompleted, 'Quizzes taken'], [TrendingUp, `${p.averageScore}%`, 'Average score']].map(([Icon, value, label]) => <div className="stat-card" key={label}><Icon /><strong>{value}</strong><span>{label}</span></div>)}</div><div className="analytics-grid"><section className="panel padded"><h2>Understanding over time</h2><p>Quiz scores · best score {p.bestScore}%</p><div className="chart tall">{p.performance.length ? <ResponsiveContainer width="100%" height="100%"><LineChart data={p.performance}><CartesianGrid vertical={false} stroke="var(--border)" /><XAxis dataKey="date" /><YAxis domain={[0, 100]} /><Tooltip /><Line type="monotone" dataKey="score" stroke="var(--primary)" strokeWidth={3} /></LineChart></ResponsiveContainer> : <Empty title="Your first score starts the story" text="Complete a quiz to see your performance here." />}</div></section><section className="panel padded"><h2>Your study rhythm</h2><p>Minutes of focused study this week</p><div className="chart tall"><ResponsiveContainer width="100%" height="100%"><BarChart data={p.activity}><XAxis dataKey="date" tickFormatter={d => new Date(d).toLocaleDateString(undefined, {
                    weekday: 'short'
                  })} /><YAxis /><Tooltip /><Bar dataKey="minutes" fill="var(--primary)" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></section><section className="panel padded"><h2>Course performance</h2>{p.coursePerformance.map(c => <div className="course-performance" key={c.name}><div><span>{c.name}</span><strong>{c.score}%</strong></div><progress value={c.score} max={100} /></div>)}{!p.coursePerformance.length && <p>Create your first course to get started.</p>}</section><section className="panel padded"><h2>Worth another look</h2>{p.weakTopics.length ? p.weakTopics.map((w, i) => <Link className="result-row" to={`/lectures/${w.lecture}`} key={i}>{w.title}<strong>{w.score}%</strong></Link>) : <p>No low-scoring quiz attempts to revisit yet.</p>}</section></div><section className="panel padded"><h2>Recent attempts</h2>{p.attempts.length ? p.attempts.map(a => <Link className="result-row" to={`/attempts/${a._id}`} key={a._id}><div><strong>{a.lecture?.title || 'Lecture quiz'}</strong><small>{date(a.submittedAt)} · {time(a.duration)}</small></div><strong>{a.percentage}%</strong></Link>) : <p>Your quiz history will appear here.</p>}</section></>}</QueryState></>;
}
export function GlobalSearch() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const [input, setInput] = useState(q);
  const query = useQuery({
    queryKey: ['search', q],
    queryFn: () => get(`/search?q=${encodeURIComponent(q)}`),
    enabled: q.length >= 2
  });
  return <><PageHeader eyebrow="FIND THE CONNECTION" title="That idea you’re looking for." text="Search courses, recordings, notes and every spoken word." /><form className="global-search-form" onSubmit={e => {
      e.preventDefault();
      setParams({
        q: input
      });
    }}><Search /><input aria-label="Search all study material" value={input} onChange={e => setInput(e.target.value)} placeholder="What would you like to understand?" minLength={2} maxLength={120} required /><button className="btn primary">Search</button></form>{q.length >= 2 ? <QueryState query={query}>{results => results.length ? <div className="search-results">{results.map((r, i) => <Link className="panel search-result" to={r.url} key={i}><div><span className="badge">{r.type}</span>{r.timestamp !== undefined && <time>{time(r.timestamp)}</time>}</div><h3>{r.title}</h3><p>{r.text?.slice(0, 400)}</p></Link>)}</div> : <Empty title="No matches this time" text="Try a shorter phrase or a different keyword." />}</QueryState> : <Empty title="All your learning, one search away" text="Enter at least two characters to find a course, concept or transcript passage." />}</>;
}
