import { useState } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Video, ClipboardCheck, Layers, ChartNoAxesCombined, Search, Settings, LogOut, Moon, Sun, Menu, X, Bell, Shield, AudioLines, Plus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../store/Auth';
import { get, errorMessage } from '../api/client';
import { useToast } from '../components/UI';
const items = [['Dashboard', '/dashboard', LayoutDashboard], ['Courses', '/courses', BookOpen], ['Lectures', '/lectures', Video], ['Quizzes', '/quizzes', ClipboardCheck], ['Flashcards', '/flashcards', Layers], ['Progress', '/progress', ChartNoAxesCombined], ['Search', '/search', Search], ['Settings', '/settings', Settings]];
export function Brand() {
  return <Link to="/dashboard" className="brand"><span className="brand-mark"><AudioLines size={23} /></span>lectureloom<span className="brand-dot">.</span></Link>;
}
export default function Shell() {
  const {
    user,
    logout
  } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const lectures = useQuery({
    queryKey: ['lectures'],
    queryFn: () => get('/lectures'),
    refetchInterval: 15000
  });
  function toggleTheme() {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
  }
  return <div className="app-shell">{open && <button className="drawer-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? 'open' : ''}`}><div className="sidebar-brand"><Brand /><button className="mobile-only icon-button" onClick={() => setOpen(false)} aria-label="Close navigation"><X /></button></div><div className="workspace-label">YOUR WORKSPACE</div><nav>{items.map(([name, path, Icon]) => <NavLink key={path} to={path} onClick={() => setOpen(false)}><Icon size={19} />{name}</NavLink>)}{user.role === 'admin' && <NavLink to="/admin"><Shield size={19} />Administration</NavLink>}</nav><div className="sidebar-tip"><span className="tiny-label">A LITTLE EVERY DAY</span><h4>Make knowledge stick.</h4><p>Your next breakthrough starts with one lecture.</p><Link to="/upload">Upload a lecture <Plus size={15} /></Link></div><div className="sidebar-bottom"><button className="theme-button" onClick={toggleTheme}>{theme === 'light' ? <Moon size={18} /> : <Sun size={18} />} {theme === 'light' ? 'Dark' : 'Light'} mode</button><div className="user-row"><span className="avatar">{user.profileImage ? <img src={user.profileImage} alt="" referrerPolicy="no-referrer" /> : user.fullName.slice(0, 1)}</span><div><strong>{user.fullName}</strong><small>{user.role === 'admin' ? 'Administrator' : 'Student workspace'}</small></div><button title="Sign out" aria-label="Sign out" onClick={async () => {
            try {
              await logout();
              navigate('/login');
            } catch (e) {
              toast(errorMessage(e), 'error');
            }
          }}><LogOut size={18} /></button></div></div></aside>
    <div className="main-shell"><header className="topbar"><button className="mobile-only icon-button" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu /></button><span className="topbar-caption">A clearer way to learn</span><form className="header-search" onSubmit={e => {
          e.preventDefault();
          navigate(`/search?q=${encodeURIComponent(new FormData(e.currentTarget).get('q'))}`);
        }}><Search size={18} /><input name="q" aria-label="Search your workspace" placeholder="Search your workspace…" /><kbd>↵</kbd></form><div className="notification-wrap"><button className="icon-button" aria-label="Processing notifications" onClick={() => setNotifications(!notifications)}><Bell size={20} /></button>{notifications && <div className="notification-menu"><h4>Lecture activity</h4>{lectures.data?.length ? lectures.data.slice(0, 5).map(l => <Link key={l._id} to={`/lectures/${l._id}`} onClick={() => setNotifications(false)}><strong>{l.title}</strong><small>{l.processingStatus}</small></Link>) : <p>No lecture activity yet.</p>}</div>}</div><Link to="/settings" className="avatar small" aria-label="Your profile">{user.profileImage ? <img src={user.profileImage} alt="" referrerPolicy="no-referrer" /> : user.fullName.slice(0, 1)}</Link></header><main className="page"><Outlet /></main><footer className="app-footer">Built for curious minds.<span>Lectureloom · Your personal study space</span></footer></div>
  </div>;
}
