import Keycloak from 'keycloak-js';

// Keycloak configuration
// Update these values to match your Keycloak server settings
const keycloakConfig = {
  url: 'http://localhost:8080',      // Keycloak server URL
  realm: 'practice-realm',            // Your realm name
  clientId: 'app1-client'             // Client ID (public client)
};

const keycloak = new Keycloak(keycloakConfig);

export default keycloak;
