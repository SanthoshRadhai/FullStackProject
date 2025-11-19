import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import useAuth from '../hooks/useAuth.js';

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    contactNo: '',
    password: '',
  });
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus('');
    setLoading(true);

    try {
      const { data } = await api.post('/auth/register', form);
      login({ token: data.token, user: data.user });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      setStatus(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section" style={{ maxWidth: '720px', margin: '2rem auto' }}>
      <h2 className="section-title">Create your IROR account</h2>
      <form onSubmit={handleSubmit} className="grid" style={{ gap: '1rem' }}>
        <div className="grid grid-2">
          <div className="form-group">
            <label htmlFor="firstName">First name</label>
            <input id="firstName" name="firstName" value={form.firstName} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label htmlFor="lastName">Last name</label>
            <input id="lastName" name="lastName" value={form.lastName} onChange={handleChange} required />
          </div>
        </div>
        <div className="grid grid-2">
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label htmlFor="contactNo">Contact number</label>
            <input id="contactNo" name="contactNo" value={form.contactNo} onChange={handleChange} required />
          </div>
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            minLength={6}
            value={form.password}
            onChange={handleChange}
            required
          />
        </div>
        {status && <div className="message danger">{status}</div>}
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating account…' : 'Sign up'}
        </button>
      </form>
    </section>
  );
};

export default Register;

