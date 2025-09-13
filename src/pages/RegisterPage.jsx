import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function RegisterPage(){
  const { register, authError } = useAuth();
  const [form, setForm] = useState({ username:'', email:'', password:'', role:'user' });
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  function update(k,v){ setForm(f=>({...f,[k]:v})); }
  async function submit(e){
    e.preventDefault(); if(submitting) return;
    setSubmitting(true);
    const ok = await register(form);
    setSubmitting(false);
    if(ok) navigate('/');
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-6 space-y-6">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">Create account</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">Register to access the dashboard</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Username</label>
            <input required value={form.username} onChange={e=>update('username', e.target.value)} className="input text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Email</label>
            <input type="email" required value={form.email} onChange={e=>update('email', e.target.value)} className="input text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Password</label>
            <input type="password" required value={form.password} onChange={e=>update('password', e.target.value)} className="input text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Role</label>
            <select value={form.role} onChange={e=>update('role', e.target.value)} className="input text-sm">
              <option value="user">user</option>
              <option value="admin">admin</option>
              <option value="trustee">trustee</option>
              <option value="staff">staff</option>
            </select>
          </div>
          {authError && <div className="text-xs text-red-600">{authError}</div>}
          <button type="submit" disabled={submitting} className="btn btn-primary w-full text-sm">{submitting ? 'Creating...' : 'Register'}</button>
        </form>
        <div className="text-xs text-center text-gray-600 dark:text-gray-400">Have an account? <Link to="/login" className="text-indigo-600 dark:text-indigo-400 hover:underline">Login</Link></div>
      </div>
    </div>
  );
}
