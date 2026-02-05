# App 6: Keycloak Admin API

Learn how to programmatically manage users, roles, and realm settings using the Keycloak Admin REST API.

## What You'll Learn

- **Service Account Authentication**: Using client credentials grant
- **Admin REST API**: CRUD operations on Keycloak resources
- **User Management**: Create, update, delete users programmatically
- **Role Assignment**: Manage role mappings via API

## Keycloak Setup Required

### 1. Create Admin Service Client
1. Go to Clients → Create client
2. Client ID: `admin-cli`
3. Client authentication: **ON** (confidential client)
4. Service accounts roles: **ON** (this is crucial!)
5. Save and go to Credentials tab
6. Copy the Client Secret

### 2. Assign Admin Permissions
1. Go to Clients → `admin-cli` → Service account roles
2. Click "Assign role"
3. Filter by clients → select `realm-management`
4. Assign these roles:
   - `manage-users`
   - `view-users`
   - `manage-realm`
   - `view-realm`
   
   Or for full access, assign `realm-admin`

### 3. Set Environment Variable
```bash
# Windows PowerShell
$env:ADMIN_CLIENT_SECRET = "your-client-secret-here"

# Windows CMD
set ADMIN_CLIENT_SECRET=your-client-secret-here

# Linux/Mac
export ADMIN_CLIENT_SECRET=your-client-secret-here
```

### 4. (Optional) Create Frontend Client
If you want to add user authentication to the frontend:
1. Client ID: `app6-client`
2. Client authentication: **OFF**
3. Valid redirect URIs: `http://localhost:3006/*`

## Running the App

```bash
cd app6-admin-api

# Set the secret first!
$env:ADMIN_CLIENT_SECRET = "your-secret-here"

npm install
npm run dev
```

This starts:
- Frontend: http://localhost:3006
- Backend: http://localhost:3060

## API Endpoints

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/users | List all users |
| GET | /api/users/:id | Get user details |
| POST | /api/users | Create new user |
| PUT | /api/users/:id | Update user |
| DELETE | /api/users/:id | Delete user |
| POST | /api/users/:id/reset-password | Reset password |
| POST | /api/users/:id/logout | Force logout |

### Roles
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/roles | List all roles |
| GET | /api/users/:id/roles | Get user's roles |
| POST | /api/users/:id/roles | Assign roles |
| DELETE | /api/users/:id/roles | Remove roles |

## Key Concepts

### Service Account Token
```javascript
const response = await fetch(tokenUrl, {
  method: 'POST',
  body: new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: 'admin-cli',
    client_secret: SECRET
  })
});
```

### Admin API Request
```javascript
fetch(`${KEYCLOAK_URL}/admin/realms/${REALM}/users`, {
  headers: {
    'Authorization': `Bearer ${adminToken}`,
    'Content-Type': 'application/json'
  }
});
```

### Creating a User
```javascript
await adminRequest('/users', 'POST', {
  username: 'newuser',
  email: 'user@example.com',
  enabled: true,
  credentials: [{
    type: 'password',
    value: 'password123',
    temporary: false
  }]
});
```

## Features to Try

1. **List Users**: View all users in the realm
2. **Create User**: Add new users with form
3. **Toggle Status**: Enable/disable users
4. **Reset Password**: Set new password for users
5. **Manage Roles**: Assign and remove realm roles
6. **Delete Users**: Remove users from the system

## Admin API Reference

Full documentation: https://www.keycloak.org/docs-api/latest/rest-api/

Common endpoints:
- `GET /admin/realms/{realm}/users` - List users
- `POST /admin/realms/{realm}/users` - Create user
- `GET /admin/realms/{realm}/roles` - List roles
- `GET /admin/realms/{realm}/users/{id}/role-mappings` - Get role mappings
