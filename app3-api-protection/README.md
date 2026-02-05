# App 3: API Protection with JWT

Learn how to protect REST APIs using JWT tokens from Keycloak.

## What You'll Learn

- **JWKS Verification**: Verify tokens locally using public keys
- **Token Introspection**: Verify tokens by calling Keycloak
- **Bearer Authentication**: How to send tokens with API requests
- **JWT Structure**: Understanding header, payload, and signature

## Keycloak Setup Required

### 1. Create Frontend Client (Public)
1. Go to Clients → Create client
2. Client ID: `app3-client`
3. Client authentication: **OFF** (public client)
4. Valid redirect URIs: `http://localhost:3002/*`
5. Web origins: `http://localhost:3002`

### 2. Create API Client (Confidential) - For Introspection
1. Go to Clients → Create client
2. Client ID: `app3-api`
3. Client authentication: **ON** (confidential)
4. Service accounts roles: **ON**
5. Go to Credentials tab and copy the Client Secret

### 3. Set Client Secret
Update the backend with your client secret:
```bash
# Set as environment variable
export CLIENT_SECRET=your-client-secret-here

# Or edit backend/server.js directly
```

## Running the App

```bash
cd app3-api-protection
npm install
npm run dev
```

This starts:
- Frontend: http://localhost:3002
- Backend: http://localhost:3020

## Verification Methods Compared

| Method | Speed | Revocation | Use Case |
|--------|-------|------------|----------|
| JWKS | Fast (cached) | Delayed | Most APIs |
| Introspection | Slower | Immediate | High-security |

## API Endpoints

| Endpoint | Auth | Description |
|----------|------|-------------|
| GET /api/health | No | Health check |
| GET /api/data/jwks | Yes | JWKS-verified endpoint |
| GET /api/data/introspection | Yes | Introspection-verified endpoint |
| GET /api/jwks-info | No | View public keys |
| POST /api/decode-token | No | Decode JWT (educational) |

## Key Concepts

### JWKS Verification
```javascript
import jwksRsa from 'jwks-rsa';

const client = jwksRsa({
  jwksUri: `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/certs`
});
```

### Bearer Token Header
```javascript
fetch('/api/data', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### JWT Parts
```
eyJhbGciOiJSUzI1NiJ9.   // Header (base64)
eyJzdWIiOiIxMjM0NTY3ODkwIn0.   // Payload (base64)
signature   // Signature
```

## Features to Try

1. **Compare verification methods** - See response times
2. **View JWKS public keys** - Understand how signing works
3. **Decode your token** - See what's inside a JWT
4. **Test without login** - See 401 Unauthorized errors
