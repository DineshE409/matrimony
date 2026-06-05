import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, 
  User as UserIcon, 
  Calendar, 
  Heart, 
  MapPin, 
  Briefcase, 
  BookOpen, 
  UserCheck, 
  Activity, 
  Star, 
  MessageSquare, 
  Sparkles, 
  TrendingUp, 
  Award,
  Bell,
  Eye,
  CheckCircle,
  ChevronRight,
  ChevronDown,
  Settings
} from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewFullProfile, setViewFullProfile] = useState(false);
  const [activeTab, setActiveTab] = useState('recommendations'); // 'recommendations' or 'messages'
  const [interactedMatches, setInteractedMatches] = useState({}); // { userId: 'interested' | 'shortlisted' }
  const [showNotifications, setShowNotifications] = useState(false);
  const [showInterestsDropdown, setShowInterestsDropdown] = useState(false);
  const [hasCheckedDefaultPopup, setHasCheckedDefaultPopup] = useState(false);
  const { logout, userProfile, notifications, setNotifications, fetchNotifications, incomingInterests, fetchIncomingInterests } = useAuth();
  const navigate = useNavigate();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (!hasCheckedDefaultPopup && incomingInterests && incomingInterests.length > 0) {
      if (incomingInterests.some(i => i.status === 'Pending')) {
        setShowInterestsDropdown(true);
      }
      setHasCheckedDefaultPopup(true);
    }
  }, [incomingInterests, hasCheckedDefaultPopup]);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/mm/dashboard');
      
      if (response.data.profileExist === false) {
        navigate('/create-profile');
        return;
      }
      
      setData(response.data);
      setNotifications(response.data.notifications || []);

      // Fetch interactions to pre-populate button states
      try {
        const [shortlistedRes, interestsRes] = await Promise.all([
          axios.get('/mm/profile/shortlisted'),
          axios.get('/mm/profile/interests')
        ]);
        
        const initialInteractions = {};
        shortlistedRes.data.forEach(p => {
          initialInteractions[p.userId] = 'shortlisted';
        });
        
        // Outgoing interests that are Pending or Accepted can be shown as 'interested'
        if (interestsRes.data && interestsRes.data.outgoing) {
          interestsRes.data.outgoing.forEach(i => {
            if (i.status === 'Pending' || i.status === 'Accepted') {
              initialInteractions[i.user.userId] = 'interested';
            }
          });
        }
        setInteractedMatches(initialInteractions);
      } catch (err) {
        console.error("Failed to load interactions", err);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch dashboard details');
      if (err.response?.status === 401) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInterest = async (userId) => {
    try {
      const response = await axios.post(`/mm/profile/interest/${userId}`);
      const hasInterest = response.data.interest ? true : false;
      
      setInteractedMatches(prev => ({
        ...prev,
        [userId]: hasInterest ? 'interested' : null
      }));
      
      addTemporaryNotification(response.data.message || "Interest updated successfully!");
    } catch (err) {
      addTemporaryNotification(err.response?.data?.message || "Failed to update interest");
    }
  };

  const handleShortlist = async (userId) => {
    try {
      const response = await axios.post(`/mm/profile/shortlist/${userId}`);
      const isShortlisted = response.data.shortlisted;
      
      setInteractedMatches(prev => ({
        ...prev,
        [userId]: isShortlisted ? 'shortlisted' : null
      }));
      
      addTemporaryNotification(response.data.message || "Shortlist updated successfully!");
    } catch (err) {
      addTemporaryNotification(err.response?.data?.message || "Failed to update shortlist");
    }
  };

  const addTemporaryNotification = (text) => {
    const newNotif = { id: Date.now(), text, time: new Date().toISOString() };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleRespondInterestDropdown = async (interestId, status) => {
    try {
      const response = await axios.patch(`/mm/profile/interest/${interestId}`, { status });
      await fetchIncomingInterests();
      fetchDashboardData();
      addTemporaryNotification(response.data.message || `Interest request ${status.toLowerCase()} successfully!`);
    } catch (err) {
      addTemporaryNotification(err.response?.data?.message || 'Failed to respond to interest');
    }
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

  if (loading) {
    return (
      <div className="dashboard-loading-screen">
        <div className="loading-spinner-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Generating your match dashboard...</p>
        </div>
      </div>
    );
  }

  const { greeting, stats, profile, recommendations, recentMessages } = data || {};

  return (
    <div className="dashboard-root">
      {/* Top Navbar */}
      <nav className="navbar">
        <div className="navbar-brand cursor-pointer" onClick={() => navigate('/dashboard')}>
          <Sparkles size={24} className="brand-icon" />
          <span>Premium Matrimony</span>
        </div>
        
        <div className="navbar-links">
          <button onClick={() => navigate('/dashboard')} className="nav-link-btn active">
            Dashboard
          </button>
          <button onClick={() => navigate('/discover')} className="nav-link-btn">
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
                  <UserIcon size={14} />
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

      {/* Error State */}
      {error && (
        <div className="dashboard-container">
          <div className="glass-panel error-panel animate-fade-in">
            <p className="error-message">{error}</p>
            <button onClick={fetchDashboardData} className="btn btn-primary" style={{ maxWidth: '200px', marginTop: '1rem' }}>
              Retry Fetching
            </button>
          </div>
        </div>
      )}

      {data && !error && (
        <div className="dashboard-container animate-fade-in">
          
          {/* Greeting Banner */}
          <div className="dashboard-banner glass-panel">
            <div className="banner-content">
              <span className="banner-tag">Welcome Back</span>
              <h1 className="banner-title">Namaste, {greeting?.firstName}!</h1>
              <p className="banner-subtitle">Your profile is active. Find premium matches tailored to your preferences below.</p>
            </div>
            
            {/* Profile Completeness card inside Banner */}
            <div className="banner-completeness glass-panel">
              <div className="completeness-circle-container">
                <svg className="completeness-svg" viewBox="0 0 100 100">
                  <circle className="circle-bg" cx="50" cy="50" r="40" />
                  <circle 
                    className="circle-progress" 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    style={{ strokeDashoffset: 251.2 - (251.2 * (profile?.completeness?.percent || 0)) / 100 }}
                  />
                </svg>
                <div className="completeness-percentage">
                  <span>{profile?.completeness?.percent}%</span>
                </div>
              </div>
              <div className="completeness-text-details">
                <h4>Profile Completeness</h4>
                <p>{profile?.completeness?.hint}</p>
              </div>
            </div>
          </div>

          {/* Quick Statistics Grid */}
          <div className="stats-grid">
            <div className="stat-card glass-panel orange-gradient-border">
              <div className="stat-icon-wrapper orange">
                <Eye size={24} />
              </div>
              <div className="stat-numbers">
                <span className="stat-label">Profile Views</span>
                <h3 className="stat-value">{stats?.profileViews?.total || 0}</h3>
                {stats?.profileViews?.weeklyChange > 0 && (
                  <span className="stat-trend positive">
                    <TrendingUp size={14} />
                    +{stats?.profileViews?.weeklyChange} this week
                  </span>
                )}
              </div>
            </div>

            <div className="stat-card glass-panel purple-gradient-border">
              <div className="stat-icon-wrapper purple">
                <Heart size={24} />
              </div>
              <div className="stat-numbers">
                <span className="stat-label">Interests Received</span>
                <h3 className="stat-value">{stats?.interestsReceived?.total || 0}</h3>
                {stats?.interestsReceived?.weeklyChange > 0 && (
                  <span className="stat-trend positive">
                    <TrendingUp size={14} />
                    +{stats?.interestsReceived?.weeklyChange} new
                  </span>
                )}
              </div>
            </div>

            <div className="stat-card glass-panel blue-gradient-border">
              <div className="stat-icon-wrapper blue">
                <Star size={24} />
              </div>
              <div className="stat-numbers">
                <span className="stat-label">Shortlisted By</span>
                <h3 className="stat-value">{stats?.shortlisted?.total || 0}</h3>
                <span className="stat-trend neutral">Members favorited you</span>
              </div>
            </div>
          </div>

          {/* Dashboard Two-Column Layout */}
          <div className="dashboard-layout">
            
            {/* Left Column: Matches & Messaging Tabs */}
            <div className="dashboard-main-content">
              <div className="tab-menu glass-panel">
                <button 
                  className={`tab-btn ${activeTab === 'recommendations' ? 'active' : ''}`}
                  onClick={() => setActiveTab('recommendations')}
                >
                  <Sparkles size={16} />
                  <span>Personalized Matches</span>
                </button>
                <button 
                  className={`tab-btn ${activeTab === 'messages' ? 'active' : ''}`}
                  onClick={() => setActiveTab('messages')}
                >
                  <MessageSquare size={16} />
                  <span>Conversations ({recentMessages?.length || 0})</span>
                </button>
              </div>

              {activeTab === 'recommendations' && (
                <div className="matches-section animate-fade-in">
                  <div className="section-header">
                    <h2>Daily Recommendations</h2>
                    <span className="badge">Updated Daily</span>
                  </div>

                  {recommendations && recommendations.length === 0 ? (
                    <div className="empty-state glass-panel">
                      <Sparkles size={40} className="empty-icon" />
                      <h3>No Matches Found</h3>
                      <p>We couldn't find matches fitting your exact preferences. Try broadening your partner settings.</p>
                    </div>
                  ) : (
                    <div className="recommendations-grid">
                      {recommendations?.map(match => (
                        <div key={match.userId} className="match-card glass-panel">
                          <div 
                            className="match-photo-wrapper cursor-pointer" 
                            onClick={() => navigate(`/profile/${match.userId}`)}
                          >
                            {match.photo ? (
                              <img src={match.photo} alt={match.fullName} className="match-photo" />
                            ) : (
                              <div className="match-photo-placeholder">
                                <UserIcon size={48} />
                              </div>
                            )}
                            {match.religion && (
                              <span className="match-photo-badge">
                                {match.religion}
                              </span>
                            )}
                          </div>
                          
                          <div className="match-details">
                            <h3 
                              className="match-name cursor-pointer" 
                              onClick={() => navigate(`/profile/${match.userId}`)}
                            >
                              {match.fullName}
                            </h3>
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
                                className={`match-action-btn interest-btn ${interactedMatches[match.userId] === 'interested' ? 'active' : ''}`}
                                title="Send Interest"
                              >
                                <Heart size={18} fill={interactedMatches[match.userId] === 'interested' ? "currentColor" : "none"} />
                                <span>{interactedMatches[match.userId] === 'interested' ? 'Interested' : 'Send Interest'}</span>
                              </button>
                              <button 
                                onClick={() => handleShortlist(match.userId)} 
                                className={`match-action-btn shortlist-btn ${interactedMatches[match.userId] === 'shortlisted' ? 'active' : ''}`}
                                title="Shortlist Match"
                              >
                                <Star size={18} fill={interactedMatches[match.userId] === 'shortlisted' ? "currentColor" : "none"} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'messages' && (
                <div className="messages-section animate-fade-in">
                  <div className="section-header">
                    <h2>Recent Messages</h2>
                  </div>

                  {recentMessages && recentMessages.length === 0 ? (
                    <div className="empty-state glass-panel">
                      <MessageSquare size={40} className="empty-icon" />
                      <h3>No Recent Chats</h3>
                      <p>Start a conversation with recommended matches to see your messages here.</p>
                    </div>
                  ) : (
                    <div className="messages-list glass-panel">
                      {recentMessages?.map(msg => (
                        <div key={msg.partnerId} className="message-row">
                          <div className="message-avatar-wrapper">
                            {msg.partnerPhoto ? (
                              <img src={msg.partnerPhoto} alt={msg.partnerName} className="message-avatar" />
                            ) : (
                              <div className="message-avatar-placeholder">
                                {msg.partnerName.charAt(0)}
                              </div>
                            )}
                            {!msg.seen && <span className="message-unseen-dot"></span>}
                          </div>
                          
                          <div className="message-content-wrapper">
                            <div className="message-header-info">
                              <h4 className="partner-name">{msg.partnerName}</h4>
                              <span className="message-time">
                                {msg.time ? new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                              </span>
                            </div>
                            <p className={`last-message-text ${!msg.seen ? 'unseen' : ''}`}>
                              {msg.lastMessage || "No messages yet"}
                            </p>
                          </div>
                          
                          <button className="chat-action-btn">
                            <span>Chat</span>
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column: User Profile Summary & Preferences */}
            <div className="dashboard-sidebar">
              <div className="user-profile-sidebar-card glass-panel">
                <div className="sidebar-profile-header">
                  <div className="sidebar-avatar-wrapper">
                    {profile?.photo ? (
                      <img src={profile.photo} alt={profile.fullName} className="sidebar-avatar" />
                    ) : (
                      <div className="sidebar-avatar-placeholder">
                        {profile?.fullName ? profile.fullName.charAt(0) : <UserIcon size={32} />}
                      </div>
                    )}
                    <span className="plan-badge gold">
                      <Award size={12} style={{ display: 'inline', marginRight: '2px', verticalAlign: 'middle' }} />
                      {profile?.subscriptionPlan?.toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="sidebar-user-details">
                    <h3>{profile?.fullName}</h3>
                    <span>ID: {profile?.profileId}</span>
                  </div>
                </div>

                <div className="sidebar-profile-actions">
                  <button 
                    onClick={() => setViewFullProfile(!viewFullProfile)} 
                    className="btn btn-outline"
                    style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
                  >
                    {viewFullProfile ? 'Hide Profile Details' : 'View Profile Details'}
                  </button>
                </div>

                {viewFullProfile && (
                  <div className="sidebar-extended-details animate-fade-in">
                    <div className="detail-category">
                      <h5><UserCheck size={14} /> Account Settings</h5>
                      <div className="sidebar-detail-item">
                        <span>Plan Type:</span>
                        <strong>{profile?.subscriptionPlan}</strong>
                      </div>
                      <div className="sidebar-detail-item">
                        <span>Profile Status:</span>
                        <strong className="status-active"><CheckCircle size={12} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '2px' }} /> Active</strong>
                      </div>
                    </div>

                    <div className="detail-category">
                      <h5><BookOpen size={14} /> Personal Info</h5>
                      <div className="sidebar-detail-item">
                        <span>Completeness:</span>
                        <strong>{profile?.completeness?.percent}%</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Match Preferences Card */}
              <div className="preferences-sidebar-card glass-panel">
                <div className="pref-header">
                  <Activity size={18} className="pref-icon" />
                  <h4>Partner Matching Preferences</h4>
                </div>
                
                 <div className="pref-list">
                  <div className="pref-item">
                    <span>Caste Focus:</span>
                    <strong>{profile?.partner_preferences?.caste || 'Any'}</strong>
                  </div>
                  <div className="pref-item">
                    <span>Religion Focus:</span>
                    <strong>{profile?.partner_preferences?.religion || 'Any'}</strong>
                  </div>
                  <div className="pref-item">
                    <span>Age Match Limits:</span>
                    <strong>
                      {profile?.partner_preferences?.agemin && profile?.partner_preferences?.agemax
                        ? `${profile.partner_preferences.agemin} to ${profile.partner_preferences.agemax} Years`
                        : profile?.partner_preferences?.agemin
                          ? `From ${profile.partner_preferences.agemin} Years`
                          : profile?.partner_preferences?.agemax
                            ? `Up to ${profile.partner_preferences.agemax} Years`
                            : '21 to 35 Years'}
                    </strong>
                  </div>
                </div>
                
                <button 
                  onClick={() => navigate('/create-profile')} 
                  className="btn btn-primary"
                  style={{ width: '100%', fontSize: '0.875rem', padding: '0.625rem', marginTop: '1rem' }}
                >
                  Edit Matching Preferences
                </button>
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
};

export default Dashboard;
