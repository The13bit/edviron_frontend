import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage(){
  const { login, authError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  async function submit(e){
    e.preventDefault(); if(submitting) return;
    setSubmitting(true);
    const ok = await login(email, password);
    setSubmitting(false);
    if(ok) navigate('/');
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-6 space-y-6">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">Sign in</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">Access the dashboard</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Email</label>
            <input type="email" required value={email} onChange={e=>setEmail(e.target.value)} className="input text-sm" placeholder="you@example.com" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Password</label>
            <input type="password" required value={password} onChange={e=>setPassword(e.target.value)} className="input text-sm" placeholder="••••••••" />
          </div>
          {authError && <div className="text-xs text-red-600">{authError}</div>}
          <button type="submit" disabled={submitting} className="btn btn-primary w-full text-sm">{submitting ? 'Signing in...' : 'Sign In'}</button>
        </form>
        <div className="text-xs text-center text-gray-600 dark:text-gray-400">No account? <Link to="/register" className="text-indigo-600 dark:text-indigo-400 hover:underline">Register</Link></div>
      </div>
    </div>
  );
}
