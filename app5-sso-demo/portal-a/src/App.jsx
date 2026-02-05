import { useState, useEffect } from 'react';

function App({ keycloak }) {
  const [sessionInfo, setSessionInfo] = useState(null);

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
    // Single logout - will also logout Portal B
    keycloak.logout({
      redirectUri: window.location.origin
    });
  };

  return (
    <div className="portal portal-a">
      <header>
        <div className="portal-badge">Portal A</div>
        <h1>📊 Dashboard Portal</h1>
        <p>Part of the SSO Demo - running on port 3004</p>
      </header>

      <div className="sso-indicator">
        <span className="dot"></span>
        SSO Enabled - Session shared with Portal B
      </div>

      {!keycloak.authenticated ? (
        <div className="card">
          <h2>Welcome to Portal A</h2>
          <p>You are not logged in. Login here and you'll automatically be logged into Portal B too!</p>
          <button className="btn btn-primary" onClick={() => keycloak.login()}>
            Login to Both Portals
          </button>
          <div className="portal-links">
            <p>Or visit <a href="http://localhost:3005" target="_blank" rel="noopener">Portal B</a> first</p>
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
            <h2>📈 Dashboard Overview</h2>
            <div className="stats-grid">
              <div className="stat">
                <span className="stat-value">1,234</span>
                <span className="stat-label">Total Users</span>
              </div>
              <div className="stat">
                <span className="stat-value">567</span>
                <span className="stat-label">Active Today</span>
              </div>
              <div className="stat">
                <span className="stat-value">89%</span>
                <span className="stat-label">Satisfaction</span>
              </div>
              <div className="stat">
                <span className="stat-value">42</span>
                <span className="stat-label">New Signups</span>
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
                <code>portal-a</code>
              </div>
            </div>
            <p className="hint">
              This session ID is the same across both portals. 
              Open <a href="http://localhost:3005" target="_blank" rel="noopener">Portal B</a> to verify!
            </p>
          </div>

          <div className="card navigation-card">
            <h2>🔗 Navigate to Portal B</h2>
            <p>Click below to go to Portal B - you'll already be logged in!</p>
            <a href="http://localhost:3005" target="_blank" rel="noopener" className="btn btn-secondary">
              Open Portal B (Settings)
            </a>
          </div>
        </>
      )}

      <footer className="card">
        <h3>📚 What This Demonstrates</h3>
        <ul>
          <li><strong>Single Sign-On (SSO):</strong> Login once, access both portals</li>
          <li><strong>Session Sharing:</strong> Same session_state across clients</li>
          <li><strong>Single Logout:</strong> Logout from one logs out both</li>
        </ul>
      </footer>
    </div>
  );
}

export default App;
