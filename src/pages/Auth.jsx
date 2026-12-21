import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { AudioLines, Check, BookOpen } from 'lucide-react';
import { post, errorMessage } from '../api/client';
import { useAuth } from '../store/Auth';
import { Button, Field, ThemeToggle } from '../components/UI';
export default function Auth({
  mode = 'login'
}) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const {
    setUser
  } = useAuth();
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const registerMode = mode === 'register',
    forgot = mode === 'forgot-password',
    reset = mode === 'reset-password',
    adminLogin = mode === 'admin-login';
  const schema = z.object({
    ...(registerMode ? {
      fullName: z.string().min(2, 'Enter your full name.')
    } : {}),
    ...(!reset ? {
      email: z.email('Enter a valid email address.')
    } : {}),
    ...(!forgot ? {
      password: z.string().min(registerMode || reset ? 10 : 1, 'Use at least 10 characters.').max(72)
    } : {})
  });
  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting
    }
  } = useForm({
    resolver: zodResolver(schema)
  });
  const title = adminLogin ? 'Administrator sign in.' : registerMode ? 'A brighter way to study.' : forgot ? 'Let’s get you back in.' : reset ? 'Choose a new password.' : 'Welcome back.';
  async function submit(values) {
    setError('');
    try {
      const data = await post(`/auth/${adminLogin ? 'admin-login' : mode}`, {
        ...values,
        ...(reset ? {
          token: params.get('token')
        } : {})
      });
      if (forgot) setMessage(data.message);else if (reset) {
        setMessage('Password updated. You can now sign in.');
      } else {
        setUser(data);
        navigate(adminLogin ? '/admin' : !data.onboarding ? '/onboarding' : '/dashboard');
      }
    } catch (e) {
      setError(errorMessage(e));
    }
  }
  return <div className="auth-page"><section className="auth-story"><Link to="/" className="brand"><span className="brand-mark"><AudioLines /></span>lectureloom.</Link><div><span className="eyebrow">LESS REPLAYING. MORE UNDERSTANDING.</span><h1>Your lectures.<br />A little clearer.</h1><p>Turn hours of recordings into moments of understanding.</p><div className="auth-feature"><BookOpen /><span>One recording. A whole study toolkit.</span></div><ul>{['Search every spoken word', 'Study notes tied to the source', 'Practice until it clicks'].map(t => <li key={t}><Check size={18} />{t}</li>)}</ul></div><small>Built around the way you learn.</small></section><section className="auth-form-wrap"><ThemeToggle className="auth-theme-toggle" /><form className="auth-form" onSubmit={handleSubmit(submit)}><span className="eyebrow">{adminLogin ? 'ADMINISTRATOR ACCESS' : 'YOUR LEARNING SPACE'}</span><h1>{title}</h1><p>{adminLogin ? 'Sign in with your administrator credentials to manage Lectureloom.' : registerMode ? 'Create your free workspace and bring your first lecture.' : forgot ? 'We’ll email you a link to reset your password.' : reset ? 'Use at least 10 characters for your new password.' : 'Pick up where your curiosity left off.'}</p>{message ? <div className="success-box">{message}<Link to={adminLogin ? '/admin/login' : '/login'}>Back to sign in</Link></div> : <>{registerMode && <Field label="Full name" error={errors.fullName}><input autoComplete="name" {...register('fullName')} placeholder="Your full name" /></Field>}{!reset && <Field label="Email address" error={errors.email}><input type="email" autoComplete="email" {...register('email')} placeholder="you@university.edu" /></Field>}{!forgot && <Field label="Password" error={errors.password}><input type="password" autoComplete={registerMode || reset ? 'new-password' : 'current-password'} {...register('password')} placeholder={registerMode ? 'At least 10 characters' : 'Enter your password'} /></Field>}{mode === 'login' && <Link className="forgot-link" to="/forgot-password">Forgot password?</Link>}{error && <div role="alert" className="error-box">{error}</div>}<Button busy={isSubmitting} className="full">{registerMode ? 'Create your workspace' : forgot ? 'Send reset link' : reset ? 'Update password' : adminLogin ? 'Sign in as administrator' : 'Sign in'}</Button></>}{!adminLogin && <p className="auth-switch">{registerMode ? <>Already have an account? <Link to="/login">Sign in</Link></> : <>New to Lectureloom? <Link to="/register">Create an account</Link></>}</p>}<Link className="muted" to="/">Back to home</Link></form></section></div>;
}
