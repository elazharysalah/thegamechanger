import { useState, useEffect } from 'react';

function App({ keycloak }) {
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    if (keycloak.authenticated) {
      keycloak.loadUserProfile()
        .then(profile => setUserProfile(profile))
        .catch(err => console.error('Failed to load profile:', err));
    }
  }, [keycloak.authenticated]);

  // Get identity provider from token
  const getIdentityProvider = () => {
    const idp = keycloak.tokenParsed?.identity_provider;
    if (!idp) return 'Keycloak (Local)';
    
    const providers = {
      'google': { name: 'Google', icon: '🔵' },
      'github': { name: 'GitHub', icon: '⚫' },
      'facebook': { name: 'Facebook', icon: '🔷' },
      'microsoft': { name: 'Microsoft', icon: '🟦' }
    };
    
    return providers[idp] || { name: idp, icon: '🔗' };
  };

  // Login with specific identity provider
  const loginWithIdp = (idp) => {
    keycloak.login({
      idpHint: idp  // This tells Keycloak to use a specific IDP
    });
  };

  // Standard login (shows Keycloak login page with all options)
  const standardLogin = () => {
    keycloak.login();
  };

  return (
    <div className="container">
      <header>
        <h1>🌐 Social Login Demo</h1>
        <p className="subtitle">App 4: Identity Provider Integration</p>
      </header>

      {!keycloak.authenticated ? (
        <>
          {/* Login Options */}
          <div className="card">
            <h2>Choose How to Login</h2>
            <p>Try different authentication methods to see how Keycloak handles identity brokering.</p>
            
            <div className="login-options">
              <button className="btn btn-keycloak" onClick={standardLogin}>
                <span className="btn-icon">🔐</span>
                <span className="btn-text">
                  <strong>Standard Login</strong>
                  <small>Shows all options on Keycloak page</small>
                </span>
              </button>

              <div className="divider">
                <span>or login directly with</span>
              </div>

              <div className="social-buttons">
                <button className="btn btn-google" onClick={() => loginWithIdp('google')}>
                  <span className="btn-icon">
                    <svg viewBox="0 0 24 24" width="24" height="24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                  </span>
                  <span className="btn-text">Continue with Google</span>
                </button>

                <button className="btn btn-github" onClick={() => loginWithIdp('github')}>
                  <span className="btn-icon">
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="white">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                    </svg>
                  </span>
                  <span className="btn-text">Continue with GitHub</span>
                </button>
              </div>
            </div>
          </div>

          {/* Setup Instructions */}
          <div className="card info">
            <h2>📋 Setup Required in Keycloak</h2>
            <p>To use social login, you need to configure Identity Providers in Keycloak:</p>
            
            <div className="setup-steps">
              <div className="step">
                <h3>1. Google Setup</h3>
                <ol>
                  <li>Go to <a href="https://console.cloud.google.com" target="_blank" rel="noopener">Google Cloud Console</a></li>
                  <li>Create OAuth 2.0 credentials</li>
                  <li>Set redirect URI: <code>http://localhost:8080/realms/practice-realm/broker/google/endpoint</code></li>
                  <li>In Keycloak: Identity Providers → Add provider → Google</li>
                  <li>Enter Client ID and Client Secret</li>
                </ol>
              </div>
              
              <div className="step">
                <h3>2. GitHub Setup</h3>
                <ol>
                  <li>Go to <a href="https://github.com/settings/developers" target="_blank" rel="noopener">GitHub Developer Settings</a></li>
                  <li>Create new OAuth App</li>
                  <li>Set callback URL: <code>http://localhost:8080/realms/practice-realm/broker/github/endpoint</code></li>
                  <li>In Keycloak: Identity Providers → Add provider → GitHub</li>
                  <li>Enter Client ID and Client Secret</li>
                </ol>
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Authenticated State */}
          <div className="card success">
            <div className="provider-badge">
              <span className="provider-icon">{getIdentityProvider().icon || '🔐'}</span>
              <span>Logged in via {getIdentityProvider().name || getIdentityProvider()}</span>
            </div>
            <h2>Welcome, {keycloak.tokenParsed?.preferred_username || userProfile?.username}!</h2>
            <button className="btn btn-danger" onClick={() => keycloak.logout()}>
              Logout
            </button>
          </div>

          {/* User Information */}
          <div className="card">
            <h2>👤 User Profile</h2>
            <div className="profile-grid">
              <div className="profile-item">
                <label>Username</label>
                <span>{keycloak.tokenParsed?.preferred_username || 'N/A'}</span>
              </div>
              <div className="profile-item">
                <label>Email</label>
                <span>{keycloak.tokenParsed?.email || 'N/A'}</span>
              </div>
              <div className="profile-item">
                <label>Full Name</label>
                <span>{keycloak.tokenParsed?.name || 'N/A'}</span>
              </div>
              <div className="profile-item">
                <label>Email Verified</label>
                <span>{keycloak.tokenParsed?.email_verified ? '✅ Yes' : '❌ No'}</span>
              </div>
              <div className="profile-item">
                <label>Identity Provider</label>
                <span>{keycloak.tokenParsed?.identity_provider || 'Keycloak (Local)'}</span>
              </div>
              <div className="profile-item">
                <label>Subject ID</label>
                <span className="mono">{keycloak.tokenParsed?.sub?.substring(0, 20)}...</span>
              </div>
            </div>
          </div>

          {/* Token Claims */}
          <div className="card">
            <h2>🎫 Social Login Token Claims</h2>
            <p className="hint">These claims show identity provider information in the token:</p>
            <div className="claims-display">
              <pre>{JSON.stringify({
                identity_provider: keycloak.tokenParsed?.identity_provider,
                preferred_username: keycloak.tokenParsed?.preferred_username,
                email: keycloak.tokenParsed?.email,
                email_verified: keycloak.tokenParsed?.email_verified,
                name: keycloak.tokenParsed?.name,
                given_name: keycloak.tokenParsed?.given_name,
                family_name: keycloak.tokenParsed?.family_name
              }, null, 2)}</pre>
            </div>
          </div>

          {/* Account Linking Info */}
          <div className="card">
            <h2>🔗 Account Linking</h2>
            <p>
              Keycloak can link multiple identity providers to a single account. 
              This means a user can login with Google OR GitHub and access the same account.
            </p>
            <div className="info-box">
              <h4>How Account Linking Works:</h4>
              <ul>
                <li>When a social user has the same email as an existing user, Keycloak can link them</li>
                <li>Users can manage linked accounts in the Account Console</li>
                <li>Configure linking behavior in Identity Provider settings</li>
              </ul>
            </div>
          </div>
        </>
      )}

      {/* Learning Section */}
      <footer className="card">
        <h2>📚 What You're Learning</h2>
        <div className="learning-grid">
          <div>
            <h4>Identity Brokering</h4>
            <p>Keycloak acts as a broker between your app and external identity providers like Google or GitHub.</p>
          </div>
          <div>
            <h4>idpHint Parameter</h4>
            <p>Use <code>idpHint</code> to skip the Keycloak login page and go directly to a specific provider.</p>
          </div>
          <div>
            <h4>Attribute Mappers</h4>
            <p>Map attributes from social providers (like profile picture) to Keycloak user attributes.</p>
          </div>
          <div>
            <h4>First Login Flow</h4>
            <p>Configure what happens when a user logs in with a social provider for the first time.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
