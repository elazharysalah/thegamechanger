# Keycloak Setup Guide

Complete setup instructions for the practice realm and all clients.

## Step 1: Create the Realm

1. Login to Keycloak Admin Console: http://localhost:8080/admin
2. Click the dropdown in the top-left (shows "master")
3. Click "Create realm"
4. Realm name: `practice-realm`
5. Click "Create"

## Step 2: Create Realm Roles

Go to **Realm roles** → **Create role**

Create these roles:
- `user` - Description: "Standard user access"
- `manager` - Description: "Manager level access"  
- `admin` - Description: "Full administrator access"

## Step 3: Create Test Users

Go to **Users** → **Add user**

### User 1: alice (basic user)
- Username: `alice`
- Email: `alice@example.com`
- First name: `Alice`
- Last name: `Smith`
- Email verified: ON
- Click Create
- Go to Credentials → Set password: `password`, Temporary: OFF
- Go to Role mapping → Assign role → Select `user`

### User 2: bob (manager)
- Username: `bob`
- Email: `bob@example.com`
- First name: `Bob`
- Last name: `Jones`
- Click Create
- Credentials: `password`
- Roles: `user`, `manager`

### User 3: charlie (admin)
- Username: `charlie`
- Email: `charlie@example.com`
- First name: `Charlie`
- Last name: `Brown`
- Click Create
- Credentials: `password`
- Roles: `user`, `manager`, `admin`

## Step 4: Create Clients

### App 1 Client (Basic Auth)
1. Clients → Create client
2. Client ID: `app1-client`
3. Client authentication: **OFF**
4. Click Next → Next
5. Valid redirect URIs: `http://localhost:3000/*`
6. Web origins: `http://localhost:3000`
7. Save

### App 2 Client (RBAC)
1. Client ID: `app2-client`
2. Client authentication: **ON**
3. Valid redirect URIs: `http://localhost:3001/*`
4. Web origins: `http://localhost:3001`

### App 3 Clients (API Protection)

**Frontend client:**
1. Client ID: `app3-client`
2. Client authentication: **OFF**
3. Valid redirect URIs: `http://localhost:3002/*`
4. Web origins: `http://localhost:3002`

**API client (for introspection):**
1. Client ID: `app3-api`
2. Client authentication: **ON**
3. Copy the Client Secret from Credentials tab

### App 4 Client (Social Login)
1. Client ID: `app4-client`
2. Client authentication: **OFF**
3. Valid redirect URIs: `http://localhost:3003/*`
4. Web origins: `http://localhost:3003`

### App 5 Clients (SSO Demo)

**Portal A:**
1. Client ID: `portal-a`
2. Client authentication: **OFF**
3. Valid redirect URIs: `http://localhost:3004/*`
4. Web origins: `http://localhost:3004`

**Portal B:**
1. Client ID: `portal-b`
2. Client authentication: **OFF**
3. Valid redirect URIs: `http://localhost:3005/*`
4. Web origins: `http://localhost:3005`

### App 6 Client (Admin API)
1. Client ID: `admin-cli`
2. Client authentication: **ON**
3. Service accounts roles: **ON**
4. Save
5. Go to **Service account roles** tab
6. Click "Assign role"
7. Filter by clients → `realm-management`
8. Assign: `realm-admin` (or individual permissions)
9. Copy Client Secret from Credentials tab

## Step 5: Configure Social Login (Optional - App 4)

### Google Identity Provider
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create OAuth 2.0 credentials
3. Set redirect URI: `http://localhost:8080/realms/practice-realm/broker/google/endpoint`
4. In Keycloak: Identity Providers → Add provider → Google
5. Enter Client ID and Secret

### GitHub Identity Provider
1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Create OAuth App
3. Callback URL: `http://localhost:8080/realms/practice-realm/broker/github/endpoint`
4. In Keycloak: Identity Providers → Add provider → GitHub
5. Enter Client ID and Secret

## Quick Reference: Client Settings

| Client | Auth | Service Account | Redirect URI |
|--------|------|-----------------|--------------|
| app1-client | OFF | - | http://localhost:3000/* |
| app2-client | ON | - | http://localhost:3001/* |
| app3-client | OFF | - | http://localhost:3002/* |
| app3-api | ON | - | - |
| app4-client | OFF | - | http://localhost:3003/* |
| portal-a | OFF | - | http://localhost:3004/* |
| portal-b | OFF | - | http://localhost:3005/* |
| admin-cli | ON | ON | - |

## Verification

After setup, verify by:
1. Opening http://localhost:8080/realms/practice-realm/.well-known/openid-configuration
2. You should see the OpenID Connect configuration
3. Try logging in with a test user at any app
