import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, KeyRound, Eye, EyeOff } from 'lucide-react';
import matrimonyBg from '../assets/matrimony_bg.png';

const ResetPassword = () => {
  const { token } = useParams();
  const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const { resetPassword, loading } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    if (!formData.password) {
      setError('Password is required');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateForm()) return;

    const result = await resetPassword(token, formData.password);
    if (result.success) {
      setSuccess(result.message);
      // Automatically redirect to login after 3 seconds
      setTimeout(() => navigate('/login'), 3000);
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
              <h1>Reset Password</h1>
              <p>Create a new strong password</p>
            </div>

            <form onSubmit={handleSubmit}>
              {error && <div className="form-error" style={{ textAlign: 'center', marginBottom: '1rem', padding: '0.5rem', background: '#fee2e2', borderRadius: '0.5rem', color: '#dc2626' }}>{error}</div>}
              {success && (
                <div className="form-success" style={{ textAlign: 'center', marginBottom: '1rem', padding: '0.5rem', background: '#dcfce7', borderRadius: '0.5rem', color: '#166534' }}>
                  {success} <br />
                  <Link to="/login" style={{ color: '#166534', textDecoration: 'underline', fontWeight: 'bold' }}>Click here to login</Link>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">New Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={20} color="var(--text-light)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type={showPassword ? "text" : "password"}
                    className="form-input"
                    style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                    placeholder="Enter new password"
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

              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={20} color="var(--text-light)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    className="form-input"
                    style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
                    placeholder="Confirm new password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{ position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)' }}
                  >
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '1rem', width: '100%' }}>
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
