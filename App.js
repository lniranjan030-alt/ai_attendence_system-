import React, { useState } from 'react';
import StudentRegistration from './StudentRegistration';
import AttendanceScanner from './AttendanceScanner';
import Dashboard from './Dashboard';
import FacultyLogin from './FacultyLogin'; // <-- Import the new login screen
import './App.css'; 
import universityLogo from './logo.png';

function App() {
  const [activeTab, setActiveTab] = useState('register');
  const [isLoggedIn, setIsLoggedIn] = useState(false); // <-- Our new security lock!

  // If the user is NOT logged in, show ONLY the login screen
  if (!isLoggedIn) {
    return (
      <div className="app-container">
        <FacultyLogin onLoginSuccess={() => setIsLoggedIn(true)} />
      </div>
    );
  }

  // If they ARE logged in, show the full portal
  return (
    <div className="app-container">
      
      {/* HEADER SECTION */}
      <div className="header-container" style={{ position: 'relative' }}>
        {/* Logout Button */}
        <button 
          onClick={() => setIsLoggedIn(false)}
          style={{ position: 'absolute', top: 0, right: 0, padding: '8px 16px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          Logout
        </button>

        <img src={universityLogo} alt="University Crest" className="university-logo" />
        <h1 className="app-title">Narayana AI Attendance Portal</h1>
      </div>
      
      {/* NAVIGATION BAR */}
      <div className="nav-bar">
        <button 
          className={`nav-button ${activeTab === 'register' ? 'active-register' : ''}`}
          onClick={() => setActiveTab('register')}
        >
          Register New Student
        </button>
        <button 
          className={`nav-button ${activeTab === 'scanner' ? 'active-scanner' : ''}`}
          onClick={() => setActiveTab('scanner')}
        >
          Open Live Scanner
        </button>
        <button 
          className={`nav-button ${activeTab === 'dashboard' ? 'active-dashboard' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          View Dashboard
        </button>
      </div>

      {/* DYNAMIC CONTENT CARD */}
      <div className="content-card">
        {activeTab === 'register' && <StudentRegistration />}
        {activeTab === 'scanner' && <AttendanceScanner />}
        {activeTab === 'dashboard' && <Dashboard />}
      </div>
    </div>
  );
}

export default App;