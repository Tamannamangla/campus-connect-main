import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 8) {
      setError('Enter your name, valid email, and a password of at least 8 characters.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await register(name.trim(), email.trim(), password);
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
          <h1>Create account</h1>
          <p className='subtitle'>Join CampusConnect to reserve seats at campus events.</p>
        </div>
      </div>

      <form className='form-card' onSubmit={handleSubmit}>
        <label className='field'>
          Full name
          <input
            className='input'
            autoComplete='name'
            placeholder='Asha Sharma'
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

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
          <div className='field-header'>
            <span>Password</span>
            <span className='field-hint'>Min. 8 characters</span>
          </div>
          <div className='password-wrap'>
            <input
              className='input'
              type={showPassword ? 'text' : 'password'}
              autoComplete='new-password'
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
          {saving ? 'Creating account...' : 'Create account'}
        </button>

        <p className='form-footer'>
          Already have an account? <Link to='/login' state={{ from: redirectTo }}>Sign in</Link>
        </p>
      </form>
    </main>
  );
}
