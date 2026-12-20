import { useState, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { UploadCloud, FileAudio, Check, X, ShieldCheck } from 'lucide-react';
import { get, post, errorMessage } from '../api/client';
import { useAuth } from '../store/Auth';
import { PageHeader, Button, Field, useToast, Empty, QueryState } from '../components/UI';
export default function Upload() {
  const [params] = useSearchParams();
  const {
    user
  } = useAuth();
  const navigate = useNavigate();
  const cache = useQueryClient();
  const toast = useToast();
  const [file, setFile] = useState(null);
  const [drag, setDrag] = useState(false);
  const [percent, setPercent] = useState(null);
  const [error, setError] = useState('');
  const input = useRef();
  const courses = useQuery({
    queryKey: ['courses'],
    queryFn: () => get('/courses')
  });
  function select(file) {
    if (!file) return;
    if (!/\.(mp4|mov|webm|mp3|wav|m4a)$/i.test(file.name)) return setError('Choose an MP4, MOV, WebM, MP3, WAV or M4A file.');
    if (file.size > 524288000) return setError('Choose a recording smaller than 500 MB.');
    setError('');
    setFile(file);
  }
  async function submit(e) {
    e.preventDefault();
    if (!file) return setError('Choose your lecture recording first.');
    const body = new FormData(e.currentTarget);
    body.append('media', file);
    setPercent(0);
    setError('');
    try {
      const lecture = await post('/lectures', body, {
        timeout: 0,
        onUploadProgress: e => setPercent(Math.round(e.loaded / (e.total || file.size) * 100))
      });
      cache.invalidateQueries();
      toast('Lecture uploaded. Processing will continue in the background.');
      navigate(`/lectures/${lecture._id}/processing`);
    } catch (err) {
      setError(errorMessage(err));
      setPercent(null);
    }
  }
  return <><PageHeader eyebrow="FROM RECORDING TO UNDERSTANDING" title="Bring your next lecture." text="We’ll turn it into a study space you can come back to." /><QueryState query={courses}>{items => !items.length ? <Empty title="Create a course first" text="Your lecture needs a home. It only takes a moment." action="Create course" to="/courses/new" /> : <form className="upload-layout" onSubmit={submit}><div className="panel padded"><div className={`dropzone ${drag ? 'dragging' : ''}`} onDragOver={e => {
            e.preventDefault();
            setDrag(true);
          }} onDragLeave={() => setDrag(false)} onDrop={e => {
            e.preventDefault();
            setDrag(false);
            if (percent === null) select(e.dataTransfer.files[0]);
          }}><input ref={input} type="file" accept=".mp4,.mov,.webm,.mp3,.wav,.m4a" hidden onChange={e => select(e.target.files[0])} />{file ? <><FileAudio size={38} /><h3>{file.name}</h3><p>{(file.size / 1048576).toFixed(1)} MB · {file.type || 'Media recording'}</p><Button type="button" variant="secondary" disabled={percent !== null} onClick={() => setFile(null)}><X size={15} /> Remove file</Button></> : <><span className="upload-icon"><UploadCloud size={32} /></span><h3>Drop your lecture here</h3><p>or choose a recording from your device</p><Button type="button" onClick={() => input.current.click()}>Browse files</Button><small>MP4, MOV, WebM, MP3, WAV, M4A · up to 500 MB</small></>}</div><div className="form-grid"><Field label="Lecture title"><input name="title" required minLength={2} maxLength={180} placeholder="e.g. Introduction to Process Management" /></Field><Field label="Course"><select name="course" defaultValue={params.get('course') || items[0]._id}>{items.map(c => <option value={c._id} key={c._id}>{c.name}</option>)}</select></Field><Field label="Topic (optional)"><input name="topic" maxLength={180} placeholder="e.g. Processes and threads" /></Field><Field label="Recording language"><select name="language" defaultValue={user.preferences?.language || 'auto'}><option value="auto">Detect automatically</option><option value="en">English</option><option value="ur">Urdu</option><option value="hi">Hindi</option><option value="ar">Arabic</option><option value="es">Spanish</option></select></Field></div><Field label="Description (optional)"><textarea name="description" rows={3} maxLength={3000} placeholder="Anything you’d like to remember about this lecture." /></Field>{error && <div className="error-box" role="alert">{error}</div>}{percent !== null && <div className="upload-progress"><div><strong>{percent < 100 ? 'Uploading recording' : 'Saving your recording…'}</strong><span>{percent}%</span></div><progress value={percent} max="100" /></div>}<div className="form-actions"><Link className="btn secondary" to="/lectures">Cancel</Link><Button busy={percent !== null}><UploadCloud size={17} /> Upload and process</Button></div></div><aside><div className="panel padded"><span className="eyebrow">YOUR STUDY TOOLKIT</span><h2>One upload. More ways to learn.</h2><ul className="check-list">{['Timestamped transcript', 'Structured study notes', 'Topics and key takeaways', 'Practice quiz', 'Revision flashcards'].map(t => <li key={t}><Check size={17} />{t}</li>)}</ul><Field label="Quiz questions"><select name="quizSize" defaultValue="5">{[5, 10, 15, 20].map(n => <option key={n}>{n}</option>)}</select></Field><Field label="Difficulty"><select name="difficulty" defaultValue="mixed">{['mixed', 'easy', 'medium', 'hard'].map(d => <option key={d}>{d}</option>)}</select></Field></div><div className="upload-note"><ShieldCheck size={22} /><p>Your recording is accessible only to your account and system administrators. Upload material you have permission to use.</p></div></aside></form>}</QueryState></>;
}
