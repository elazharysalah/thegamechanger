# Keycloak Practice Apps

A collection of 6 small practice applications to learn different aspects of Keycloak identity and access management.

## Prerequisites

- Node.js 18+ installed
- Keycloak server running locally on port 8080
- Basic understanding of React and Node.js

## Quick Start

1. **Start Keycloak** (if not already running)
2. **Create the practice realm** - follow setup in `keycloak-setup/`
3. **Run any app** - each app is independent

## The Practice Apps

| App | Port(s) | Focus Area |
|-----|---------|------------|
| [App 1: Basic Auth](./app1-basic-auth) | 3000 | Login/logout, tokens, keycloak-js |
| [App 2: RBAC](./app2-rbac) | 3001, 3010 | Role-based access control |
| [App 3: API Protection](./app3-api-protection) | 3002, 3020 | JWT verification, JWKS |
| [App 4: Social Login](./app4-social-login) | 3003 | Google/GitHub identity providers |
| [App 5: SSO Demo](./app5-sso-demo) | 3004, 3005 | Single sign-on across apps |
| [App 6: Admin API](./app6-admin-api) | 3006, 3060 | User management via API |

## Recommended Learning Path

```
App 1 → App 2 → App 3 → App 4 → App 5 → App 6
Basic    RBAC    JWT     Social   SSO     Admin
Auth                     Login            API
```

Each app builds on concepts from the previous one.

## Running an App

```bash
# Navigate to any app
cd app1-basic-auth

# Install dependencies
npm install

# Start the app
npm run dev
```

## Keycloak Setup Summary

### Realm: `practice-realm`

### Clients to Create

| Client ID | Type | Ports |
|-----------|------|-------|
| app1-client | Public | 3000 |
| app2-client | Confidential | 3001 |
| app3-client | Public | 3002 |
| app3-api | Confidential | - |
| app4-client | Public | 3003 |
| portal-a | Public | 3004 |
| portal-b | Public | 3005 |
| admin-cli | Confidential + Service Account | - |

### Roles to Create

- `user` - Standard user role
- `manager` - Manager access
- `admin` - Full admin access

### Test Users

| Username | Password | Roles |
|----------|----------|-------|
| alice | password | user |
| bob | password | user, manager |
| charlie | password | user, manager, admin |

## What You'll Learn

### Authentication & Authorization
- OAuth 2.0 / OpenID Connect flows
- Authorization Code flow with PKCE
- Client Credentials grant
- Token types (Access, Refresh, ID)

### Token Management
- JWT structure and claims
- Token verification methods (JWKS vs Introspection)
- Token refresh strategies

### Access Control
- Realm roles vs Client roles
- Role-based UI protection
- API endpoint protection

### Identity Federation
- Social login configuration
- Identity brokering
- Account linking

### Session Management
- Single Sign-On (SSO)
- Single Logout
- Session state tracking

### Administration
- Admin REST API
- Service account authentication
- Programmatic user management

## Troubleshooting

### "Cannot connect to Keycloak"
- Ensure Keycloak is running on http://localhost:8080
- Check that the realm `practice-realm` exists

### "Invalid redirect URI"
- Add the correct redirect URI in client settings
- Format: `http://localhost:PORT/*`

### "CORS error"
- Add Web Origins in client settings
- Format: `http://localhost:PORT`

### "Client not found"
- Create the required client in Keycloak
- Check client ID matches the app's keycloak.js config

## Resources

- [Keycloak Documentation](https://www.keycloak.org/documentation)
- [Keycloak Admin REST API](https://www.keycloak.org/docs-api/latest/rest-api/)
- [keycloak-js Adapter](https://www.keycloak.org/docs/latest/securing_apps/#_javascript_adapter)
