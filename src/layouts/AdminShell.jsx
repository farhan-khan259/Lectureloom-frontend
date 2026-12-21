import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AudioLines, LayoutDashboard, LogOut, Menu, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../store/Auth';
import { errorMessage } from '../api/client';
import { ThemeToggle, useToast } from '../components/UI';

function AdminBrand() {
  return <Link to="/admin" className="brand"><span className="brand-mark"><AudioLines size={23} /></span>lectureloom<span className="brand-dot">.</span></Link>;
}

export default function AdminShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  async function signOut() {
    try {
      await logout();
      navigate('/admin/login', { replace: true });
    } catch (error) {
      toast(errorMessage(error), 'error');
    }
  }
  return <div className="app-shell">
    {open && <button className="drawer-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-brand">
        <AdminBrand />
        <button className="mobile-only icon-button" onClick={() => setOpen(false)} aria-label="Close navigation"><X /></button>
      </div>
      <div className="workspace-label">ADMIN CONSOLE</div>
      <nav>
        <NavLink to="/admin" onClick={() => setOpen(false)}><LayoutDashboard size={19} />Overview</NavLink>
      </nav>
      <div className="sidebar-bottom">
        <div className="user-row">
          <span className="avatar"><ShieldCheck size={18} /></span>
          <div><strong>{user.fullName}</strong><small>Administrator</small></div>
          <button title="Sign out" aria-label="Sign out" onClick={signOut}><LogOut size={18} /></button>
        </div>
      </div>
    </aside>
    <div className="main-shell">
      <header className="topbar">
        <button className="mobile-only icon-button" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu /></button>
        <span className="topbar-caption">Administrator workspace</span>
        <ThemeToggle />
      </header>
      <main className="page"><Outlet /></main>
      <footer className="app-footer">Lectureloom · Administrator console</footer>
    </div>
  </div>;
}
