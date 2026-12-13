import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await register(form);
      navigate('/patient');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth" onSubmit={onSubmit}>
        <h1>Create patient account</h1>
        <p className="muted">Book appointments without calling the clinic.</p>
        {error && <div className="alert">{error}</div>}
        <label>Full name<input name="name" value={form.name} onChange={onChange} required /></label>
        <label>Email<input name="email" type="email" value={form.email} onChange={onChange} required /></label>
        <label>Phone<input name="phone" value={form.phone} onChange={onChange} /></label>
        <label>Password<input name="password" type="password" minLength={6} value={form.password} onChange={onChange} required /></label>
        <button className="btn primary full" disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
        <p className="muted small center">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </div>
  );
}
