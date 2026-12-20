import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { get, post, put, remove, errorMessage } from '../api/client';
import { PageHeader, QueryState, Empty, Field, Button, Tabs, useToast } from '../components/UI';
import LectureList from '../components/LectureList';
export function Courses() {
  const [search, setSearch] = useState('');
  const [semester, setSemester] = useState('');
  const query = useQuery({
    queryKey: ['courses'],
    queryFn: () => get('/courses')
  });
  return <><PageHeader eyebrow="YOUR SUBJECTS" title="A home for every idea." text="Keep your lectures and learning organized by course."><Link className="btn primary" to="/courses/new"><Plus size={18} /> Create course</Link></PageHeader><div className="toolbar"><div className="search-field"><Search size={18} /><input placeholder="Search courses…" aria-label="Search courses" value={search} onChange={e => setSearch(e.target.value)} /></div><select aria-label="Filter semester" value={semester} onChange={e => setSemester(e.target.value)}><option value="">All semesters</option>{[...new Set(query.data?.map(c => c.semester).filter(Boolean))].map(s => <option key={s}>{s}</option>)}</select></div><QueryState query={query}>{items => {
        const filtered = items.filter(c => `${c.name} ${c.code}`.toLowerCase().includes(search.toLowerCase()) && (!semester || c.semester === semester));
        return filtered.length ? <div className="course-grid">{filtered.map(c => <Link className="course-card" key={c._id} to={`/courses/${c._id}`} style={{
            '--course-color': c.color
          }}><div className="course-card-top"><span className="course-symbol"><BookOpen /></span><span>{c.code || 'COURSE'}</span></div><h2>{c.name}</h2><p>{c.description || 'Your lectures, notes and practice in one place.'}</p><div className="course-card-bottom"><span>{c.lectureCount} lectures</span><span>{c.semester || 'Self-paced'}</span></div></Link>)}</div> : <Empty title={search || semester ? 'No matching courses' : 'You haven’t created a course yet.'} text="Give your recordings a place to belong." action="Create your first course" to="/courses/new" />;
      }}</QueryState></>;
}
const schema = z.object({
  name: z.string().min(2).max(120),
  code: z.string().max(30),
  instructor: z.string().max(120),
  description: z.string().max(3000),
  semester: z.string().max(60),
  color: z.string()
});
function CourseForm({
  existing
}) {
  const navigate = useNavigate();
  const cache = useQueryClient();
  const toast = useToast();
  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting
    }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: existing || {
      name: '',
      code: '',
      instructor: '',
      description: '',
      semester: '',
      color: '#6554d9'
    }
  });
  async function submit(data) {
    try {
      const course = existing ? await put(`/courses/${existing._id}`, data) : await post('/courses', data);
      cache.invalidateQueries();
      toast(existing ? 'Course updated.' : 'Your course is ready.');
      navigate(`/courses/${course._id}`);
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  }
  return <form className="panel form-panel" onSubmit={handleSubmit(submit)}><div className="form-grid">{[['name', 'Course name', 'e.g. Operating Systems'], ['code', 'Course code', 'e.g. CS-301'], ['instructor', 'Instructor (optional)', 'Instructor name'], ['semester', 'Semester (optional)', 'e.g. Fall 2026']].map(([key, label, placeholder]) => <Field key={key} label={label} error={errors[key]}><input {...register(key)} placeholder={placeholder} /></Field>)}</div><Field label="Description"><textarea {...register('description')} rows={4} placeholder="What will you be learning?" /></Field><Field label="Course color"><input type="color" {...register('color')} /></Field><div className="form-actions"><Link className="btn secondary" to="/courses">Cancel</Link><Button busy={isSubmitting}>{existing ? 'Save changes' : 'Create course'}</Button></div></form>;
}
export function CourseEditor() {
  const {
    id
  } = useParams();
  const query = useQuery({
    queryKey: ['course', id],
    queryFn: () => get(`/courses/${id}`),
    enabled: !!id
  });
  return <><PageHeader title={id ? 'Edit your course' : 'A new chapter starts here.'} text="Add a few details. Bring the lectures whenever you’re ready." />{id ? <QueryState query={query}>{course => <CourseForm existing={course} />}</QueryState> : <CourseForm />}</>;
}
export function CourseDetail() {
  const {
    id
  } = useParams();
  const [tab, setTab] = useState('Lectures');
  const navigate = useNavigate();
  const toast = useToast();
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ['course', id],
    queryFn: () => get(`/courses/${id}`)
  });
  const lectures = useQuery({
    queryKey: ['lectures', id],
    queryFn: () => get(`/lectures?course=${id}`)
  });
  const progress = useQuery({
    queryKey: ['progress', id],
    queryFn: () => get(`/progress/course/${id}`)
  });
  return <QueryState query={query}>{c => <><Link className="breadcrumb" to="/courses">Courses / {c.code || c.name}</Link><PageHeader eyebrow={c.semester} title={c.name} text={c.description}><Link className="btn secondary" to={`/courses/${id}/edit`}><Pencil size={16} /> Edit</Link><Button variant="danger" onClick={async () => {
          if (confirm('Delete this course and all its lectures, media and attempts? This cannot be undone.')) {
            try {
              await remove(`/courses/${id}`);
              cache.invalidateQueries();
              navigate('/courses');
            } catch (e) {
              toast(errorMessage(e), 'error');
            }
          }
        }}><Trash2 size={16} /> Delete</Button><Link className="btn primary" to={`/upload?course=${id}`}>Upload lecture</Link></PageHeader><div className="course-summary"><span>{lectures.data?.length || 0} lectures</span><span>{progress.data?.quizzesCompleted || 0} quizzes taken</span><span>{progress.data?.averageScore || 0}% average score</span>{c.instructor && <span>{c.instructor}</span>}</div><Tabs items={['Lectures', 'Notes', 'Quizzes', 'Flashcards', 'Progress']} value={tab} onChange={setTab} />{tab === 'Lectures' ? <QueryState query={lectures}>{items => <div className="panel"><LectureList lectures={items} /></div>}</QueryState> : tab === 'Progress' ? <QueryState query={progress}>{p => <div className="panel padded"><h2>{p.lecturesReviewed} lectures reviewed</h2><p>{Math.round(p.totalStudyTime / 60)} minutes studied · Best quiz score: {p.bestScore}%</p>{p.attempts.map(a => <Link className="result-row" to={`/attempts/${a._id}`} key={a._id}>{a.lecture?.title}<strong>{a.percentage}%</strong></Link>)}</div>}</QueryState> : <div className="panel padded">{lectures.data?.filter(l => l.processingStatus === 'completed').length ? lectures.data.filter(l => l.processingStatus === 'completed').map(l => <Link className="result-row" key={l._id} to={`/lectures/${l._id}?tab=${tab.toLowerCase() === 'quizzes' ? 'quiz' : tab.toLowerCase()}`}>{l.title}<span>Open {tab.toLowerCase()}</span></Link>) : <Empty title="Study material is on its way" text="Complete processing of your first lecture to see material here." />}</div>}</>}</QueryState>;
}
