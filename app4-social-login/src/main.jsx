import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import keycloak from './keycloak';
import './styles.css';

keycloak.init({
  onLoad: 'check-sso',
  pkceMethod: 'S256'
}).then((authenticated) => {
  console.log(`User is ${authenticated ? 'authenticated' : 'not authenticated'}`);
  
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App keycloak={keycloak} />
    </React.StrictMode>
  );
}).catch((error) => {
  console.error('Keycloak init failed:', error);
  ReactDOM.createRoot(document.getElementById('root')).render(
    <div className="error-container">
      <h1>Connection Error</h1>
      <p>Could not connect to Keycloak. Make sure it's running at http://localhost:8080</p>
    </div>
  );
});
