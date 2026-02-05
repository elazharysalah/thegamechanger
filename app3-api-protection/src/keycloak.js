import Keycloak from 'keycloak-js';

const keycloakConfig = {
  url: 'http://localhost:8080',
  realm: 'practice-realm',
  clientId: 'app3-client'
};

const keycloak = new Keycloak(keycloakConfig);

export default keycloak;
