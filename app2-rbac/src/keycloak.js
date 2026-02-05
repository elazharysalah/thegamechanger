import Keycloak from 'keycloak-js';

const keycloakConfig = {
  url: 'http://localhost:8080',
  realm: 'practice-realm',
  clientId: 'app2-client'
};

const keycloak = new Keycloak(keycloakConfig);

export default keycloak;
