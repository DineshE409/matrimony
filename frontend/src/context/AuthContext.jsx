import { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

// Synchronously initialize authorization header from localStorage to prevent refresh-redirection race conditions
const initialToken = localStorage.getItem('token');
if (initialToken) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${initialToken}`;
}

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(initialToken || null);
  const [loading, setLoading] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [incomingInterests, setIncomingInterests] = useState([]);

  const fetchUserProfile = async () => {
    if (!localStorage.getItem('token')) {
      setUserProfile(null);
      return;
    }
    try {
      const [userRes, profileRes] = await Promise.all([
        axios.get('/mm/user'),
        axios.get('/mm/profile/me')
      ]);
      setUserProfile({
        username: userRes.data.username,
        photo: profileRes.data.profileExist ? profileRes.data.profile.profileImage : null
      });
    } catch (error) {
      console.error("Failed to fetch user profile", error);
      setUserProfile(null);
    }
  };

  const fetchNotifications = async () => {
    if (!localStorage.getItem('token')) {
      setNotifications([]);
      return;
    }
    try {
      const response = await axios.get('/mm/notifications');
      setNotifications(response.data);
    } catch (error) {
      console.error("Failed to fetch notifications", error);
    }
  };

  const fetchIncomingInterests = async () => {
    if (!localStorage.getItem('token')) {
      setIncomingInterests([]);
      return;
    }
    try {
      const response = await axios.get('/mm/profile/interests');
      setIncomingInterests(response.data.incoming || []);
    } catch (error) {
      console.error("Failed to fetch incoming interests", error);
    }
  };

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUserProfile();
      fetchNotifications();
      fetchIncomingInterests();
    } else {
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      setUserProfile(null);
      setNotifications([]);
      setIncomingInterests([]);
    }
  }, [token]);

  const login = async (mail, password) => {
    setLoading(true);
    try {
      const response = await axios.post('/mm/login', { mail, password });
      if (response.data.token) {
        setToken(response.data.token);
        return { success: true };
      }
      return { success: false, message: 'Invalid response from server' };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const response = await axios.post('/mm/register', userData);
      return { success: true, data: response.data };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Registration failed' 
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    if (token) {
      try {
        await axios.post('/mm/logout');
      } catch (error) {
        console.error('Logout error:', error);
      }
    }
    setToken(null);
    setUserProfile(null);
  };

  const forgotPassword = async (email) => {
    setLoading(true);
    try {
      const response = await axios.post('/mm/forgetpassword', { email });
      return { success: true, message: response.data.message };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to send reset email' 
      };
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (token, newpassword) => {
    setLoading(true);
    try {
      const response = await axios.patch(`/mm/resetpassword/${token}`, { newpassword });
      return { success: true, message: response.data.message };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Failed to reset password' 
      };
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthContext.Provider value={{ token, loading, login, register, logout, forgotPassword, resetPassword, isAuthenticated: !!token, userProfile, fetchUserProfile, notifications, fetchNotifications, setNotifications, incomingInterests, fetchIncomingInterests, setIncomingInterests }}>
      {children}
    </AuthContext.Provider>
  );
};
