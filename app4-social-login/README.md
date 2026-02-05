# App 4: Social Login Integration

Learn how to configure and use social identity providers with Keycloak.

## What You'll Learn

- **Identity Brokering**: Using Keycloak as an identity broker
- **Social Provider Setup**: Configuring Google and GitHub login
- **idpHint**: Directing users to specific identity providers
- **Account Linking**: Linking social accounts to existing users

## Keycloak Setup Required

### 1. Create the Client
1. Go to Clients → Create client
2. Client ID: `app4-client`
3. Client authentication: **OFF** (public client)
4. Valid redirect URIs: `http://localhost:3003/*`
5. Web origins: `http://localhost:3003`

### 2. Configure Google Identity Provider

#### Google Cloud Console Setup:
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Go to APIs & Services → Credentials
4. Create OAuth 2.0 Client ID
5. Application type: Web application
6. Authorized redirect URIs: 
   ```
   http://localhost:8080/realms/practice-realm/broker/google/endpoint
   ```
7. Copy Client ID and Client Secret

#### Keycloak Setup:
1. Go to Identity Providers → Add provider → Google
2. Enter Client ID and Client Secret from Google
3. Save

### 3. Configure GitHub Identity Provider

#### GitHub Setup:
1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Application name: Keycloak Practice
4. Homepage URL: `http://localhost:3003`
5. Authorization callback URL:
   ```
   http://localhost:8080/realms/practice-realm/broker/github/endpoint
   ```
6. Copy Client ID and generate Client Secret

#### Keycloak Setup:
1. Go to Identity Providers → Add provider → GitHub
2. Enter Client ID and Client Secret from GitHub
3. Save

## Running the App

```bash
cd app4-social-login
npm install
npm run dev
```

Open http://localhost:3003 in your browser.

## Key Concepts

### idpHint Parameter
Skip the Keycloak login page and go directly to a provider:
```javascript
keycloak.login({
  idpHint: 'google'  // or 'github'
});
```

### Identity Provider in Token
After social login, the token contains:
```json
{
  "identity_provider": "google",
  "preferred_username": "user@gmail.com"
}
```

### Account Linking Options
In Identity Provider settings:
- **Trust Email**: Auto-link if email matches existing user
- **First Login Flow**: Configure what happens on first social login
- **Account Linking Policy**: Control how linking works

## Features to Try

1. **Standard Login**: See all login options on Keycloak page
2. **Direct Social Login**: Use idpHint to skip to Google/GitHub
3. **View Token Claims**: See identity_provider in token
4. **Account Linking**: Try linking social account to existing user

## Attribute Mappers

Configure how social provider attributes map to Keycloak:

| Social Attribute | Keycloak Attribute |
|-----------------|-------------------|
| Google: email | email |
| Google: name | firstName, lastName |
| GitHub: login | username |
| GitHub: avatar_url | picture |

Configure mappers in: Identity Providers → [Provider] → Mappers
