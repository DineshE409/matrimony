import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, MapPin, Briefcase, BookOpen, Heart, Activity } from 'lucide-react';
import matrimonyBg from '../assets/matrimony_bg.png';

const CreateProfile = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    profile_holder: 'Self',
    gender: 'Male',
    dob: '',
    religion: '',
    caste: '',
    mother_tongue: '',
    education: '',
    profession: '',
    city: '',
    state: '',
    bio: '',
    partner_preferences: {
      agemin: 21,
      agemax: 35,
      religion: '',
      caste: ''
    }
  });

  const [dropdowns, setDropdowns] = useState({
    religion: [],
    state: [],
    mother_tongue: []
  });

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const res = await axios.get('/mm/getvalues');
        const data = res.data;
        const religion = data.find(item => item.type === 'Religion')?.value || [];
        const state = data.find(item => item.type === 'State')?.value || [];
        const mother_tongue = data.find(item => item.type === 'Mother_Tounge')?.value || [];
        
        setDropdowns({ religion, state, mother_tongue });
      } catch (err) {
        console.error("Failed to fetch dropdown values", err);
      }
    };
    fetchDropdowns();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('pref_')) {
      const prefName = name.split('_')[1];
      setFormData(prev => ({
        ...prev,
        partner_preferences: {
          ...prev.partner_preferences,
          [prefName]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await axios.post('/mm/profile/create', formData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-color)' }}>
      <nav className="navbar">
        <div className="navbar-brand">
          <Heart size={24} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '0.5rem' }} />
          Premium Matrimony
        </div>
        <div className="navbar-controls">
          <button onClick={logout} className="btn-logout" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            Logout
          </button>
        </div>
      </nav>

      <div className="auth-split-container" style={{ flex: 1, minHeight: 'auto', padding: '2rem 0' }}>
        <div style={{ display: 'flex', width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
          
          <div className="auth-image-section" style={{ paddingRight: 0, flex: 1 }}>
            <div className="auth-image-inner" style={{ height: '100%' }}>
              <img src={matrimonyBg} alt="Matrimony Background" />
              <div className="auth-image-overlay">
                <h2>Complete Your Profile</h2>
                <p>Tell us more about yourself to find your perfect match in our premium matrimony network.</p>
              </div>
            </div>
          </div>

          <div className="auth-form-section" style={{ paddingLeft: 0, flex: 1.5, justifyContent: 'flex-start', alignItems: 'flex-start' }}>
            <div className="glass-panel auth-card animate-fade-in" style={{ maxWidth: '800px', width: '100%' }}>
              <div className="auth-header">
                <h1>Create Your Profile</h1>
                <p>Tell us about yourself to find the perfect match.</p>
              </div>

              {error && <div className="form-error" style={{ marginBottom: '1.5rem', textAlign: 'center', padding: '0.75rem', background: '#fee2e2', borderRadius: '0.5rem' }}>{error}</div>}

              <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              
              {/* Basic Details */}
              <div style={{ gridColumn: '1 / -1' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem', color: 'var(--text-color)' }}>
                  <User size={18} /> Basic Details
                </h3>
              </div>

              <div className="form-group">
                <label className="form-label">Profile Created For *</label>
                <select name="profile_holder" className="form-input" value={formData.profile_holder} onChange={handleChange} required>
                  <option value="Self">Self</option>
                  <option value="Son">Son</option>
                  <option value="Daughter">Daughter</option>
                  <option value="Brother">Brother</option>
                  <option value="Sister">Sister</option>
                  <option value="Relative">Relative</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Gender *</label>
                <select name="gender" className="form-input" value={formData.gender} onChange={handleChange} required>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Date of Birth *</label>
                <input type="date" name="dob" className="form-input" value={formData.dob} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label className="form-label">Mother Tongue *</label>
                <select name="mother_tongue" className="form-input" value={formData.mother_tongue} onChange={handleChange} required>
                  <option value="">Select Mother Tongue</option>
                  {dropdowns.mother_tongue.map((item, index) => (
                    <option key={index} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Religion *</label>
                <select name="religion" className="form-input" value={formData.religion} onChange={handleChange} required>
                  <option value="">Select Religion</option>
                  {dropdowns.religion.map((item, index) => (
                    <option key={index} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Caste *</label>
                <input type="text" name="caste" className="form-input" placeholder="e.g. Brahmin" value={formData.caste} onChange={handleChange} required />
              </div>

              {/* Location & Career */}
              <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem', color: 'var(--text-color)' }}>
                  <MapPin size={18} /> Location & Career
                </h3>
              </div>

              <div className="form-group">
                <label className="form-label">City *</label>
                <input type="text" name="city" className="form-input" placeholder="e.g. New York" value={formData.city} onChange={handleChange} required />
              </div>

              <div className="form-group">
                <label className="form-label">State *</label>
                <select name="state" className="form-input" value={formData.state} onChange={handleChange} required>
                  <option value="">Select State</option>
                  {dropdowns.state.map((item, index) => (
                    <option key={index} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Education *</label>
                <div style={{ position: 'relative' }}>
                  <BookOpen size={18} color="var(--text-light)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input type="text" name="education" className="form-input" style={{ paddingLeft: '2.5rem' }} placeholder="e.g. B.Tech" value={formData.education} onChange={handleChange} required />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Profession *</label>
                <div style={{ position: 'relative' }}>
                  <Briefcase size={18} color="var(--text-light)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input type="text" name="profession" className="form-input" style={{ paddingLeft: '2.5rem' }} placeholder="e.g. Software Engineer" value={formData.profession} onChange={handleChange} required />
                </div>
              </div>

              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Bio (About Me)</label>
                <textarea name="bio" className="form-input" rows="3" placeholder="Write a few words about yourself..." value={formData.bio} onChange={handleChange}></textarea>
              </div>

              {/* Partner Preferences */}
              <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem', color: 'var(--text-color)' }}>
                  <Activity size={18} /> Partner Preferences
                </h3>
              </div>

              <div className="form-group">
                <label className="form-label">Min Age</label>
                <input type="number" name="pref_agemin" className="form-input" value={formData.partner_preferences.agemin} onChange={handleChange} min="18" max="99" />
              </div>

              <div className="form-group">
                <label className="form-label">Max Age</label>
                <input type="number" name="pref_agemax" className="form-input" value={formData.partner_preferences.agemax} onChange={handleChange} min="18" max="99" />
              </div>

              <div className="form-group">
                <label className="form-label">Preferred Religion</label>
                <input type="text" name="pref_religion" className="form-input" placeholder="e.g. Hindu" value={formData.partner_preferences.religion} onChange={handleChange} />
              </div>

              <div className="form-group">
                <label className="form-label">Preferred Caste</label>
                <input type="text" name="pref_caste" className="form-input" placeholder="e.g. Any" value={formData.partner_preferences.caste} onChange={handleChange} />
              </div>

            </div>

            <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
              <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', maxWidth: '300px', fontSize: '1.125rem', padding: '0.875rem' }}>
                {loading ? 'Creating Profile...' : 'Complete Profile'}
              </button>
            </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateProfile;
