import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, BookOpen, UploadCloud } from 'lucide-react';
import { get, put, post, api, remove, errorMessage } from '../api/client';
import { useAuth } from '../store/Auth';
import { PageHeader, Button, Field, useToast, QueryState, Badge, ThemeToggle } from '../components/UI';

function ProfilePicture({
  user,
  setUser
}) {
  const toast = useToast();
  const input = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function chooseFile(event) {
    const selected = event.currentTarget.files?.[0];
    if (!selected) {
      setFile(null);
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      toast('Choose a JPG, PNG, or WebP image.', 'error');
      event.currentTarget.value = '';
      setFile(null);
      return;
    }
    if (selected.size > 2 * 1024 * 1024) {
      toast('Profile pictures must be 2 MB or smaller.', 'error');
      event.currentTarget.value = '';
      setFile(null);
      return;
    }
    setFile(selected);
  }
  async function upload() {
    if (!file) return;
    setBusy(true);
    const form = new FormData();
    form.append('profileImage', file);
    try {
      setUser(await post('/auth/me/profile-image', form));
      setFile(null);
      if (input.current) input.current.value = '';
      toast('Your profile picture has been updated.');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }
  async function removePicture() {
    setBusy(true);
    try {
      setUser(await remove('/auth/me/profile-image'));
      setFile(null);
      if (input.current) input.current.value = '';
      toast('Your profile picture has been removed.');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }
  return <div className="profile-picture-control">
    <span className="avatar profile-picture-preview">{preview || user.profileImage ? <img src={preview || user.profileImage} alt="" /> : user.fullName.trim().slice(0, 1)}</span>
    <div className="profile-picture-fields">
      <Field label="Profile picture">
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} />
      </Field>
      <p className="profile-picture-help">JPG, PNG, or WebP · up to 2 MB. Your picture is saved to your account.</p>
      <div className="profile-picture-actions">
        <Button type="button" busy={busy} disabled={!file} onClick={upload}>Upload picture</Button>
        {user.profileImage && <Button type="button" variant="secondary" disabled={busy} onClick={removePicture}>Remove</Button>}
      </div>
    </div>
  </div>;
}

export function Settings() {
  const {
    user,
    setUser
  } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    const f = new FormData(e.currentTarget);
    try {
      const data = await put('/auth/me', {
        fullName: f.get('fullName'),
        email: f.get('email'),
        preferences: {
          language: f.get('language'),
          speed: Number(f.get('speed')),
          autoScroll: f.get('autoScroll') === 'on'
        }
      });
      setUser(data);
      toast('Your preferences are saved.');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }
  return <><PageHeader eyebrow="MAKE YOURSELF AT HOME" title="Your workspace, your way." text="A few small preferences for a smoother study session." /><form className="panel form-panel" onSubmit={save}><h2>Your profile</h2><div className="form-grid"><Field label="Full name"><input name="fullName" defaultValue={user.fullName} minLength={2} maxLength={100} required /></Field><Field label="Email"><input name="email" type="email" defaultValue={user.email} required /></Field></div><ProfilePicture user={user} setUser={setUser} /><h2>Learning preferences</h2><div className="form-grid"><Field label="Default recording language"><select name="language" defaultValue={user.preferences?.language || 'auto'}><option value="auto">Detect automatically</option>{[['en', 'English'], ['ur', 'Urdu'], ['hi', 'Hindi'], ['ar', 'Arabic'], ['es', 'Spanish']].map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></Field><Field label="Playback speed"><select name="speed" defaultValue={user.preferences?.speed || 1}>{[0.5, 0.75, 1, 1.25, 1.5, 2].map(s => <option value={s} key={s}>{s}×</option>)}</select></Field></div><label className="checkbox-label"><input type="checkbox" name="autoScroll" defaultChecked={user.preferences?.autoScroll} /> Automatically follow the transcript during playback</label><div className="form-actions"><Button busy={busy}>Save preferences</Button></div></form><form className="panel form-panel" onSubmit={async e => {
      e.preventDefault();
      const form = e.currentTarget;
      const data = Object.fromEntries(new FormData(form));
      try {
        setUser(await post('/auth/change-password', data));
        form.reset();
        toast('Password updated. Other sessions are signed out.');
      } catch (e) {
        toast(errorMessage(e), 'error');
      }
    }}><h2>Change password</h2><div className="form-grid"><Field label="Current password"><input name="currentPassword" type="password" autoComplete="current-password" required /></Field><Field label="New password"><input name="password" type="password" autoComplete="new-password" minLength={10} maxLength={72} required /></Field></div><div className="form-actions"><Button variant="secondary">Update password</Button></div></form></>;
}
export function Onboarding() {
  const {
    setUser
  } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  async function finish(path) {
    try {
      setUser(await put('/auth/me', {
        onboarding: true
      }));
      navigate(path);
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  }
  return <div className="onboarding"><ThemeToggle className="onboarding-theme-toggle" /><span className="eyebrow">WELCOME TO YOUR STUDY SPACE</span><h1>Let’s make your next<br />lecture a little clearer.</h1><p>Three simple steps. A whole new way to revisit what you learn.</p><div className="onboarding-steps">{[[CheckCircle2, '01', 'You’re in.', 'Your account is ready.'], [BookOpen, '02', 'Make room for a subject.', 'Create your first course.'], [UploadCloud, '03', 'Bring a recording.', 'Upload a lecture and let AI do the first pass.']].map(([Icon, n, title, text]) => <div key={n}><Icon /><span>{n}</span><h3>{title}</h3><p>{text}</p></div>)}</div><Button onClick={() => finish('/courses/new')}>Create my first course</Button><Button variant="ghost" onClick={() => finish('/dashboard')}>I’ll explore first</Button></div>;
}
export function Admin() {
  const {
    user
  } = useAuth();
  const toast = useToast();
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ['admin'],
    queryFn: () => get('/admin'),
    enabled: user.role === 'admin',
    refetchInterval: 10000
  });
  async function action(fn) {
    try {
      await fn();
      cache.invalidateQueries();
      toast('Action completed.');
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  }
  if (user.role !== 'admin') return <p>Administrator access is required.</p>;
  return <><PageHeader eyebrow="SYSTEM WORKSPACE" title="Keep learning running." text="Accounts, processing jobs and service health." /><QueryState query={query}>{d => <><div className="stat-grid progress-stats">{[[d.users, 'Users'], [d.courses, 'Courses'], [d.lectures, 'Lectures'], [`${(d.totalMedia / 1048576).toFixed(0)} MB`, 'Uploaded media']].map(([n, label]) => <div className="stat-card" key={label}><strong>{n}</strong><span>{label}</span></div>)}</div><div className="panel padded"><h2>Service health</h2><p>Database: {d.health.database} · AI: {d.health.ai.status} · FFmpeg: {d.health.ai.ffmpeg ? 'available' : 'unavailable'}</p></div><div className="panel padded"><h2>Processing jobs</h2><div className="table-scroll"><table><thead><tr><th>Lecture</th><th>Status</th><th>Stage / error</th><th>Actions</th></tr></thead><tbody>{d.jobs.map(j => <tr key={j._id}><td>{j.lecture?.title || 'Deleted lecture'}</td><td><Badge status={j.status} /></td><td>{j.error || j.stage}</td><td><div className="table-actions">{['failed', 'cancelled'].includes(j.status) && <Button variant="secondary" onClick={() => action(() => post(`/admin/jobs/${j._id}/retry`))}>Retry</Button>}{j.lecture && <Button variant="danger" onClick={() => {
                        if (confirm('Permanently delete this upload and its study material?')) action(() => remove(`/admin/lectures/${j.lecture._id}`));
                      }}>Delete upload</Button>}</div></td></tr>)}</tbody></table></div></div><div className="panel padded"><h2>Recent users</h2><div className="table-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Account</th></tr></thead><tbody>{d.recentUsers.map(u => <tr key={u._id}><td>{u.fullName}</td><td>{u.email}</td><td>{u.role}</td><td><Button disabled={u._id === user._id} variant="secondary" onClick={() => {
                      if (confirm(`${u.disabled ? 'Enable' : 'Disable'} this account?`)) action(() => api.patch(`/admin/users/${u._id}`, {
                        disabled: !u.disabled
                      }));
                    }}>{u.disabled ? 'Enable' : 'Disable'}</Button></td></tr>)}</tbody></table></div></div></>}</QueryState></>;
}
