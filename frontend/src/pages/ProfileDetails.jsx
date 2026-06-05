import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowLeft, 
  MapPin, 
  User, 
  Heart, 
  Star, 
  BookOpen, 
  Briefcase, 
  Mail, 
  Phone, 
  HeartHandshake, 
  UserCheck, 
  Award,
  Sparkles,
  Calendar,
  MessageCircle,
  AlertCircle,
  LogOut,
  ChevronDown,
  Settings,
  X
} from 'lucide-react';

const ProfileDetails = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { logout, userProfile, incomingInterests, fetchIncomingInterests } = useAuth();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showInterestsDropdown, setShowInterestsDropdown] = useState(false);

  const [profile, setProfile] = useState(null);
  const [isShortlisted, setIsShortlisted] = useState(false);
  const [interest, setInterest] = useState(null); // { id, status, sender }

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activePhoto, setActivePhoto] = useState(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  useEffect(() => {
    fetchProfileDetails();
  }, [userId]);

  const fetchProfileDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`/mm/profile/user/${userId}`);
      const data = response.data;
      setProfile(data.profile);
      setIsShortlisted(data.shortlisted);
      setInterest(data.interest);
      setActivePhoto(data.profile.photo || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load profile details');
      if (err.response?.status === 401) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInterest = async () => {
    try {
      const response = await axios.post(`/mm/profile/interest/${userId}`);
      const updatedInterest = response.data.interest;
      setInterest(updatedInterest ? { id: updatedInterest.id, status: updatedInterest.status, sender: updatedInterest.sender } : null);
      showToast(response.data.message || 'Interest status updated');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update interest request');
    }
  };

  const handleShortlist = async () => {
    try {
      const response = await axios.post(`/mm/profile/shortlist/${userId}`);
      setIsShortlisted(response.data.shortlisted);
      showToast(response.data.message || 'Shortlist status updated');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update shortlist');
    }
  };

  const handleRespondInterest = async (status) => {
    if (!interest || !interest.id) return;
    try {
      const response = await axios.patch(`/mm/profile/interest/${interest.id}`, { status });
      const updatedInterest = response.data.interest;
      setInterest(updatedInterest ? { id: updatedInterest.id, status: updatedInterest.status, sender: updatedInterest.sender } : null);
      showToast(response.data.message || `Interest request ${status.toLowerCase()} successfully!`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to respond to interest');
    }
  };

  const handleRespondInterestDropdown = async (interestId, status) => {
    try {
      const response = await axios.patch(`/mm/profile/interest/${interestId}`, { status });
      await fetchIncomingInterests();
      showToast(response.data.message || `Interest request ${status.toLowerCase()} successfully!`);
      // Reload profile details to update the page if we responded to the user whose profile we are viewing
      fetchProfileDetails();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to respond to interest');
    }
  };

  const showToast = (msg) => {
    setActionSuccessMsg(msg);
    setTimeout(() => {
      setActionSuccessMsg('');
    }, 4000);
  };

  if (loading) {
    return (
      <div className="dashboard-loading-screen">
        <div className="loading-spinner-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading premium profile details...</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="discover-root">
        <div className="profile-detail-wrapper" style={{ paddingTop: '3rem' }}>
          <button className="btn-back-link" onClick={() => navigate(-1)}>
            <ArrowLeft size={16} />
            <span>Go Back</span>
          </button>
          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
            <AlertCircle size={48} style={{ color: 'var(--error)', marginBottom: '1rem' }} />
            <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>Profile Loading Error</h3>
            <p style={{ color: 'var(--text-light)', marginBottom: '1.5rem' }}>{error || 'Profile could not be loaded.'}</p>
            <button className="btn btn-primary" style={{ maxWidth: '200px', margin: '0 auto' }} onClick={fetchProfileDetails}>Retry Loading</button>
          </div>
        </div>
      </div>
    );
  }

  // Combine profileImage with gallery for a complete photo set
  const photos = [profile.photo, ...(profile.gallery || [])].filter(p => !!p);

  return (
    <div className="discover-root" style={{ paddingBottom: '6rem' }}>
      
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

      {/* Profile Wrapper */}
      <div className="profile-detail-wrapper animate-fade-in">
        
        <button className="btn-back-link" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          <span>Back to Matches</span>
        </button>

        {/* Floating action messages */}
        {actionSuccessMsg && (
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
            <UserCheck size={18} style={{ color: 'var(--primary-color)' }} />
            <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-dark)' }}>{actionSuccessMsg}</span>
          </div>
        )}

        <div className="profile-detail-card glass-panel">
          
          {/* Header block (Photo and primary information) */}
          <div className="profile-detail-header-block">
            <div className="profile-main-photo-container">
              {activePhoto ? (
                <img src={activePhoto} alt={profile.fullName} />
              ) : (
                <div className="profile-main-photo-placeholder">
                  <User size={64} />
                </div>
              )}
            </div>

            <div className="profile-header-info">
              <span className="profile-header-id">ID: {profile.profileId}</span>
              <h1 className="profile-header-title">{profile.fullName}</h1>
              <p className="profile-header-subtitle">
                {profile.profession ? `${profile.profession} • ` : ''} 
                {profile.city ? `${profile.city}, ${profile.state}` : ''}
              </p>

              <div className="profile-header-quick-stats">
                <div className="quick-stat-box">
                  <span>Age / Gender</span>
                  <strong>{profile.age ? `${profile.age} Yrs` : 'N/A'} / {profile.gender}</strong>
                </div>
                <div className="quick-stat-box">
                  <span>Religion / Caste</span>
                  <strong>{profile.religion} / {profile.caste}</strong>
                </div>
                <div className="quick-stat-box">
                  <span>Mother Tongue</span>
                  <strong>{profile.motherTongue || 'N/A'}</strong>
                </div>
              </div>

              {/* Status Connection Box */}
              {interest && (
                <div className="glass-panel" style={{
                  padding: '0.75rem 1rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  border: '1px solid rgba(226, 232, 240, 0.8)',
                  backgroundColor: 'rgba(255, 255, 255, 0.4)'
                }}>
                  <Heart size={16} fill="var(--primary-color)" style={{ color: 'var(--primary-color)' }} />
                  <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>
                    {interest.status === 'Accepted' && 'Connected Match! You can now view their contact details.'}
                    {interest.status === 'Pending' && interest.sender === userId && 'Sent you a match request! Accept or reject below.'}
                    {interest.status === 'Pending' && interest.sender !== userId && 'Match interest sent. Waiting for response.'}
                    {interest.status === 'Rejected' && 'Match request closed.'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Section Body */}
          <div className="profile-section-body">
            
            {/* Bio Box */}
            {profile.bio && (
              <div className="profile-bio-box">
                <h3>About Me</h3>
                <p>{profile.bio}</p>
              </div>
            )}

            {/* Structured Info Cards Grid */}
            <div className="info-cards-grid">
              
              {/* Personal Info Card */}
              <div className="info-sub-card glass-panel">
                <h4>
                  <User size={16} style={{ color: 'var(--primary-color)' }} />
                  <span>Personal Details</span>
                </h4>
                <div className="info-row-detail">
                  <span>Full Name</span>
                  <strong>{profile.fullName}</strong>
                </div>
                <div className="info-row-detail">
                  <span>Gender</span>
                  <strong>{profile.gender}</strong>
                </div>
                <div className="info-row-detail">
                  <span>Date of Birth</span>
                  <strong>{profile.dob ? new Date(profile.dob).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</strong>
                </div>
                <div className="info-row-detail">
                  <span>Religion</span>
                  <strong>{profile.religion}</strong>
                </div>
                <div className="info-row-detail">
                  <span>Caste / Sub-Caste</span>
                  <strong>{profile.caste}</strong>
                </div>
                <div className="info-row-detail">
                  <span>Mother Tongue</span>
                  <strong>{profile.motherTongue}</strong>
                </div>
              </div>

              {/* Professional Card */}
              <div className="info-sub-card glass-panel">
                <h4>
                  <Briefcase size={16} style={{ color: 'var(--primary-color)' }} />
                  <span>Education & Career</span>
                </h4>
                <div className="info-row-detail">
                  <span>Education Level</span>
                  <strong>{profile.education || 'N/A'}</strong>
                </div>
                <div className="info-row-detail">
                  <span>Profession / Job</span>
                  <strong>{profile.profession || 'N/A'}</strong>
                </div>
                <div className="info-row-detail">
                  <span>Current City</span>
                  <strong>{profile.city || 'N/A'}</strong>
                </div>
                <div className="info-row-detail">
                  <span>State</span>
                  <strong>{profile.state || 'N/A'}</strong>
                </div>
              </div>
            </div>

            {/* Second row of info cards */}
            <div className="info-cards-grid">
              
              {/* Partner Preferences */}
              <div className="info-sub-card glass-panel">
                <h4>
                  <HeartHandshake size={16} style={{ color: 'var(--primary-color)' }} />
                  <span>Desired Partner Preferences</span>
                </h4>
                <div className="info-row-detail">
                  <span>Expected Age</span>
                  <strong>{profile.partner_preferences?.agemin || 18} to {profile.partner_preferences?.agemax || 40} Years</strong>
                </div>
                <div className="info-row-detail">
                  <span>Expected Religion</span>
                  <strong>{profile.partner_preferences?.religion || 'Any'}</strong>
                </div>
                <div className="info-row-detail">
                  <span>Expected Caste</span>
                  <strong>{profile.partner_preferences?.caste || 'Any'}</strong>
                </div>
              </div>

              {/* Contact Details Card */}
              <div className="info-sub-card glass-panel" style={{
                background: interest?.status === 'Accepted' 
                  ? 'linear-gradient(135deg, rgba(16,185,129,0.05) 0%, rgba(139,92,246,0.05) 100%)' 
                  : 'rgba(0,0,0,0.02)',
                borderStyle: interest?.status === 'Accepted' ? 'solid' : 'dashed'
              }}>
                <h4>
                  <Phone size={16} style={{ color: interest?.status === 'Accepted' ? 'var(--success)' : 'var(--text-light)' }} />
                  <span>Contact Information</span>
                </h4>
                {interest?.status === 'Accepted' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                      <Mail size={14} style={{ color: 'var(--text-light)' }} />
                      <strong style={{ color: 'var(--text-dark)' }}>{profile.mail || 'N/A'}</strong>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                      <Phone size={14} style={{ color: 'var(--text-light)' }} />
                      <strong style={{ color: 'var(--text-dark)' }}>{profile.mobile || 'N/A'}</strong>
                    </div>
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '1rem 0.5rem', color: 'var(--text-light)' }}>
                    <AlertCircle size={20} style={{ margin: '0 auto 0.5rem', display: 'block' }} />
                    <p style={{ fontSize: '0.75rem', lineHeight: 1.4 }}>
                      Contact information is secured. Complete a connection by sending interest and having it accepted.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Photo Gallery Grid */}
            {photos.length > 0 && (
              <div className="profile-gallery-container">
                <h3>Gallery Photos ({photos.length})</h3>
                <div className="gallery-grid">
                  {photos.map((imgUrl, index) => (
                    <div 
                      key={index} 
                      className={`gallery-item ${activePhoto === imgUrl ? 'active' : ''}`}
                      onClick={() => setActivePhoto(imgUrl)}
                    >
                      <img src={imgUrl} alt={`gallery-${index}`} />
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Floating Action Bar at the Bottom */}
      <div className="floating-action-bar animate-fade-in">
        <div className="floating-action-bar-text">
          <h4>Matchmaker Actions</h4>
          <p>Express interest or save this profile for later.</p>
        </div>

        <div className="floating-action-buttons">
          {/* Shortlist Toggle */}
          <button 
            onClick={handleShortlist} 
            className={`floating-btn outline ${isShortlisted ? 'active' : ''}`}
            title={isShortlisted ? "Unshortlist Match" : "Shortlist Match"}
          >
            <Star size={16} fill={isShortlisted ? "var(--primary-color)" : "none"} style={{ color: isShortlisted ? 'var(--primary-color)' : 'inherit' }} />
            <span>{isShortlisted ? 'Shortlisted' : 'Shortlist'}</span>
          </button>

          {/* Interest Responses / Requests */}
          {(!interest) && (
            <button onClick={handleInterest} className="floating-btn primary">
              <Heart size={16} />
              <span>Send Interest</span>
            </button>
          )}

          {interest && interest.status === 'Pending' && interest.sender !== userId && (
            <button onClick={handleInterest} className="floating-btn active" style={{ color: 'var(--primary-color)' }}>
              <Heart size={16} fill="var(--primary-color)" />
              <span>Cancel Interest</span>
            </button>
          )}


          {interest && interest.status === 'Accepted' && (
            <>
              <button className="floating-btn primary" style={{ backgroundColor: 'var(--success)', backgroundImage: 'none', cursor: 'default' }}>
                <UserCheck size={16} />
                <span>Connected</span>
              </button>
              <button onClick={() => handleRespondInterest('Rejected')} className="floating-btn outline" style={{ color: 'var(--error)', borderColor: 'var(--error)' }}>
                <X size={16} />
                <span>Disconnect</span>
              </button>
            </>
          )}

          {interest && interest.status === 'Rejected' && (
            <button className="floating-btn outline" style={{ cursor: 'default', color: 'var(--text-light)' }} disabled>
              <span>Rejected Match</span>
            </button>
          )}
        </div>
      </div>

    </div>
  );
};

export default ProfileDetails;
