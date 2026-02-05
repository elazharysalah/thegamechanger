import { useState, useEffect } from 'react';

function App({ keycloak }) {
  const [sessionInfo, setSessionInfo] = useState(null);
  const [settings, setSettings] = useState({
    notifications: true,
    darkMode: false,
    language: 'en'
  });

  useEffect(() => {
    if (keycloak.authenticated) {
      setSessionInfo({
        sessionId: keycloak.tokenParsed?.session_state,
        issuedAt: new Date(keycloak.tokenParsed?.iat * 1000).toLocaleTimeString(),
        expiresAt: new Date(keycloak.tokenParsed?.exp * 1000).toLocaleTimeString()
      });
    }
  }, [keycloak.authenticated]);

  const handleLogout = () => {
    // Single logout - will also logout Portal A
    keycloak.logout({
      redirectUri: window.location.origin
    });
  };

  const toggleSetting = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="portal portal-b">
      <header>
        <div className="portal-badge">Portal B</div>
        <h1>⚙️ Settings Portal</h1>
        <p>Part of the SSO Demo - running on port 3005</p>
      </header>

      <div className="sso-indicator">
        <span className="dot"></span>
        SSO Enabled - Session shared with Portal A
      </div>

      {!keycloak.authenticated ? (
        <div className="card">
          <h2>Welcome to Portal B</h2>
          <p>You are not logged in. Login here and you'll automatically be logged into Portal A too!</p>
          <button className="btn btn-primary" onClick={() => keycloak.login()}>
            Login to Both Portals
          </button>
          <div className="portal-links">
            <p>Or visit <a href="http://localhost:3004" target="_blank" rel="noopener">Portal A</a> first</p>
          </div>
        </div>
      ) : (
        <>
          <div className="card user-card">
            <div className="user-avatar">
              {keycloak.tokenParsed?.preferred_username?.charAt(0).toUpperCase()}
            </div>
            <div className="user-info">
              <h2>Welcome, {keycloak.tokenParsed?.preferred_username}!</h2>
              <p>You're logged into both Portal A and Portal B</p>
            </div>
            <button className="btn btn-danger" onClick={handleLogout}>
              Logout (Both Portals)
            </button>
          </div>

          <div className="card">
            <h2>⚙️ User Settings</h2>
            <div className="settings-list">
              <div className="setting-item">
                <div className="setting-info">
                  <span className="setting-label">Email Notifications</span>
                  <span className="setting-desc">Receive email updates</span>
                </div>
                <button 
                  className={`toggle ${settings.notifications ? 'active' : ''}`}
                  onClick={() => toggleSetting('notifications')}
                >
                  <span className="toggle-slider"></span>
                </button>
              </div>
              
              <div className="setting-item">
                <div className="setting-info">
                  <span className="setting-label">Dark Mode</span>
                  <span className="setting-desc">Use dark theme</span>
                </div>
                <button 
                  className={`toggle ${settings.darkMode ? 'active' : ''}`}
                  onClick={() => toggleSetting('darkMode')}
                >
                  <span className="toggle-slider"></span>
                </button>
              </div>
              
              <div className="setting-item">
                <div className="setting-info">
                  <span className="setting-label">Language</span>
                  <span className="setting-desc">Display language</span>
                </div>
                <select 
                  value={settings.language}
                  onChange={(e) => setSettings(prev => ({ ...prev, language: e.target.value }))}
                  className="select"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                </select>
              </div>
            </div>
          </div>

          <div className="card">
            <h2>🔐 SSO Session Information</h2>
            <div className="session-info">
              <div className="info-row">
                <label>Session ID:</label>
                <code>{sessionInfo?.sessionId || 'N/A'}</code>
              </div>
              <div className="info-row">
                <label>Token Issued:</label>
                <span>{sessionInfo?.issuedAt}</span>
              </div>
              <div className="info-row">
                <label>Token Expires:</label>
                <span>{sessionInfo?.expiresAt}</span>
              </div>
              <div className="info-row">
                <label>Client ID:</label>
                <code>portal-b</code>
              </div>
            </div>
            <p className="hint">
              Compare this Session ID with <a href="http://localhost:3004" target="_blank" rel="noopener">Portal A</a> - they're the same!
            </p>
          </div>

          <div className="card navigation-card">
            <h2>🔗 Navigate to Portal A</h2>
            <p>Click below to go to Portal A - you'll already be logged in!</p>
            <a href="http://localhost:3004" target="_blank" rel="noopener" className="btn btn-secondary">
              Open Portal A (Dashboard)
            </a>
          </div>
        </>
      )}

      <footer className="card">
        <h3>📚 How SSO Works</h3>
        <div className="sso-flow">
          <div className="flow-step">
            <span className="step-number">1</span>
            <span className="step-text">User logs in via Portal A or B</span>
          </div>
          <div className="flow-arrow">→</div>
          <div className="flow-step">
            <span className="step-number">2</span>
            <span className="step-text">Keycloak creates SSO session</span>
          </div>
          <div className="flow-arrow">→</div>
          <div className="flow-step">
            <span className="step-number">3</span>
            <span className="step-text">Other portal detects session</span>
          </div>
          <div className="flow-arrow">→</div>
          <div className="flow-step">
            <span className="step-number">4</span>
            <span className="step-text">Auto-login without prompt</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
