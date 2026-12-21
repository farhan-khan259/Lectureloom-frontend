import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Video, Clock3, ClipboardCheck, Plus, Layers, TrendingUp, Sparkles } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip } from 'recharts';
import { get } from '../api/client';
import { useAuth } from '../store/Auth';
import { PageHeader, QueryState, Empty } from '../components/UI';
import LectureList from '../components/LectureList';
export default function Dashboard() {
  const {
    user
  } = useAuth();
  const query = useQuery({
    queryKey: ['progress'],
    queryFn: () => get('/progress')
  });
  const lectures = useQuery({
    queryKey: ['lectures'],
    queryFn: () => get('/lectures'),
    refetchInterval: 8000
  });
  const courses = useQuery({
    queryKey: ['courses'],
    queryFn: () => get('/courses')
  });
  const hour = new Date().getHours();
  return <><PageHeader eyebrow="YOUR LEARNING, IN FOCUS" title={`Good ${hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'}, ${user.fullName.split(' ')[0]}.`} text="A little progress today. A lot more clarity tomorrow."><Link className="btn primary" to="/upload"><Plus size={18} /> Upload lecture</Link></PageHeader><div className="welcome-banner"><div><span className="banner-label"><Sparkles size={15} /> MAKE ROOM FOR UNDERSTANDING</span><h2>Less replaying.<br />More <em>“I get it.”</em></h2><p>Your recordings, notes and practice—all connected.</p><Link className="btn white" to="/lectures">Explore your lectures</Link></div><div className="banner-orbit" aria-hidden="true"><div className="orbit one" /><div className="orbit two" /><div className="orbit-core"><BookOpen size={42} /></div><span className="orbit-chip notes"><BookOpen size={16} /> Understand</span><span className="orbit-chip quiz"><ClipboardCheck size={16} /> Practice</span><span className="orbit-chip cards"><Layers size={16} /> Remember</span></div></div><QueryState query={query}>{data => <><div className="stat-grid">{[[BookOpen, data.totalCourses, 'Courses'], [Video, data.totalLectures, 'Lectures'], [Clock3, data.hoursProcessed, 'Hours processed'], [ClipboardCheck, data.quizzesCompleted, 'Quizzes completed'], [TrendingUp, `${data.averageScore}%`, 'Average score'], [Layers, data.flashcardsStudied, 'Cards studied']].map(([Icon, value, label]) => <div className="stat-card" key={label}><Icon size={19} /><strong>{value}</strong><span>{label}</span></div>)}</div><div className="dashboard-columns"><section className="panel"><div className="section-heading"><div><h2>Recent lectures</h2><p>Pick up a thought where you left off.</p></div><Link to="/lectures">View all</Link></div><QueryState query={lectures}>{items => <LectureList lectures={items.slice(0, 5)} />}</QueryState></section><section className="panel activity-panel"><div className="section-heading"><div><h2>Your study rhythm</h2><p>Minutes spent learning · last 7 days</p></div></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.activity}><XAxis dataKey="date" tickFormatter={d => new Date(d).toLocaleDateString(undefined, {
                    weekday: 'short'
                  })} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="minutes" fill="var(--primary)" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div><div className="activity-total"><strong>{Math.round(data.totalStudyTime / 60)} min</strong><span>total focused study</span></div></section></div><div className="dashboard-columns"><section><div className="section-heading"><div><h2>Your courses</h2><p>A home for every subject.</p></div><Link to="/courses">Manage courses</Link></div><QueryState query={courses}>{items => items.length ? <div className="course-mini-grid">{items.slice(0, 3).map(c => <Link className="course-mini" to={`/courses/${c._id}`} key={c._id}><span className="course-symbol" style={{
                    color: c.color
                  }}><BookOpen /></span><strong>{c.name}</strong><small>{c.code || 'Your course'} · {c.lectureCount} lectures</small></Link>)}</div> : <Empty title="Make space for your subjects" text="Create a course to organize your recordings." action="Create a course" to="/courses/new" />}</QueryState></section><section className="revision-panel"><span className="eyebrow">A SECOND LOOK</span><h2>Make the tricky bits click.</h2>{data.weakTopics.length ? data.weakTopics.map((w, i) => <Link className="revision-item" key={i} to={`/lectures/${w.lecture}`}><span>{w.title}</span><strong>{w.score}%</strong></Link>) : <p>After your first quiz, lectures that need another look will appear here.</p>}{lectures.data?.some(l => l.lastOpened) && <Link className="btn secondary" to={`/lectures/${[...lectures.data].filter(l => l.lastOpened).sort((a, b) => new Date(b.lastOpened) - new Date(a.lastOpened))[0]._id}`}>Continue studying</Link>}</section></div></>}</QueryState></>;
}
