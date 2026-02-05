import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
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
      <BrowserRouter>
        <App keycloak={keycloak} />
      </BrowserRouter>
    </React.StrictMode>
  );
}).catch((error) => {
  console.error('Keycloak initialization failed:', error);
});
