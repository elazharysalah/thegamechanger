# App 2: Role-Based Access Control (RBAC)

Learn how to protect routes and API endpoints based on user roles.

## What You'll Learn

- **Realm Roles vs Client Roles**: Different types of roles in Keycloak
- **Frontend Role Checking**: Conditional rendering based on roles
- **Backend Role Validation**: Protecting API endpoints with role requirements
- **JWT Role Claims**: How roles are included in access tokens

## Keycloak Setup Required

### 1. Create Realm Roles
1. Go to Realm roles → Create role
2. Create these roles:
   - `user` - Standard user access
   - `manager` - Manager-level access
   - `admin` - Full admin access

### 2. Create Client
1. Go to Clients → Create client
2. Client ID: `app2-client`
3. Client authentication: **ON** (confidential client)
4. Valid redirect URIs: `http://localhost:3001/*`
5. Web origins: `http://localhost:3001`

### 3. Assign Roles to Users
1. Go to Users → Select user → Role mapping
2. Click "Assign role"
3. Select the roles you want to assign

### 4. Test Users Setup
Create test users with different roles:

| Username | Password | Roles |
|----------|----------|-------|
| alice | password | user |
| bob | password | user, manager |
| charlie | password | user, manager, admin |

## Running the App

```bash
cd app2-rbac
npm install
npm run dev
```

This starts both:
- Frontend: http://localhost:3001
- Backend: http://localhost:3010

## API Endpoints

| Endpoint | Required Role | Description |
|----------|---------------|-------------|
| GET /api/public | None | Public endpoint |
| GET /api/protected | Any authenticated | Basic protection |
| GET /api/user/dashboard | user | User dashboard data |
| GET /api/manager/reports | manager | Manager reports |
| GET /api/admin/settings | admin | Admin settings |
| GET /api/admin/users | admin | User management |

## Key Concepts

### Checking Roles in Frontend
```javascript
const hasRole = keycloak.tokenParsed.realm_access?.roles?.includes('admin');
```

### Backend Role Middleware
```javascript
const requireRole = (...roles) => {
  return (req, res, next) => {
    const userRoles = req.user.realm_access?.roles || [];
    if (!roles.some(r => userRoles.includes(r))) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
};
```

## Features to Try

1. **Login with different users** to see different navigation options
2. **Access restricted pages** to see the access denied message
3. **Test API endpoints** directly from the home page
4. **View role badges** to understand your current permissions
