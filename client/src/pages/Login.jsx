import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import useAuth from '../hooks/useAuth.js';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [mode, setMode] = useState('user');
  const [form, setForm] = useState({ email: '', password: '' });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setStatus('');
    try {
      const endpoint = mode === 'admin' ? '/admin/login' : '/auth/login';
      const { data } = await api.post(endpoint, form);
      const sessionUser = mode === 'admin' ? { ...data.admin, role: 'admin' } : data.user;
      login({ token: data.token, user: sessionUser });
      const redirectTo = mode === 'admin' ? '/admin' : location.state?.from || '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const message = error.response?.data?.message || 'Invalid credentials';
      setStatus(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section" style={{ maxWidth: '640px', margin: '2rem auto' }}>
      <div className="grid" style={{ marginBottom: '1rem' }}>
        <button type="button" className={`btn ${mode === 'user' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('user')}>
          Passenger login
        </button>
        <button type="button" className={`btn ${mode === 'admin' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setMode('admin')}>
          Admin login
        </button>
      </div>
      <form onSubmit={handleSubmit} className="grid" style={{ gap: '1rem' }}>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required
            minLength={6}
          />
        </div>
        {status && <div className="message danger">{status}</div>}
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </section>
  );
};

export default Login;

