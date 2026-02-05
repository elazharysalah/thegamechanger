# App 1: Basic Keycloak Authentication

Learn the fundamentals of Keycloak authentication using the keycloak-js adapter.

## What You'll Learn

- **Authorization Code Flow with PKCE**: Secure authentication flow for SPAs
- **Token Types**: Access Token, Refresh Token, and ID Token
- **keycloak-js Adapter**: How to integrate Keycloak with React

## Keycloak Setup Required

### 1. Create a Realm
1. Go to Keycloak Admin Console (http://localhost:8080/admin)
2. Click "Create realm"
3. Name it: `practice-realm`

### 2. Create a Client
1. Go to Clients → Create client
2. Client ID: `app1-client`
3. Client type: OpenID Connect
4. Click Next
5. Client authentication: **OFF** (public client)
6. Authorization: OFF
7. Click Next
8. Valid redirect URIs: `http://localhost:3000/*`
9. Web origins: `http://localhost:3000`
10. Click Save

### 3. Create a Test User
1. Go to Users → Add user
2. Username: `testuser`
3. Email: `test@example.com`
4. First name: `Test`
5. Last name: `User`
6. Click Create
7. Go to Credentials tab
8. Set password: `password`
9. Temporary: OFF
10. Click Save password

## Running the App

```bash
cd app1-basic-auth
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

## Features to Try

1. **Login**: Click the login button to authenticate with Keycloak
2. **View Profile**: See your user information from Keycloak
3. **Inspect Tokens**: View the access, refresh, and ID tokens
4. **Token Refresh**: Manually refresh the access token
5. **Logout**: End your session

## Key Files

- `src/keycloak.js` - Keycloak configuration
- `src/main.jsx` - Keycloak initialization with PKCE
- `src/App.jsx` - Protected component displaying user info

## Understanding the Code

### Keycloak Initialization
```javascript
keycloak.init({
  onLoad: 'check-sso',  // Check if already logged in
  pkceMethod: 'S256'    // Use PKCE for security
})
```

### Login/Logout
```javascript
keycloak.login();    // Redirect to Keycloak login
keycloak.logout();   // End the session
```

### Accessing Token Data
```javascript
keycloak.token           // Raw access token
keycloak.tokenParsed     // Decoded access token
keycloak.authenticated   // Boolean - is user logged in?
```
