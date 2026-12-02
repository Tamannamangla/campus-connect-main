import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <main className='container container--narrow'>
      <div className='page-header' style={{ marginBottom: 20 }}>
        <div>
          <span className='eyebrow'>Account</span>
          <h1>Sign in</h1>
          <p className='subtitle'>Access your campus RSVPs and event tools.</p>
        </div>
      </div>

      <form className='form-card' onSubmit={handleSubmit}>
        <label className='field'>
          Email
          <input
            className='input'
            type='email'
            autoComplete='email'
            placeholder='you@campus.edu'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <label className='field'>
          Password
          <div className='password-wrap'>
            <input
              className='input'
              type={showPassword ? 'text' : 'password'}
              autoComplete='current-password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type='button'
              className='password-toggle'
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </label>

        {error && (
          <div role='alert' className='alert alert-error' style={{ marginBottom: 0 }}>
            <span>{error}</span>
          </div>
        )}

        <button type='submit' className='btn btn-primary btn-full' disabled={saving}>
          {saving ? 'Signing in...' : 'Sign in'}
        </button>

        <p className='form-footer'>
          New here? <Link to='/register' state={{ from: redirectTo }}>Create an account</Link>
        </p>
      </form>
    </main>
  );
}
