import { Link } from 'react-router-dom';
import { AudioLines, Play } from 'lucide-react';
import { Badge, Empty, date, time } from './UI';
export default function LectureList({
  lectures
}) {
  if (!lectures.length) return <Empty title="Your next idea starts here" text="Upload your first lecture to generate notes and quizzes." action="Upload a lecture" to="/upload" />;
  return <div className="lecture-list">{lectures.map(l => <Link key={l._id} to={`/lectures/${l._id}`} className="lecture-row"><span className="lecture-icon" style={{
        '--course-color': l.course?.color || '#6554d9'
      }}><AudioLines size={23} /></span><div className="lecture-description"><strong>{l.title}</strong><small>{l.course?.name || 'Lecture'} · {date(l.createdAt)}</small></div><span className="duration">{l.duration ? time(l.duration) : '—'}</span><Badge status={l.processingStatus} /><span className="row-play"><Play size={16} /></span></Link>)}</div>;
}
