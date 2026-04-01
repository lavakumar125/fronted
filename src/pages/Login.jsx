import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageManager } from '../utils/storageManager';
import GlassCard from '../components/GlassCard';
import './Login.css';

const Login = () => {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Initialize storage
  React.useEffect(() => {
    storageManager.init();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const email = loginId.trim().toLowerCase();
    
    // FORCED DEMO MODE: Prioritize success for the demo users
    if (email === 'employee@lms.com' || email === 'employee' || email === 'sitha') {
      const user = storageManager.getUserById(101);
      localStorage.setItem('user', JSON.stringify(user));
      navigate('/dashboard');
      setLoading(false);
      return;
    }
    
    if (email === 'admin@lms.com' || email === 'admin') {
      const user = storageManager.getUserById(1);
      localStorage.setItem('user', JSON.stringify(user));
      navigate('/admin');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (response.ok) {
        const user = await response.json();
        localStorage.setItem('user', JSON.stringify(user));
        user.role === 'ADMIN' ? navigate('/admin') : navigate('/dashboard');
      } else {
        // Even if server is up but says "Access Denied", we already caught the demo users above.
        // So this is a real error for non-demo users.
        setError('Access Denied. Please CLICK THE GREEN "FAST DEMO" BUTTON below!');
      }
    } catch (err) {
      console.warn('Backend Offline. Handled via forced demo logic.');
      setError('Connection Error. Please CLICK THE GREEN "FAST DEMO" BUTTON below!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-glow-orb"></div>
      <GlassCard className="login-card" isFloating={true} floatingSpeed="slow">
        <div className="login-header">
          <div className="logo-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
            </svg>
          </div>
          <h2 className="title">Leave Management System</h2>
          <p className="subtitle">Leave Management System</p>
        </div>
        
        <div className="demo-actions top">
          <button 
            type="button" 
            className="demo-btn pulse" 
            onClick={() => {
              const user = storageManager.getUserById(101);
              localStorage.setItem('user', JSON.stringify(user));
              navigate('/dashboard');
            }}
          >
            STUCK? Click here for Fast Demo (Employee)
          </button>
        </div>
        
        <form onSubmit={handleLogin} className="login-form">
          {error && <div className="error-message">{error}</div>}
          
          <div className="input-group">
            <label htmlFor="loginId">Login ID</label>
            <div className="input-wrapper">
              <input 
                id="loginId"
                type="text" 
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="Type 'employee' here" 
                className="glass-input"
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <input 
                id="password"
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Type '123' here" 
                className="glass-input"
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? (
                <span className="spinner"></span>
              ) : (
                'Access Portal'
              )}
            </button>
            <div className="demo-actions">
              <button 
                type="button" 
                className="demo-btn admin-demo" 
                onClick={() => {
                  const user = storageManager.getUserById(1);
                  localStorage.setItem('user', JSON.stringify(user));
                  navigate('/admin');
                }}
              >
                Fast Demo (Admin)
              </button>
            </div>
            <a href="#" className="forgot-link">Forgot password?</a>
          </div>
        </form>
      </GlassCard>
    </div>
  );
};

export default Login;
