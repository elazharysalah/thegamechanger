import { useState, useEffect } from 'react';

function App({ keycloak }) {
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    if (keycloak.authenticated) {
      // Load user profile when authenticated
      keycloak.loadUserProfile()
        .then(profile => {
          setUserInfo(profile);
        })
        .catch(err => {
          console.error('Failed to load user profile:', err);
        });
    }
  }, [keycloak.authenticated]);

  const handleLogin = () => {
    keycloak.login();
  };

  const handleLogout = () => {
    keycloak.logout({ redirectUri: window.location.origin });
  };

  const handleRefreshToken = () => {
    keycloak.updateToken(30)
      .then(refreshed => {
        if (refreshed) {
          alert('Token was successfully refreshed!');
        } else {
          alert('Token is still valid, no refresh needed.');
        }
      })
      .catch(err => {
        console.error('Failed to refresh token:', err);
        alert('Failed to refresh token. You may need to login again.');
      });
  };

  // Format token for display (truncate for readability)
  const formatToken = (token) => {
    if (!token) return 'N/A';
    return token.length > 50 ? token.substring(0, 50) + '...' : token;
  };

  // Decode JWT payload for display
  const decodeToken = (token) => {
    if (!token) return null;
    try {
      const payload = token.split('.')[1];
      return JSON.parse(atob(payload));
    } catch (e) {
      return null;
    }
  };

  return (
    <div className="container">
      <header>
        <h1>🔐 Keycloak Basic Authentication</h1>
        <p className="subtitle">App 1: Learn login/logout flow with OIDC</p>
      </header>

      {!keycloak.authenticated ? (
        // Not authenticated - show login button
        <div className="card">
          <h2>Welcome!</h2>
          <p>You are not currently logged in.</p>
          <p>Click the button below to authenticate with Keycloak.</p>
          <button className="btn btn-primary" onClick={handleLogin}>
            Login with Keycloak
          </button>
        </div>
      ) : (
        // Authenticated - show user info and logout
        <>
          <div className="card success">
            <h2>✅ Authenticated!</h2>
            <p>Welcome back, <strong>{userInfo?.firstName || keycloak.tokenParsed?.preferred_username}</strong>!</p>
            <div className="button-group">
              <button className="btn btn-secondary" onClick={handleRefreshToken}>
                Refresh Token
              </button>
              <button className="btn btn-danger" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>

          <div className="card">
            <h2>👤 User Profile</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Username:</label>
                <span>{keycloak.tokenParsed?.preferred_username || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Email:</label>
                <span>{keycloak.tokenParsed?.email || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Full Name:</label>
                <span>{keycloak.tokenParsed?.name || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Email Verified:</label>
                <span>{keycloak.tokenParsed?.email_verified ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h2>🎫 Token Information</h2>
            <div className="token-section">
              <h3>Access Token</h3>
              <p className="token-info">Used to access protected resources</p>
              <code className="token">{formatToken(keycloak.token)}</code>
              
              <h3>Refresh Token</h3>
              <p className="token-info">Used to obtain new access tokens</p>
              <code className="token">{formatToken(keycloak.refreshToken)}</code>
              
              <h3>ID Token</h3>
              <p className="token-info">Contains user identity claims</p>
              <code className="token">{formatToken(keycloak.idToken)}</code>
            </div>
          </div>

          <div className="card">
            <h2>📝 Decoded Access Token</h2>
            <pre className="json-display">
              {JSON.stringify(decodeToken(keycloak.token), null, 2)}
            </pre>
          </div>

          <div className="card">
            <h2>⏱️ Token Expiry</h2>
            <div className="info-grid">
              <div className="info-item">
                <label>Token Expires:</label>
                <span>{keycloak.tokenParsed?.exp 
                  ? new Date(keycloak.tokenParsed.exp * 1000).toLocaleString() 
                  : 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Token Issued At:</label>
                <span>{keycloak.tokenParsed?.iat 
                  ? new Date(keycloak.tokenParsed.iat * 1000).toLocaleString() 
                  : 'N/A'}</span>
              </div>
            </div>
          </div>
        </>
      )}

      <footer>
        <h3>📚 What You're Learning</h3>
        <ul>
          <li><strong>Authorization Code Flow with PKCE:</strong> Secure authentication flow for SPAs</li>
          <li><strong>Access Token:</strong> Short-lived token for API access</li>
          <li><strong>Refresh Token:</strong> Long-lived token to get new access tokens</li>
          <li><strong>ID Token:</strong> Contains user identity information (OIDC)</li>
        </ul>
      </footer>
    </div>
  );
}

export default App;
