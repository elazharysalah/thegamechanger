# App 5: Single Sign-On (SSO) Demo

Demonstrates SSO across two separate applications sharing a Keycloak session.

## What You'll Learn

- **Single Sign-On**: Login once, access multiple applications
- **Session Sharing**: How session_state works across clients
- **Single Logout**: Logout from one app logs out all apps
- **Silent SSO Check**: Detecting existing sessions automatically

## The Two Portals

| Portal | URL | Purpose |
|--------|-----|---------|
| Portal A | http://localhost:3004 | Dashboard application |
| Portal B | http://localhost:3005 | Settings application |

## Keycloak Setup Required

### 1. Create Portal A Client
1. Go to Clients → Create client
2. Client ID: `portal-a`
3. Client authentication: **OFF** (public client)
4. Valid redirect URIs: `http://localhost:3004/*`
5. Web origins: `http://localhost:3004`

### 2. Create Portal B Client
1. Go to Clients → Create client
2. Client ID: `portal-b`
3. Client authentication: **OFF** (public client)
4. Valid redirect URIs: `http://localhost:3005/*`
5. Web origins: `http://localhost:3005`

### 3. SSO Session Settings (Optional)
Go to Realm Settings → Sessions:
- SSO Session Idle: 30 minutes (default)
- SSO Session Max: 10 hours (default)

## Running the Apps

Open two terminal windows:

**Terminal 1 - Portal A:**
```bash
cd app5-sso-demo/portal-a
npm install
npm run dev
```

**Terminal 2 - Portal B:**
```bash
cd app5-sso-demo/portal-b
npm install
npm run dev
```

## How to Test SSO

1. **Test Single Sign-On:**
   - Open Portal A (http://localhost:3004) - not logged in
   - Open Portal B (http://localhost:3005) - not logged in
   - Login via Portal A
   - Refresh Portal B → automatically logged in!

2. **Test Single Logout:**
   - With both portals logged in
   - Click Logout on Portal A
   - Refresh Portal B → automatically logged out!

3. **Compare Session IDs:**
   - Both portals show the same session_state
   - This proves they share the same Keycloak session

## Key Concepts

### Silent SSO Check
```javascript
keycloak.init({
  onLoad: 'check-sso',
  silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html'
});
```

This uses a hidden iframe to check if a session exists without redirecting.

### Session State
The `session_state` claim in the token identifies the SSO session:
```json
{
  "session_state": "abc123-def456-...",
  "client_id": "portal-a"
}
```

Both Portal A and Portal B will have the same `session_state` when the user is logged in.

### Logout Flow
When user logs out from one portal:
1. Keycloak ends the SSO session
2. Other apps detect session end on next check
3. All apps become logged out

## Architecture

```
┌─────────────────┐     ┌─────────────────┐
│    Portal A     │     │    Portal B     │
│   (Dashboard)   │     │   (Settings)    │
│   :3004         │     │   :3005         │
└────────┬────────┘     └────────┬────────┘
         │                       │
         │    SSO Session        │
         └───────────┬───────────┘
                     │
              ┌──────┴──────┐
              │  Keycloak   │
              │   :8080     │
              └─────────────┘
```
