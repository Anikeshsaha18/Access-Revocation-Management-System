import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <main className="auth-shell">
      <section className="auth-story">
        <p className="eyebrow"><span className="eyebrow-dot" /> Secure access management</p>
        <h1>Control access with confidence.</h1>
        <p>A clear, secure workspace for identity authorization and access governance. Sign in to view your account posture.</p>
        <div className="auth-feature">
          <span className="auth-feature-mark" aria-hidden="true">⌁</span>
          <span>Identity-aware access controls, built for clarity.</span>
        </div>
      </section>

      <section className="glass auth-card">
        <h2>Welcome back</h2>
        <p>Enter your credentials to continue to the access console.</p>
        {error && <div className="form-error" role="alert">{error}</div>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="login-email">Email address</label>
            <input id="login-email" type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required />
          </div>
          <div>
            <label htmlFor="login-password">Password</label>
            <input id="login-password" type="password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required />
          </div>
          <button type="submit" className="button button-primary">Sign in to console <span aria-hidden="true">→</span></button>
        </form>
        <p className="auth-footer">New to the portal? <Link to="/register">Create an account</Link></p>
      </section>
    </main>
  );
}
