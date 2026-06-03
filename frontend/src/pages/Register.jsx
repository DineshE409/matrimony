import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff } from 'lucide-react';

import matrimonyBg from '../assets/matrimony_bg.png';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    countryCode: '91',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.username.trim()) newErrors.username = 'Username is required';
    
    // Mobile Validation (Exact 10 digits)
    const mobileRegex = /^[0-9]{10}$/;
    if (!formData.mobile) {
      newErrors.mobile = 'Mobile number is required';
    } else if (!mobileRegex.test(formData.mobile)) {
      newErrors.mobile = 'Mobile number must be exactly 10 digits';
    }

    // Email Validation (Explicitly requested by user)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one lowercase letter';
    } else if (!/(?=.*[A-Z])/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one uppercase letter';
    } else if (!/(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one number';
    } else if (!/(?=.*[@$!%*?&])/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one special character (@$!%*?&)';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Create payload WITHOUT confirmPassword to match backend schema exactly
    const payload = {
      username: formData.username,
      mail: formData.email,
      mobile: Number(formData.countryCode + formData.mobile),
      password: formData.password
    };

    const result = await register(payload);
    if (result.success) {
      navigate('/login');
    } else {
      setErrors({ submit: result.message });
    }
  };

  const handleChange = (e) => {
    let value = e.target.value;
    
    // Only allow numbers for mobile field
    if (e.target.name === 'mobile') {
      value = value.replace(/\D/g, '');
    }

    setFormData({ ...formData, [e.target.name]: value });
    // Clear error for this field when user starts typing
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: null });
    }
  };

  return (
    <div className="auth-split-container" style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
        <div className="auth-image-section" style={{ paddingRight: 0, flex: 1 }}>
          <div className="auth-image-inner">
            <img src={matrimonyBg} alt="Matrimony Background" />
            <div className="auth-image-overlay">
              <h2>Begin Your Forever Story</h2>
              <p>Create your account today and connect with thousands of verified profiles to find your perfect match.</p>
            </div>
          </div>
        </div>
        <div className="auth-form-section" style={{ paddingLeft: 0, flex: 1.5, justifyContent: 'flex-start' }}>
          <div className="glass-panel auth-card animate-fade-in" style={{ maxWidth: '650px', width: '100%' }}>
            <div className="auth-header">
              <h1>Create Account</h1>
              <p>Join our premium matrimony network</p>
            </div>

            <form onSubmit={handleSubmit}>
              {errors.submit && <div className="form-error" style={{ textAlign: 'center', marginBottom: '1rem', padding: '0.5rem', background: '#fee2e2', borderRadius: '0.5rem' }}>{errors.submit}</div>}
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Username *</label>
                  <input type="text" name="username" className="form-input" placeholder="Choose a username" value={formData.username} onChange={handleChange} />
                  {errors.username && <div className="form-error">{errors.username}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Mobile Number *</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <select 
                      name="countryCode" 
                      className="form-input" 
                      style={{ width: '85px', paddingRight: '0.25rem', paddingLeft: '0.5rem', flexShrink: 0 }} 
                      value={formData.countryCode} 
                      onChange={handleChange}
                    >
                      <option value="91">+91</option>
                      <option value="1">+1</option>
                      <option value="44">+44</option>
                      <option value="61">+61</option>
                      <option value="971">+971</option>
                    </select>
                    <input type="text" name="mobile" className="form-input" placeholder="10-digit mobile number" value={formData.mobile} onChange={handleChange} maxLength="10" style={{ flex: 1 }} />
                  </div>
                  {errors.mobile && <div className="form-error">{errors.mobile}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input type="email" name="email" className="form-input" placeholder="your@email.com" value={formData.email} onChange={handleChange} />
                  {errors.email && <div className="form-error">{errors.email}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type={showPassword ? "text" : "password"} 
                      name="password" 
                      className="form-input" 
                      style={{ paddingRight: '2.5rem' }}
                      placeholder="Strong password required" 
                      value={formData.password} 
                      onChange={handleChange} 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)' }}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  {errors.password && <div className="form-error">{errors.password}</div>}
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm Password *</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type={showConfirmPassword ? "text" : "password"} 
                      name="confirmPassword" 
                      className="form-input" 
                      style={{ paddingRight: '2.5rem' }}
                      placeholder="Confirm password" 
                      value={formData.confirmPassword} 
                      onChange={handleChange} 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-light)' }}
                    >
                      {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  {errors.confirmPassword && <div className="form-error">{errors.confirmPassword}</div>}
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: '1.5rem' }}>
                {loading ? 'Creating Account...' : 'Register'}
              </button>
            </form>

            <div className="auth-footer">
              Already have an account? <Link to="/login" className="auth-link">Login here</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
