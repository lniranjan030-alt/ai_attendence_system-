import React, { useState } from 'react';
import universityLogo from './logo.png'; // Reusing your crest!

const FacultyLogin = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault(); // Prevents the page from refreshing
    
    // Hardcoded credentials for testing (We can connect this to Python/MongoDB later!)
    if (username === 'admin' && password === 'veltech123') {
      onLoginSuccess();
    } else {
      setError('Invalid username or password.');
    }
  };

  return (
    <div className="registration-layout" style={{ marginTop: '10vh' }}>
      <div className="header-container">
        <img src={universityLogo} alt="University Crest" className="university-logo" />
        <h1 className="app-title">Faculty Portal Login</h1>
      </div>

      <div className="content-card" style={{ width: '100%', maxWidth: '400px' }}>
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div className="form-group">
            <label className="form-label">Faculty Username</label>
            <input 
              type="text" 
              className="custom-input" 
              placeholder="e.g., admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input 
              type="password" 
              className="custom-input" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p style={{ color: '#dc3545', margin: 0, fontWeight: 'bold', textAlign: 'center' }}>{error}</p>}

          <button type="submit" className="btn-action btn-submit" style={{ marginTop: '10px' }}>
            Secure Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default FacultyLogin;