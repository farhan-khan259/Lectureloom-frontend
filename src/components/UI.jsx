import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { BookOpen, X, CheckCircle2, AlertCircle, LoaderCircle, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { errorMessage } from '../api/client';
const ToastContext = createContext(() => {});
export function ToastProvider({
  children
}) {
  const [toasts, setToasts] = useState([]);
  function toast(message, kind = 'success') {
    const id = crypto.randomUUID();
    setToasts(t => [...t, {
      id,
      message,
      kind
    }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 5000);
  }
  return <ToastContext.Provider value={toast}>{children}<div className="toasts" aria-live="polite">{toasts.map(t => <div key={t.id} className={`toast ${t.kind}`}>{t.kind === 'error' ? <AlertCircle size={19} /> : <CheckCircle2 size={19} />}<span>{t.message}</span><button aria-label="Dismiss notification" onClick={() => setToasts(v => v.filter(x => x.id !== t.id))}><X size={16} /></button></div>)}</div></ToastContext.Provider>;
}
export const useToast = () => useContext(ToastContext);
export function ThemeToggle({
  showLabel = false,
  className = ''
}) {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || localStorage.getItem('theme') || 'light');
  const nextTheme = theme === 'light' ? 'dark' : 'light';
  function toggleTheme() {
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem('theme', nextTheme);
  }
  return <button type="button" className={`${showLabel ? 'theme-button' : 'icon-button theme-toggle'} ${className}`} onClick={toggleTheme} aria-label={`Switch to ${nextTheme} mode`} aria-pressed={theme === 'dark'} title={`Switch to ${nextTheme} mode`}>
    {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
    {showLabel && <span>{theme === 'light' ? 'Dark' : 'Light'} mode</span>}
  </button>;
}
export function Button({
  children,
  variant = 'primary',
  busy,
  className = '',
  ...props
}) {
  return <button {...props} disabled={busy || props.disabled} className={`btn ${variant} ${className}`}>{busy && <LoaderCircle className="spin" size={17} />} {children}</button>;
}
export function Badge({
  status
}) {
  return <span className={`badge ${status}`}>{status?.replaceAll('_', ' ')}</span>;
}
export function Field({
  label,
  error,
  children
}) {
  return <label className="field"><span>{label}</span>{children}{error && <small className="error-text">{error.message || error}</small>}</label>;
}
export function Empty({
  title,
  text,
  action,
  to
}) {
  return <div className="empty"><div className="empty-icon"><BookOpen size={28} /></div><h3>{title}</h3><p>{text}</p>{action && <Link className="btn primary" to={to}>{action}</Link>}</div>;
}
export function Loading() {
  return <div className="loading" role="status"><LoaderCircle className="spin" /> Loading your workspace…<div className="skeleton" /><div className="skeleton" /></div>;
}
export function ErrorState({
  error,
  retry
}) {
  return <div className="error-state" role="alert"><AlertCircle /><h3>We couldn’t load this</h3><p>{errorMessage(error)}</p>{retry && <Button variant="secondary" onClick={retry}>Try again</Button>}</div>;
}
export function QueryState({
  query,
  children
}) {
  if (query.isPending) return <Loading />;
  if (query.isError) return <ErrorState error={query.error} retry={query.refetch} />;
  return children(query.data);
}
export function PageHeader({
  eyebrow,
  title,
  text,
  children
}) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{text && <p>{text}</p>}</div><div className="heading-actions">{children}</div></div>;
}
export function Modal({
  title,
  children,
  onClose
}) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return <dialog ref={ref} className="modal" onCancel={onClose} onClick={e => {
    if (e.target === e.currentTarget) onClose();
  }}><div className="modal-head"><h2>{title}</h2><button className="icon-button" aria-label="Close dialog" onClick={onClose}><X /></button></div>{children}</dialog>;
}
export function Tabs({
  items,
  value,
  onChange
}) {
  return <div className="tabs" role="tablist">{items.map(item => <button role="tab" aria-selected={value === item} className={value === item ? 'active' : ''} key={item} onClick={() => onChange(item)}>{item}</button>)}</div>;
}
export function Pagination({
  page,
  pages,
  onChange
}) {
  if (pages <= 1) return null;
  return <div className="pagination"><Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</Button><span>Page {page} of {pages}</span><Button variant="secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</Button></div>;
}
export const time = seconds => {
  const n = Math.floor(seconds || 0);
  return `${Math.floor(n / 60).toString().padStart(2, '0')}:${(n % 60).toString().padStart(2, '0')}`;
};
export const date = value => new Date(value).toLocaleDateString(undefined, {
  month: 'short',
  day: 'numeric'
});
