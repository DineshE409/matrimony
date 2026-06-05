import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, MapPin, Briefcase, BookOpen, Heart, Activity, LogOut, ChevronDown, Settings } from 'lucide-react';
import matrimonyBg from '../assets/matrimony_bg.png';

const CreateProfile = () => {
  const navigate = useNavigate();
  const { logout, userProfile, incomingInterests, fetchIncomingInterests } = useAuth();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showInterestsDropdown, setShowInterestsDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isEdit, setIsEdit] = useState(false);
  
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

  useEffect(() => {
    const fetchExistingProfile = async () => {
      try {
        const res = await axios.get('/mm/profile/me');
        if (res.data && res.data.profileExist) {
          const p = res.data.profile;
          setIsEdit(true);
          setFormData({
            profile_holder: p.profile_holder || 'Self',
            gender: p.gender || 'Male',
            dob: p.dob ? new Date(p.dob).toISOString().split('T')[0] : '',
            religion: p.religion || '',
            caste: p.caste || '',
            mother_tongue: p.mother_tongue || '',
            education: p.education || '',
            profession: p.profession || '',
            city: p.city || '',
            state: p.state || '',
            bio: p.bio || '',
            partner_preferences: {
              agemin: p.partner_preferences?.agemin !== undefined ? p.partner_preferences.agemin : 21,
              agemax: p.partner_preferences?.agemax !== undefined ? p.partner_preferences.agemax : 35,
              religion: p.partner_preferences?.religion || '',
              caste: p.partner_preferences?.caste || ''
            }
          });
        }
      } catch (err) {
        console.error("Failed to fetch existing profile details", err);
      }
    };
    fetchExistingProfile();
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
      if (isEdit) {
        await axios.patch('/mm/profile/update', formData);
      } else {
        await axios.post('/mm/profile/create', formData);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${isEdit ? 'update' : 'create'} profile. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const handleRespondInterestDropdown = async (interestId, status) => {
    try {
      const response = await axios.patch(`/mm/profile/interest/${interestId}`, { status });
      await fetchIncomingInterests();
      alert(response.data.message || `Interest request ${status.toLowerCase()} successfully!`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to respond to interest');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-color)' }}>
      <nav className="navbar">
        <div className="navbar-brand cursor-pointer" onClick={() => navigate('/dashboard')}>
          <Heart size={24} style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '0.5rem' }} />
          Premium Matrimony
        </div>
        <div className="navbar-controls">
          {/* Interests Received Couple Dropdown */}
          <div className="notification-bell-container" style={{ marginRight: '0.75rem' }}>
            <button 
              className={`nav-icon-button ${showInterestsDropdown ? 'active' : ''}`}
              onClick={() => setShowInterestsDropdown(!showInterestsDropdown)}
              style={{ padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <img src="/couple.png" alt="Interests Received" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
              {incomingInterests.some(i => i.status === 'Pending') && <span className="bell-badge"></span>}
            </button>
            
            {showInterestsDropdown && (
              <div className="notifications-dropdown glass-panel" style={{ width: '320px', right: '0' }}>
                <div className="notifications-header">
                  <h3>Interests Received</h3>
                </div>
                <div className="notifications-list" style={{ maxHeight: '350px', overflowY: 'auto' }}>
                  {incomingInterests.filter(i => i.status === 'Pending').length === 0 ? (
                    <div className="empty-notifications">No new interests received</div>
                  ) : (
                    incomingInterests.filter(i => i.status === 'Pending').map(item => (
                      <div 
                        key={item.interestId} 
                        className="notification-item" 
                        style={{ 
                          display: 'flex', 
                          flexDirection: 'column', 
                          gap: '0.5rem', 
                          padding: '0.75rem 1rem', 
                          borderBottom: '1px solid #f1f5f9' 
                        }}
                      >
                        <div 
                          className="cursor-pointer"
                          onClick={() => {
                            setShowInterestsDropdown(false);
                            navigate(`/profile/${item.user.userId}`);
                          }}
                          style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', width: '100%' }}
                        >
                          {item.user.photo ? (
                            <img src={item.user.photo} alt={item.user.fullName} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem' }}>
                              {item.user.fullName.charAt(0)}
                            </div>
                          )}
                          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                            <strong style={{ fontSize: '0.85rem', color: 'var(--text-dark)' }}>{item.user.fullName}</strong>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '2px' }}>
                              Sent you a match interest • {item.user.age ? `${item.user.age} Yrs` : ''}
                            </span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', width: '100%', marginTop: '0.25rem' }}>
                          <button 
                            onClick={async (e) => {
                              e.stopPropagation();
                              await handleRespondInterestDropdown(item.interestId, 'Accepted');
                            }}
                            style={{
                              flex: 1,
                              padding: '6px 10px',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              borderRadius: '6px',
                              border: 'none',
                              backgroundColor: '#10b981',
                              color: 'white',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s'
                            }}
                          >
                            Accept Match
                          </button>
                          <button 
                            onClick={async (e) => {
                              e.stopPropagation();
                              await handleRespondInterestDropdown(item.interestId, 'Rejected');
                            }}
                            style={{
                              flex: 1,
                              padding: '6px 10px',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              borderRadius: '6px',
                              border: '1px solid #d1d5db',
                              backgroundColor: 'white',
                              color: '#374151',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.2s'
                            }}
                          >
                            Ignore
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="navbar-divider"></div>

          <div className="user-dropdown-container">
            <div 
              className="user-dropdown-trigger" 
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
            >
              {userProfile?.photo ? (
                <img src={userProfile.photo} alt={userProfile.username} className="user-dropdown-avatar" />
              ) : (
                <div className="user-dropdown-avatar-placeholder">
                  {userProfile?.username ? userProfile.username.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
              <span className="user-dropdown-name">{userProfile?.username || 'User'}</span>
              <ChevronDown size={14} style={{ color: 'var(--text-light)', transition: 'transform 0.2s', transform: showProfileDropdown ? 'rotate(180deg)' : 'rotate(0deg)' }} />
            </div>

            {showProfileDropdown && (
              <div className="user-dropdown-menu">
                <button onClick={() => { setShowProfileDropdown(false); navigate('/create-profile'); }} className="user-dropdown-item">
                  <User size={14} />
                  <span>Edit Profile</span>
                </button>
                <button onClick={() => { setShowProfileDropdown(false); alert('Settings page coming soon!'); }} className="user-dropdown-item">
                  <Settings size={14} />
                  <span>Settings</span>
                </button>
                <div style={{ height: '1px', background: '#cbd5e1', margin: '0.25rem 0' }}></div>
                <button onClick={() => { setShowProfileDropdown(false); logout(); }} className="user-dropdown-item danger">
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className="auth-split-container" style={{ flex: 1, minHeight: 'auto', padding: '2rem 0' }}>
        <div style={{ display: 'flex', width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
          
          <div className="auth-image-section" style={{ paddingRight: 0, flex: 1 }}>
            <div className="auth-image-inner" style={{ height: '100%' }}>
              <img src={matrimonyBg} alt="Matrimony Background" />
              <div className="auth-image-overlay">
                <h2>{isEdit ? 'Edit Your Profile' : 'Complete Your Profile'}</h2>
                <p>{isEdit ? 'Keep your details updated to find matching partner recommendations.' : 'Tell us more about yourself to find your perfect match in our premium matrimony network.'}</p>
              </div>
            </div>
          </div>

          <div className="auth-form-section" style={{ paddingLeft: 0, flex: 1.5, justifyContent: 'flex-start', alignItems: 'flex-start' }}>
            <div className="glass-panel auth-card animate-fade-in" style={{ maxWidth: '800px', width: '100%' }}>
              <div className="auth-header">
                <h1>{isEdit ? 'Edit Your Profile' : 'Create Your Profile'}</h1>
                <p>{isEdit ? 'Update your profile information to keep your match suggestions accurate.' : 'Tell us about yourself to find the perfect match.'}</p>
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
                {loading ? (isEdit ? 'Updating Profile...' : 'Creating Profile...') : (isEdit ? 'Update Profile' : 'Complete Profile')}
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
