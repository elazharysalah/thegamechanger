import Keycloak from 'keycloak-js';

const keycloakConfig = {
  url: 'http://localhost:8080',
  realm: 'practice-realm',
  clientId: 'portal-b'
};

const keycloak = new Keycloak(keycloakConfig);

export default keycloak;
