import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import keycloak from './keycloak';
import './styles.css';

// Initialize Keycloak before rendering the app
keycloak.init({
  onLoad: 'check-sso',  // Check if user is already logged in
  silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
  pkceMethod: 'S256'    // Use PKCE for security
}).then((authenticated) => {
  console.log(`User is ${authenticated ? 'authenticated' : 'not authenticated'}`);
  
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App keycloak={keycloak} />
    </React.StrictMode>
  );
}).catch((error) => {
  console.error('Keycloak initialization failed:', error);
  
  // Render error state
  ReactDOM.createRoot(document.getElementById('root')).render(
    <div style={{ padding: '20px', color: 'red' }}>
      <h1>Keycloak Connection Error</h1>
      <p>Could not connect to Keycloak server. Make sure:</p>
      <ul>
        <li>Keycloak is running at http://localhost:8080</li>
        <li>The realm "practice-realm" exists</li>
        <li>The client "app1-client" is configured</li>
      </ul>
      <pre>{error.toString()}</pre>
    </div>
  );
});
