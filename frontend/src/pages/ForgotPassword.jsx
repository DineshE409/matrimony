import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, KeyRound, ArrowLeft } from 'lucide-react';
import matrimonyBg from '../assets/matrimony_bg.png';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { forgotPassword, loading } = useAuth();

  const validateForm = () => {
    if (!email.trim()) {
      setError('Mail is required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) return;

    const result = await forgotPassword(email);
    if (result.success) {
      setSuccess(result.message);
      setEmail('');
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
              <KeyRound size={48} color="var(--primary-color)" style={{ margin: '0 auto 1rem' }} />
              <h1>Forgot Password</h1>
              <p>Enter your email to receive a reset link</p>
            </div>

            <form onSubmit={handleSubmit}>
              {error && <div className="form-error" style={{ textAlign: 'center', marginBottom: '1rem', padding: '0.5rem', background: '#fee2e2', borderRadius: '0.5rem', color: '#dc2626' }}>{error}</div>}
              {success && <div className="form-success" style={{ textAlign: 'center', marginBottom: '1rem', padding: '0.5rem', background: '#dcfce7', borderRadius: '0.5rem', color: '#166534' }}>{success}</div>}

              <div className="form-group">
                <label className="form-label">Mail</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={20} color="var(--text-light)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="email"
                    className="form-input"
                    style={{ paddingLeft: '2.5rem' }}
                    placeholder="Enter your mail"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '1rem', width: '100%' }}>
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>

            <div className="auth-footer" style={{ marginTop: '1.5rem', textAlign: 'center' }}>
              <Link to="/login" className="auth-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <ArrowLeft size={16} /> Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
