import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'USER', adminCode: '' });
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await register(form.name, form.email, form.password, form.role, form.adminCode);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <main className="auth-shell">
      <section className="auth-story">
        <p className="eyebrow"><span className="eyebrow-dot" /> Identity &amp; access</p>
        <h1>Your access, thoughtfully managed.</h1>
        <p>Create an account to enter the access portal and keep your authorization status in view.</p>
        <div className="auth-feature">
          <span className="auth-feature-mark" aria-hidden="true">⌁</span>
          <span>One secure place for your identity and access status.</span>
        </div>
      </section>

      <section className="glass auth-card">
        <h2>Create account</h2>
        <p>Set up your identity to get started.</p>
        {error && <div className="form-error" role="alert">{error}</div>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="register-name">Full name</label>
            <input id="register-name" name="name" autoComplete="name" value={form.name} onChange={handleChange} required />
          </div>
          <div>
            <label htmlFor="register-email">Email address</label>
            <input id="register-email" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
          </div>
          <div>
            <label htmlFor="register-password">Password</label>
            <input id="register-password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={handleChange} required />
          </div>
          <div>
            <label htmlFor="register-role">Account type</label>
            <select id="register-role" name="role" value={form.role} onChange={handleChange}>
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          {form.role === 'ADMIN' && (
            <div>
              <label htmlFor="register-admin-code">Admin code</label>
              <input id="register-admin-code" name="adminCode" autoComplete="off" value={form.adminCode} onChange={handleChange} required />
            </div>
          )}
          <button type="submit" className="button button-primary">Create account <span aria-hidden="true">→</span></button>
        </form>
        <p className="auth-footer">Already registered? <Link to="/login">Sign in</Link></p>
      </section>
    </main>
  );
}
