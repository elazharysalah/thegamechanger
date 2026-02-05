import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import keycloak from './keycloak';
import './styles.css';

// Initialize Keycloak with SSO check
keycloak.init({
  onLoad: 'check-sso',
  silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
  pkceMethod: 'S256',
  checkLoginIframe: true,
  checkLoginIframeInterval: 5 // Check every 5 seconds
}).then((authenticated) => {
  console.log(`Portal A: User is ${authenticated ? 'authenticated' : 'not authenticated'}`);
  
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App keycloak={keycloak} />
    </React.StrictMode>
  );
}).catch((error) => {
  console.error('Portal A: Keycloak init failed:', error);
  
  // Render error state so user sees what's wrong
  ReactDOM.createRoot(document.getElementById('root')).render(
    <div style={{ padding: '40px', fontFamily: 'system-ui, sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ color: '#dc3545' }}>Portal A - Keycloak Connection Error</h1>
      <p>Could not connect to Keycloak. Make sure:</p>
      <ul>
        <li>Keycloak is running at <code>http://localhost:8080</code></li>
        <li>The realm <code>practice-realm</code> exists</li>
        <li>The client <code>portal-a</code> is configured with:
          <ul>
            <li>Valid redirect URIs: <code>http://localhost:3004/*</code></li>
            <li>Web origins: <code>http://localhost:3004</code></li>
          </ul>
        </li>
      </ul>
      <pre style={{ background: '#f8f9fa', padding: '15px', borderRadius: '5px', overflow: 'auto' }}>
        {error?.message || error?.toString() || 'Unknown error'}
      </pre>
    </div>
  );
});
