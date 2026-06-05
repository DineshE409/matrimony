import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  Search,
  SlidersHorizontal,
  Heart,
  Star,
  MapPin,
  User,
  ArrowLeft,
  Check,
  X,
  Bell,
  LogOut,
  RefreshCw,
  Clock,
  HeartOff,
  UserX,
  MessageSquare,
  ChevronDown,
  Settings,
  HeartHandshake
} from 'lucide-react';

const Discover = () => {
  const getUserId = () => {
    const token = localStorage.getItem('token');
    if (!token) return 'default';
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.id || 'default';
    } catch (e) {
      return 'default';
    }
  };

  const getSavedFilterValue = (key, defaultValue) => {
    const userId = getUserId();
    try {
      const saved = localStorage.getItem(`matrimony_filters_${userId}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed[key] !== undefined ? parsed[key] : defaultValue;
      }
    } catch (e) {
      console.error(e);
    }
    return defaultValue;
  };

  const [activeMainTab, setActiveMainTab] = useState('discover'); // 'discover' | 'shortlist' | 'interests'
  const [activeInterestTab, setActiveInterestTab] = useState('received'); // 'received' | 'sent'
  const [showFilters, setShowFilters] = useState(false);
  
  // Search and Filter states
  const [search, setSearch] = useState(() => getSavedFilterValue('search', ''));
  const [gender, setGender] = useState(() => getSavedFilterValue('gender', ''));
  const [religion, setReligion] = useState(() => getSavedFilterValue('religion', ''));
  const [caste, setCaste] = useState(() => getSavedFilterValue('caste', ''));
  const [motherTongue, setMotherTongue] = useState(() => getSavedFilterValue('motherTongue', ''));
  const [city, setCity] = useState(() => getSavedFilterValue('city', ''));
  const [ageMin, setAgeMin] = useState(() => getSavedFilterValue('ageMin', '18'));
  const [ageMax, setAgeMax] = useState(() => getSavedFilterValue('ageMax', '40'));

  // Data states
  const [profiles, setProfiles] = useState([]);
  const [shortlistedProfiles, setShortlistedProfiles] = useState([]);
  const [interests, setInterests] = useState({ incoming: [], outgoing: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Dropdown options
  const religionOptions = ["Hindu", "Christian", "Muslim", "Sikh", "Jain", "Buddhist", "Parsi", "Any"];
  const motherTongueOptions = ["Hindi", "English", "Tamil", "Telugu", "Malayalam", "Kannada", "Bengali", "Punjabi", "Marathi", "Gujarati", "Urdu", "Any"];
  const casteOptions = ["Brahmin", "Rajput", "Kayastha", "Nair", "Yadav", "Maratha", "Patel", "Reddy", "Lingayat", "Any"];

  const { logout, userProfile, notifications, setNotifications, fetchNotifications, incomingInterests, fetchIncomingInterests } = useAuth();
  const navigate = useNavigate();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showInterestsDropdown, setShowInterestsDropdown] = useState(false);
  const [hasCheckedDefaultPopup, setHasCheckedDefaultPopup] = useState(false);

  useEffect(() => {
    fetchShortlisted();
    fetchInterests();
    fetchNotifications();
  }, []);

  useEffect(() => {
    if (!hasCheckedDefaultPopup && incomingInterests && incomingInterests.length > 0) {
      if (incomingInterests.some(i => i.status === 'Pending')) {
        setShowInterestsDropdown(true);
      }
      setHasCheckedDefaultPopup(true);
    }
  }, [incomingInterests, hasCheckedDefaultPopup]);

  useEffect(() => {
    if (activeMainTab === 'discover') {
      fetchProfiles();
    } else if (activeMainTab === 'shortlist') {
      fetchShortlisted();
    } else if (activeMainTab === 'interests' || activeMainTab === 'connected') {
      fetchInterests();
    }
  }, [activeMainTab]);

  const saveFiltersToStorage = (updatedFilters) => {
    const userId = getUserId();
    localStorage.setItem(`matrimony_filters_${userId}`, JSON.stringify(updatedFilters));
  };

  const fetchProfiles = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (gender) params.gender = gender;
      if (religion && religion !== 'Any') params.religion = religion;
      if (caste && caste !== 'Any') params.caste = caste;
      if (motherTongue && motherTongue !== 'Any') params.motherTongue = motherTongue;
      if (city) params.city = city;
      if (ageMin) params.ageMin = ageMin;
      if (ageMax) params.ageMax = ageMax;
      if (search) params.search = search;

      saveFiltersToStorage({
        search,
        gender,
        religion,
        caste,
        motherTongue,
        city,
        ageMin,
        ageMax
      });

      const response = await axios.get('/mm/profiles', { params });
      setProfiles(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to search matches');
    } finally {
      setLoading(false);
    }
  };

  const fetchShortlisted = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get('/mm/profile/shortlisted');
      setShortlistedProfiles(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch shortlists');
    } finally {
      setLoading(false);
    }
  };

  const fetchInterests = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get('/mm/profile/interests');
      setInterests(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch match interests');
    } finally {
      setLoading(false);
    }
  };

  const handleInterest = async (userId) => {
    try {
      const response = await axios.post(`/mm/profile/interest/${userId}`);
      const updatedInterest = response.data.interest;

      // Update discover list
      setProfiles(prev => prev.map(p => {
        if (p.userId === userId) {
          return { ...p, interest: updatedInterest ? { id: updatedInterest.id, status: updatedInterest.status, sender: updatedInterest.sender } : null };
        }
        return p;
      }));

      // Update shortlist list
      setShortlistedProfiles(prev => prev.map(p => {
        if (p.userId === userId) {
          return { ...p, interest: updatedInterest ? { id: updatedInterest.id, status: updatedInterest.status, sender: updatedInterest.sender } : null };
        }
        return p;
      }));

      showToast(response.data.message || 'Interest request updated');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update interest request');
    }
  };

  const handleShortlist = async (userId) => {
    try {
      const response = await axios.post(`/mm/profile/shortlist/${userId}`);
      const isShortlisted = response.data.shortlisted;

      // Update discover list
      setProfiles(prev => prev.map(p => {
        if (p.userId === userId) {
          return { ...p, shortlisted: isShortlisted };
        }
        return p;
      }));

      // Update shortlist list (remove if untoggled)
      if (!isShortlisted && activeMainTab === 'shortlist') {
        setShortlistedProfiles(prev => prev.filter(p => p.userId !== userId));
      }

      showToast(response.data.message || 'Shortlist status updated');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update shortlist');
    }
  };

  const handleRespondInterest = async (interestId, status) => {
    try {
      const response = await axios.patch(`/mm/profile/interest/${interestId}`, { status });
      showToast(`Interest request ${status.toLowerCase()} successfully`);
      fetchInterests(); // refresh lists
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update interest request');
    }
  };

  const handleRespondInterestDropdown = async (interestId, status) => {
    try {
      const response = await axios.patch(`/mm/profile/interest/${interestId}`, { status });
      await fetchIncomingInterests();
      fetchInterests();
      showToast(response.data.message || `Interest request ${status.toLowerCase()} successfully!`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to respond to interest');
    }
  };

  const showToast = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg('');
    }, 4000);
  };
  const formatRelativeTime = (timestamp) => {
    if (!timestamp) return '';
    const now = new Date();
    const date = new Date(timestamp);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hr${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  const resetFilters = () => {
    setSearch('');
    setGender('');
    setReligion('');
    setCaste('');
    setMotherTongue('');
    setCity('');
    setAgeMin('18');
    setAgeMax('40');
    
    const userId = getUserId();
    localStorage.removeItem(`matrimony_filters_${userId}`);
    
    setTimeout(() => {
      fetchProfiles();
    }, 50);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProfiles();
  };

  const pendingOutgoingInterests = (interests.outgoing || []).filter(i => i.status === 'Pending');
  const connectedProfiles = [
    ...(interests.incoming || []).filter(i => i.status === 'Accepted'),
    ...(interests.outgoing || []).filter(i => i.status === 'Accepted')
  ];

  return (
    <div className="discover-root">
      {/* Top Navbar */}
      <nav className="navbar">
        <div className="navbar-brand cursor-pointer" onClick={() => navigate('/dashboard')}>
          <Sparkles size={24} className="brand-icon" />
          <span>Premium Matrimony</span>
        </div>

        <div className="navbar-links">
          <button onClick={() => navigate('/dashboard')} className="nav-link-btn">
            Dashboard
          </button>
          <button onClick={() => navigate('/discover')} className="nav-link-btn active">
            Discover Matches
          </button>
        </div>

        <div className="navbar-controls">
          <div className="notification-bell-container">
            <button 
              className={`nav-icon-button ${showNotifications ? 'active' : ''}`}
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowInterestsDropdown(false);
              }}
            >
              <Bell size={20} />
              {notifications.length > 0 && <span className="bell-badge"></span>}
            </button>
            
            {showNotifications && (
              <div className="notifications-dropdown glass-panel">
                <div className="notifications-header">
                  <h3>Notifications</h3>
                  <button onClick={() => setNotifications([])} className="clear-notifications-btn">Clear All</button>
                </div>
                <div className="notifications-list">
                  {notifications.length === 0 ? (
                    <div className="empty-notifications">No new notifications</div>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className="notification-item">
                        <p>{n.text}</p>
                        <span>{formatRelativeTime(n.time)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Interests Received Couple Dropdown */}
          <div className="notification-bell-container" style={{ marginLeft: '0.75rem' }}>
            <button 
              className={`nav-icon-button ${showInterestsDropdown ? 'active' : ''}`}
              onClick={() => {
                setShowInterestsDropdown(!showInterestsDropdown);
                setShowNotifications(false);
              }}
              style={{ padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <img src="/couple.png" alt="Interests Received" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
              {incomingInterests.some(i => i.status === 'Pending') && <span className="bell-badge"></span>}
            </button>
            
            {showInterestsDropdown && (
              <div className="notifications-dropdown glass-panel" style={{ width: '320px' }}>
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

      {/* Main Container */}
      <div className="discover-container animate-fade-in">

        {/* Floating Toast Notification */}
        {successMsg && (
          <div className="glass-panel" style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            borderLeft: '4px solid var(--primary-color)',
            padding: '1rem 1.5rem',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <Bell size={18} style={{ color: 'var(--primary-color)' }} />
            <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-dark)' }}>{successMsg}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="tab-menu glass-panel" style={{ 
          marginBottom: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingRight: '0.75rem'
        }}>
          <div style={{ display: 'flex', gap: '0.5rem', flex: 1, marginRight: '1rem' }}>
            <button 
              className={`tab-btn ${activeMainTab === 'discover' ? 'active' : ''}`}
              onClick={() => setActiveMainTab('discover')}
            >
              <Search size={16} />
              <span>Discover Matches</span>
            </button>
            <button 
              className={`tab-btn ${activeMainTab === 'shortlist' ? 'active' : ''}`}
              onClick={() => setActiveMainTab('shortlist')}
            >
              <Star size={16} />
              <span>My Shortlisted ({shortlistedProfiles.length})</span>
            </button>
            <button 
              className={`tab-btn ${activeMainTab === 'interests' ? 'active' : ''}`}
              onClick={() => setActiveMainTab('interests')}
            >
              <Heart size={16} />
              <span>My Interests ({pendingOutgoingInterests.length})</span>
            </button>
            <button 
              className={`tab-btn ${activeMainTab === 'connected' ? 'active' : ''}`}
              onClick={() => setActiveMainTab('connected')}
            >
              <HeartHandshake size={16} />
              <span>Connected ({connectedProfiles.length})</span>
            </button>
          </div>
          
          {activeMainTab === 'discover' && (
            <button 
              onClick={() => setShowFilters(!showFilters)} 
              className={`nav-icon-button ${showFilters ? 'active' : ''}`}
              style={{
                border: '1px solid rgba(226, 232, 240, 0.8)',
                padding: '0.5rem 1rem',
                borderRadius: '0.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontWeight: 500,
                fontSize: '0.9rem',
                transition: 'all 0.2s',
                backgroundColor: showFilters ? 'rgba(217, 70, 239, 0.1)' : 'transparent',
                borderColor: showFilters ? 'rgba(217, 70, 239, 0.3)' : 'rgba(226, 232, 240, 0.8)',
                color: showFilters ? 'var(--primary-color)' : 'var(--text-light)',
                cursor: 'pointer'
              }}
            >
              <SlidersHorizontal size={16} />
              <span>Filters</span>
            </button>
          )}
        </div>

        {/* Tab 1: Discover Profiles */}
        {activeMainTab === 'discover' && (
          <div className="discover-section animate-fade-in">
            {/* Search and Filters Block */}
            {showFilters && (
              <div className="filters-panel glass-panel animate-fade-in">
                <div className="filters-header">
                  <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <SlidersHorizontal size={18} />
                    <span>Customize Match Preferences</span>
                  </h3>
                  <button className="btn-reset-filters" type="button" onClick={resetFilters}>Reset Filters</button>
                </div>

                <form onSubmit={handleSearchSubmit} className="filters-grid">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Keyword Search</label>
                    <input 
                      type="text" 
                      placeholder="Search name, job, city..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Looking For</label>
                    <select 
                      value={gender} 
                      onChange={(e) => setGender(e.target.value)}
                      className="form-input"
                    >
                      <option value="">Any Gender</option>
                      <option value="Male">Bridegroom (Male)</option>
                      <option value="Female">Bride (Female)</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Religion</label>
                    <select 
                      value={religion} 
                      onChange={(e) => setReligion(e.target.value)}
                      className="form-input"
                    >
                      <option value="">Any Religion</option>
                      {religionOptions.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Caste</label>
                    <input 
                      type="text" 
                      placeholder="Enter Caste"
                      value={caste}
                      onChange={(e) => setCaste(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Mother Tongue</label>
                    <select 
                      value={motherTongue} 
                      onChange={(e) => setMotherTongue(e.target.value)}
                      className="form-input"
                    >
                      <option value="">Any Language</option>
                      {motherTongueOptions.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">City Location</label>
                    <input 
                      type="text" 
                      placeholder="Enter City"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="form-input"
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0, display: 'flex', gap: '0.5rem' }}>
                    <div style={{ flex: 1 }}>
                      <label className="form-label">Min Age</label>
                      <input 
                        type="number" 
                        min="18" 
                        max="70"
                        value={ageMin}
                        onChange={(e) => setAgeMin(e.target.value)}
                        className="form-input"
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label className="form-label">Max Age</label>
                      <input 
                        type="number" 
                        min="18" 
                        max="70"
                        value={ageMax}
                        onChange={(e) => setAgeMax(e.target.value)}
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0, display: 'flex', alignItems: 'flex-end' }}>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '42px', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      Find Matches
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Error view */}
            {error && <div className="glass-panel" style={{ padding: '1rem', color: 'var(--error)', marginBottom: '1.5rem' }}>{error}</div>}

            {/* Loading Indicator */}
            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                <div className="loading-spinner"></div>
              </div>
            ) : (
              <div>
                <div className="section-header">
                  <h2>Discovery Results ({profiles.length})</h2>
                </div>

                {profiles.length === 0 ? (
                  <div className="empty-state glass-panel">
                    <SlidersHorizontal size={40} className="empty-icon" />
                    <h3>No matching profiles found</h3>
                    <p>Try widening your search filters or resetting them to see more members.</p>
                  </div>
                ) : (
                  <div className="recommendations-grid">
                    {profiles.map(match => (
                      <div key={match.userId} className="match-card glass-panel animate-fade-in">
                        <div className="match-photo-wrapper cursor-pointer" onClick={() => navigate(`/profile/${match.userId}`)}>
                          {match.photo ? (
                            <img src={match.photo} alt={match.fullName} className="match-photo" />
                          ) : (
                            <div className="match-photo-placeholder">
                              <User size={48} />
                            </div>
                          )}
                          {match.religion && (
                            <span className="match-photo-badge">
                              {match.religion}
                            </span>
                          )}
                        </div>

                        <div className="match-details">
                          <h3 className="match-name cursor-pointer" onClick={() => navigate(`/profile/${match.userId}`)}>{match.fullName}</h3>
                          <div className="match-metadata">
                            {match.age && <span>{match.age} Yrs</span>}
                            {match.city && <span><MapPin size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '2px' }} /> {match.city}</span>}
                          </div>

                          <div className="match-info-rows">
                            <div><strong>Mother Tongue:</strong> {match.motherTongue || 'Any'}</div>
                            {match.caste && <div><strong>Caste:</strong> {match.caste}</div>}
                            {match.occupation && <div><strong>Profession:</strong> {match.occupation}</div>}
                          </div>

                          {/* Interest request tags if present */}
                          {match.interest && (
                            <div style={{ marginBottom: '1rem' }}>
                              <span className={`connection-badge ${match.interest.status.toLowerCase()}`}>
                                {match.interest.sender === match.userId ? "Received" : "Sent"} Interest: {match.interest.status}
                              </span>
                            </div>
                          )}

                          <div className="match-actions">
                            <button
                              onClick={() => handleInterest(match.userId)}
                              className={`match-action-btn interest-btn ${match.interest?.status === 'Pending' && match.interest.sender !== match.userId ? 'active' : ''}`}
                              title="Send Interest"
                              disabled={match.interest && match.interest.status !== 'Pending'}
                            >
                              <Heart size={18} fill={(match.interest?.status === 'Pending' && match.interest.sender !== match.userId) || match.interest?.status === 'Accepted' ? "currentColor" : "none"} />
                              <span>
                                {match.interest
                                  ? match.interest.status === 'Accepted'
                                    ? 'Connected'
                                    : match.interest.sender === match.userId
                                      ? 'Respond Needed'
                                      : 'Cancel Interest'
                                  : 'Send Interest'}
                              </span>
                            </button>
                            <button
                              onClick={() => handleShortlist(match.userId)}
                              className={`match-action-btn shortlist-btn ${match.shortlisted ? 'active' : ''}`}
                              title="Shortlist Match"
                            >
                              <Star size={18} fill={match.shortlisted ? "currentColor" : "none"} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: My Shortlist */}
        {activeMainTab === 'shortlist' && (
          <div className="shortlist-section animate-fade-in">
            <div className="section-header">
              <h2>My Shortlisted Profiles ({shortlistedProfiles.length})</h2>
            </div>

            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                <div className="loading-spinner"></div>
              </div>
            ) : shortlistedProfiles.length === 0 ? (
              <div className="empty-state glass-panel">
                <Star size={40} className="empty-icon" />
                <h3>No shortlisted profiles</h3>
                <p>Browse match recommendations and click the star icon to save members here for quick reference.</p>
              </div>
            ) : (
              <div className="recommendations-grid">
                {shortlistedProfiles.map(match => (
                  <div key={match.userId} className="match-card glass-panel animate-fade-in">
                    <div className="match-photo-wrapper cursor-pointer" onClick={() => navigate(`/profile/${match.userId}`)}>
                      {match.photo ? (
                        <img src={match.photo} alt={match.fullName} className="match-photo" />
                      ) : (
                        <div className="match-photo-placeholder">
                          <User size={48} />
                        </div>
                      )}
                      {match.religion && (
                        <span className="match-photo-badge">
                          {match.religion}
                        </span>
                      )}
                    </div>

                    <div className="match-details">
                      <h3 className="match-name cursor-pointer" onClick={() => navigate(`/profile/${match.userId}`)}>{match.fullName}</h3>
                      <div className="match-metadata">
                        {match.age && <span>{match.age} Yrs</span>}
                        {match.city && <span><MapPin size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '2px' }} /> {match.city}</span>}
                      </div>

                      <div className="match-info-rows">
                        <div><strong>Mother Tongue:</strong> {match.motherTongue || 'Any'}</div>
                        {match.caste && <div><strong>Caste:</strong> {match.caste}</div>}
                        {match.occupation && <div><strong>Profession:</strong> {match.occupation}</div>}
                      </div>

                      <div className="match-actions">
                        <button
                          onClick={() => handleInterest(match.userId)}
                          className={`match-action-btn interest-btn`}
                          title="Send Interest"
                        >
                          <Heart size={18} />
                          <span>Send Interest</span>
                        </button>
                        <button
                          onClick={() => handleShortlist(match.userId)}
                          className={`match-action-btn shortlist-btn active`}
                          title="Unshortlist Match"
                        >
                          <Star size={18} fill="currentColor" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: My Interests (Sent) */}
        {activeMainTab === 'interests' && (
          <div className="interests-section animate-fade-in">
            <div className="section-header">
              <h2>Sent Match Requests ({pendingOutgoingInterests.length})</h2>
            </div>

            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                <div className="loading-spinner"></div>
              </div>
            ) : pendingOutgoingInterests.length === 0 ? (
              <div className="empty-state glass-panel">
                <Clock size={40} className="empty-icon" />
                <h3>No pending interests sent yet</h3>
                <p>Browse matches under "Discover Matches" and click "Send Interest" to begin conversations.</p>
              </div>
            ) : (
              <div className="interest-items-list">
                {pendingOutgoingInterests.map(item => (
                  <div key={item.interestId} className="interest-row-item glass-panel">
                    {item.user.photo ? (
                      <img src={item.user.photo} alt={item.user.fullName} className="interest-item-avatar cursor-pointer" onClick={() => navigate(`/profile/${item.user.userId}`)} />
                    ) : (
                      <div className="interest-item-placeholder cursor-pointer" onClick={() => navigate(`/profile/${item.user.userId}`)}>{item.user.fullName.charAt(0)}</div>
                    )}

                    <div className="interest-item-details">
                      <h4 className="cursor-pointer" onClick={() => navigate(`/profile/${item.user.userId}`)}>{item.user.fullName}</h4>
                      <p className="interest-item-meta">
                        {item.user.age ? `${item.user.age} yrs • ` : ''}
                        {item.user.gender} • {item.user.religion} • {item.user.city}
                      </p>
                      <span className={`connection-badge ${item.status.toLowerCase()}`}>
                        Status: {item.status}
                      </span>
                    </div>

                    <div className="interest-item-actions">
                      <button className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }} onClick={() => navigate(`/profile/${item.user.userId}`)}>
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Connected Profiles */}
        {activeMainTab === 'connected' && (
          <div className="interests-section animate-fade-in">
            <div className="section-header">
              <h2>Connected Matches ({connectedProfiles.length})</h2>
            </div>

            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
                <div className="loading-spinner"></div>
              </div>
            ) : connectedProfiles.length === 0 ? (
              <div className="empty-state glass-panel">
                <HeartHandshake size={40} className="empty-icon" />
                <h3>No connected matches yet</h3>
                <p>When you send or receive interest and it gets accepted, they will show up here as connections!</p>
              </div>
            ) : (
              <div className="interest-items-list">
                {connectedProfiles.map(item => (
                  <div key={item.interestId} className="interest-row-item glass-panel">
                    {item.user.photo ? (
                      <img src={item.user.photo} alt={item.user.fullName} className="interest-item-avatar cursor-pointer" onClick={() => navigate(`/profile/${item.user.userId}`)} />
                    ) : (
                      <div className="interest-item-placeholder cursor-pointer" onClick={() => navigate(`/profile/${item.user.userId}`)}>{item.user.fullName.charAt(0)}</div>
                    )}

                    <div className="interest-item-details">
                      <h4 className="cursor-pointer" onClick={() => navigate(`/profile/${item.user.userId}`)}>{item.user.fullName}</h4>
                      <p className="interest-item-meta">
                        {item.user.age ? `${item.user.age} Yrs • ` : ''}
                        {item.user.gender} • {item.user.religion} • {item.user.city}
                      </p>
                      <span className="connection-badge accepted">
                        Connected Match
                      </span>
                    </div>

                    <div className="interest-item-actions" style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }} onClick={() => navigate(`/profile/${item.user.userId}`)}>
                        View Details
                      </button>
                      <button 
                        onClick={() => handleRespondInterest(item.interestId, 'Rejected')}
                        className="btn btn-outline" 
                        style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem', color: 'var(--error)', borderColor: 'var(--error)' }}
                      >
                        Disconnect
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default Discover;
