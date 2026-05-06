import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import '../styles/AuthPages.css';

const RegisterPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const isValidEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEmail(val);
    if (val && !isValidEmail(val)) {
      setEmailError('Please enter a valid email');
    } else {
      setEmailError('');
    }
  };

  const passwordStrength = useMemo(() => {
    if (!password) return { level: 0, label: '', color: '' };
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) return { level: 1, label: 'Weak', color: 'weak' };
    if (score <= 3) return { level: 2, label: 'Medium', color: 'medium' };
    return { level: 3, label: 'Strong', color: 'strong' };
  }, [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !isValidEmail(email)) {
      setEmailError('Please enter a valid email');
      return;
    }

    setLoading(true);
    try {
      await register(username, email, password, displayName);
      showToast('Account created successfully! 🎉', 'success');
      navigate('/chat');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand-icon">🤖</div>
          <h1>Aura-AI-Bot</h1>
          <p className="subtitle">Create your account to get started</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input
              id="register-username"
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
            />
            <span className="input-icon">👤</span>
          </div>

          <div className="input-group">
            <input
              id="register-email"
              type="email"
              placeholder="Email address"
              value={email}
              onChange={handleEmailChange}
              required
              autoComplete="email"
            />
            <span className="input-icon">📧</span>
          </div>
          {emailError && <div className="error-message">⚠️ {emailError}</div>}

          <div className="input-group">
            <input
              id="register-displayname"
              type="text"
              placeholder="Display Name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
            />
            <span className="input-icon">✨</span>
          </div>

          <div className="input-group">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
            <span className="input-icon">🔒</span>
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
            >
              {showPassword ? '🙈' : '👁️'}
            </button>
          </div>

          {password && (
            <>
              <div className="password-strength">
                {[1, 2, 3].map(i => (
                  <div
                    key={i}
                    className={`password-strength-bar ${i <= passwordStrength.level ? passwordStrength.color : ''}`}
                  />
                ))}
              </div>
              <span className="password-strength-text" style={{
                fontSize: 11,
                color: passwordStrength.color === 'weak' ? '#ef4444'
                  : passwordStrength.color === 'medium' ? '#eab308' : '#22c55e'
              }}>
                {passwordStrength.label}
              </span>
            </>
          )}

          {error && <div className="error-message">⚠️ {error}</div>}

          <button
            id="register-submit"
            type="submit"
            className="auth-submit-btn"
            disabled={loading || !!emailError || !username || !email || !password || !displayName}
          >
            {loading && <span className="btn-spinner" />}
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
