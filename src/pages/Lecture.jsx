import { useState, useRef, useEffect } from 'react';
import { Link, useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AudioLines, Clock3, Languages, Trash2, Play, Pause, RotateCcw } from 'lucide-react';
import { get, post, remove, mediaUrl, errorMessage } from '../api/client';
import { useAuth } from '../store/Auth';
import { PageHeader, QueryState, Tabs, Button, Badge, time, useToast } from '../components/UI';
import Transcript from '../components/Transcript';
import Notes from '../components/Notes';
import FlashcardDeck from '../components/FlashcardDeck';
function StudySpace({
  lecture
}) {
  const id = lecture._id;
  const {
    user
  } = useAuth();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const cache = useQueryClient();
  const toast = useToast();
  const player = useRef();
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [playerError, setPlayerError] = useState('');
  const [tab, setTab] = useState(params.get('tab') || 'overview');
  const [size, setSize] = useState(5);
  const [difficulty, setDifficulty] = useState('mixed');
  const transcript = useQuery({
    queryKey: ['transcript', id],
    queryFn: () => get(`/lectures/${id}/transcript`)
  });
  const notes = useQuery({
    queryKey: ['notes', id],
    queryFn: () => get(`/lectures/${id}/notes`)
  });
  const quiz = useQuery({
    queryKey: ['quiz', id],
    queryFn: () => get(`/lectures/${id}/quiz`)
  });
  const cards = useQuery({
    queryKey: ['cards', id],
    queryFn: () => get(`/lectures/${id}/flashcards`)
  });
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') post(`/lectures/${id}/study`, {
        seconds: 30
      }).then(() => cache.invalidateQueries({
        queryKey: ['progress']
      })).catch(() => {});
    }, 30000);
    return () => clearInterval(timer);
  }, [id, cache]);
  useEffect(() => {
    setTab(params.get('tab') || 'overview');
    const timestamp = Number(params.get('t'));
    if (player.current && Number.isFinite(timestamp) && timestamp >= 0) {
      player.current.currentTime = timestamp;
      setCurrent(timestamp);
    }
  }, [params]);
  function seek(seconds) {
    if (player.current) {
      player.current.currentTime = seconds;
      setCurrent(seconds);
      player.current.play().catch(() => {});
    }
  }
  async function regenerate(kind) {
    try {
      await post(`/lectures/${id}/${kind === 'notes' ? 'notes/regenerate' : 'quiz/generate'}`, {
        quizSize: Number(size),
        difficulty
      });
      // A completed job may still be cached under this key. Remove it before
      // opening Processing so the page polls the newly queued regeneration
      // rather than immediately redirecting on stale `completed` state.
      cache.removeQueries({
        queryKey: ['status', id]
      });
      cache.invalidateQueries();
      navigate(`/lectures/${id}/processing`);
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  }
  return <><Link className="breadcrumb" to={`/courses/${lecture.course._id}`}>{lecture.course.name} / Lecture workspace</Link><PageHeader title={lecture.title} text={lecture.topic}><Badge status={lecture.processingStatus} /><Button variant="ghost" onClick={async () => {
        if (confirm('Permanently delete this recording and all its study material?')) {
          try {
            await remove(`/lectures/${id}`);
            cache.invalidateQueries();
            navigate('/lectures');
          } catch (e) {
            toast(errorMessage(e), 'error');
          }
        }
      }}><Trash2 size={17} /> Delete</Button></PageHeader><div className="learning-grid"><section className="player-panel"><div className={`media-stage ${lecture.file.mime.startsWith('audio') ? 'audio-stage' : ''}`}>{lecture.file.mime.startsWith('audio') && <div className="audio-art"><AudioLines size={56} /><span>LISTEN. CONNECT. UNDERSTAND.</span></div>}<video ref={player} controls playsInline preload="metadata" src={mediaUrl(id)} onLoadedMetadata={() => {
            player.current.playbackRate = user.preferences?.speed || 1;
            const t = Number(params.get('t'));
            if (t > 0) seek(t);
          }} onTimeUpdate={e => setCurrent(e.currentTarget.currentTime)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setPlayerError('This browser could not play the recording. Try MP4 with H.264/AAC or MP3 audio.')} aria-label="Lecture recording" /></div>{playerError && <div className="error-box">{playerError}</div>}<div className="player-controls"><button className="icon-button" aria-label={playing ? 'Pause' : 'Play'} onClick={() => playing ? player.current.pause() : player.current.play().catch(() => toast('Playback is unavailable.', 'error'))}>{playing ? <Pause size={19} /> : <Play size={19} />}</button><button className="icon-button" aria-label="Back 10 seconds" onClick={() => seek(Math.max(0, current - 10))}><RotateCcw size={18} /></button><span>{time(current)} / {time(lecture.duration)}</span><select aria-label="Playback speed" defaultValue={user.preferences?.speed || 1} onChange={e => {
            player.current.playbackRate = Number(e.target.value);
          }}>{[0.5, 0.75, 1, 1.25, 1.5, 2].map(s => <option key={s} value={s}>{s}×</option>)}</select></div><div className="player-caption"><span><Clock3 size={15} /> {time(lecture.duration)}</span><span><Languages size={15} /> {lecture.language?.toUpperCase()}</span><span>Click a transcript passage to jump to it.</span></div></section><QueryState query={transcript}>{data => <Transcript segments={data.segments} currentTime={current} seek={seek} downloadUrl={`${mediaUrl(id).replace(/\/media$/, '')}/transcript/download`} defaultAutoScroll={user.preferences?.autoScroll} />}</QueryState></div><Tabs items={['overview', 'notes', 'topics', 'quiz', 'flashcards']} value={tab} onChange={value => {
      setTab(value);
      setParams({
        tab: value
      }, {
        replace: true
      });
    }} /><div className="panel learning-content">{tab === 'overview' && <QueryState query={notes}>{n => <div className="overview-grid"><div><span className="eyebrow">THE BIG PICTURE</span><h2>A clearer view of the lecture.</h2><p>{n?.summary || 'No summary is available yet.'}</p>{lecture.description && <p>{lecture.description}</p>}<div className="overview-metrics"><span>{quiz.data?.questions.length || 0} practice questions</span><span>{cards.data?.length || 0} flashcards</span><span>{Math.max(1, Math.ceil((n?.summary?.split(/\s+/).length || 0) / 200))} min overview</span></div></div><aside className="takeaways"><span className="eyebrow">TAKE THIS WITH YOU</span><h3>Key takeaways</h3><ul>{n?.takeaways?.map((t, i) => <li key={i}>{t}</li>)}</ul></aside></div>}</QueryState>}{tab === 'notes' && <QueryState query={notes}>{n => <Notes notes={n} seek={seek} regenerate={() => regenerate('notes')} />}</QueryState>}{tab === 'topics' && <div className="topic-list">{lecture.topics.map((t, i) => <button key={i} onClick={() => seek(t.start)}><span>{String(i + 1).padStart(2, '0')}</span><strong>{t.title}</strong><time>{time(t.start)} – {time(t.end)}</time><Play size={18} /></button>)}</div>}{tab === 'quiz' && <QueryState query={quiz}>{q => <div className="quiz-intro"><span className="eyebrow">PUT YOUR UNDERSTANDING TO WORK</span><h2>Ready to see what stuck?</h2><p>Practice questions grounded in this lecture. Review explanations and return to the source after submitting.</p>{q && <Link className="btn primary" to={`/quizzes/${q._id}`}>Start {q.questions.length}-question quiz</Link>}<div className="quiz-config"><select aria-label="Number of questions" value={size} onChange={e => setSize(e.target.value)}>{[5, 10, 15, 20].map(n => <option value={n} key={n}>{n} questions</option>)}</select><select aria-label="Quiz difficulty" value={difficulty} onChange={e => setDifficulty(e.target.value)}>{['mixed', 'easy', 'medium', 'hard'].map(d => <option key={d}>{d}</option>)}</select><Button variant="secondary" onClick={() => regenerate('quiz')}>Generate new quiz</Button></div></div>}</QueryState>}{tab === 'flashcards' && <QueryState query={cards}>{items => <FlashcardDeck cards={items} seek={seek} onReview={() => {
          cards.refetch();
          cache.invalidateQueries({
            queryKey: ['progress']
          });
        }} />}</QueryState>}</div></>;
}
export default function Lecture() {
  const {
    id
  } = useParams();
  const query = useQuery({
    queryKey: ['lecture', id],
    queryFn: () => get(`/lectures/${id}`)
  });
  return <QueryState query={query}>{lecture => lecture.processingStatus !== 'completed' ? <div className="panel padded"><PageHeader title={lecture.title} text="Your recording is saved. Open processing to follow its progress or retry a failed job." /><Badge status={lecture.processingStatus} /><p><Link className="btn primary" to={`/lectures/${id}/processing`}>View processing</Link></p></div> : <StudySpace key={id} lecture={lecture} />}</QueryState>;
}
