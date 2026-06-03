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

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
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
    <AuthContext.Provider value={{ token, loading, login, register, logout, forgotPassword, resetPassword, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};
