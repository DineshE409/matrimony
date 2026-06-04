import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, User, Lock, Eye, EyeOff } from 'lucide-react';

import matrimonyBg from '../assets/matrimony_bg.png';

const Login = () => {
  const [formData, setFormData] = useState({ mail: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    if (!formData.mail.trim()) {
      setError('Mail is required');
      return false;
    }
    if (!formData.password) {
      setError('Password is required');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    // Send mail to the auth context login
    const result = await login(formData.mail, formData.password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="auth-split-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', width: '100%', maxWidth: '1000px', margin: '0 auto' }}>
        <div className="auth-image-section" style={{ paddingRight: 0, flex: 1 }}>
          <div className="auth-image-inner">
            <img src={matrimonyBg} alt="Matrimony Background" />
            <div className="auth-image-overlay">
              <h2>Find Your Perfect Match</h2>
              <p>Join thousands of happy couples who found their soulmates on our premium matrimony platform.</p>
            </div>
          </div>
        </div>
        <div className="auth-form-section" style={{ paddingLeft: 0, flex: 1, justifyContent: 'flex-start' }}>
          <div className="glass-panel auth-card animate-fade-in" style={{ maxWidth: '500px', width: '100%' }}>
            <div className="auth-header">
              <LogIn size={48} color="var(--primary-color)" style={{ margin: '0 auto 1rem' }} />
              <h1>Welcome Back</h1>
              <p>Login to continue your journey</p>
            </div>

            <form onSubmit={handleSubmit}>
              {error && <div className="form-error" style={{ textAlign: 'center', marginBottom: '1rem', padding: '0.5rem', background: '#fee2e2', borderRadius: '0.5rem' }}>{error}</div>}

              <div className="form-group">
                <label className="form-label">Mail</label>
                <div style={{ position: 'relative' }}>
                  <User size={20} color="var(--text-light)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="email"
                    className="form-input"
                    style={{ paddingLeft: '2.5rem' }}
                    placeholder="Enter your mail"
                    value={formData.mail}
                    onChange={(e) => setFormData({ ...formData, mail: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={20} color="var(--text-light)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type={showPassword ? "text" : "password"}
                    className="form-input"
                    style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)' }}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div style={{ textAlign: 'right', marginBottom: '1rem', marginTop: '0.5rem' }}>
                <Link to="/forgot-password" style={{ color: 'var(--primary-color)', fontSize: '0.875rem', textDecoration: 'none' }}>Forgot Password?</Link>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <div className="auth-footer">
              Don't have an account? <Link to="/register" className="auth-link">Register here</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
