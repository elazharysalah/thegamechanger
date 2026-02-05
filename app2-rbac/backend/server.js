import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import jwksRsa from 'jwks-rsa';

const app = express();
const PORT = 3010;

// CORS configuration
app.use(cors({
  origin: 'http://localhost:3001',
  credentials: true
}));
app.use(express.json());

// Keycloak configuration
const KEYCLOAK_URL = 'http://localhost:8080';
const REALM = 'practice-realm';

// JWKS client for token verification
const jwksClient = jwksRsa({
  jwksUri: `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/certs`,
  cache: true,
  cacheMaxEntries: 5,
  cacheMaxAge: 600000 // 10 minutes
});

// Get signing key from JWKS
function getKey(header, callback) {
  jwksClient.getSigningKey(header.kid, (err, key) => {
    if (err) {
      callback(err);
    } else {
      const signingKey = key.publicKey || key.rsaPublicKey;
      callback(null, signingKey);
    }
  });
}

// Middleware: Verify JWT token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];

  jwt.verify(token, getKey, {
    algorithms: ['RS256'],
    issuer: `${KEYCLOAK_URL}/realms/${REALM}`
  }, (err, decoded) => {
    if (err) {
      console.error('Token verification failed:', err.message);
      return res.status(401).json({ error: 'Invalid token', details: err.message });
    }
    req.user = decoded;
    next();
  });
};

// Middleware: Check for specific role
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    // Check realm roles
    const realmRoles = req.user.realm_access?.roles || [];
    
    // Check client roles (for app2-client)
    const clientRoles = req.user.resource_access?.['app2-client']?.roles || [];
    
    // Combine all roles
    const userRoles = [...realmRoles, ...clientRoles];
    
    const hasRole = roles.some(role => userRoles.includes(role));
    
    if (!hasRole) {
      return res.status(403).json({ 
        error: 'Forbidden', 
        message: `Required role(s): ${roles.join(' or ')}`,
        yourRoles: userRoles
      });
    }
    
    next();
  };
};

// Routes

// Public endpoint - no auth required
app.get('/api/public', (req, res) => {
  res.json({ 
    message: 'This is a public endpoint',
    timestamp: new Date().toISOString()
  });
});

// Protected endpoint - any authenticated user
app.get('/api/protected', verifyToken, (req, res) => {
  res.json({ 
    message: 'Welcome! You are authenticated.',
    user: req.user.preferred_username,
    email: req.user.email,
    roles: {
      realm: req.user.realm_access?.roles || [],
      client: req.user.resource_access?.['app2-client']?.roles || []
    }
  });
});

// User endpoint - requires 'user' role
app.get('/api/user/dashboard', verifyToken, requireRole('user'), (req, res) => {
  res.json({ 
    message: 'Welcome to the User Dashboard!',
    data: {
      notifications: 3,
      tasks: ['Complete profile', 'Review settings', 'Check messages'],
      lastLogin: new Date().toISOString()
    }
  });
});

// Manager endpoint - requires 'manager' role
app.get('/api/manager/reports', verifyToken, requireRole('manager'), (req, res) => {
  res.json({ 
    message: 'Manager Reports Dashboard',
    data: {
      teamSize: 5,
      pendingApprovals: 2,
      reports: [
        { id: 1, title: 'Q1 Performance', status: 'Ready' },
        { id: 2, title: 'Team Metrics', status: 'In Progress' }
      ]
    }
  });
});

// Admin endpoint - requires 'admin' role
app.get('/api/admin/settings', verifyToken, requireRole('admin'), (req, res) => {
  res.json({ 
    message: 'Admin Control Panel',
    data: {
      totalUsers: 150,
      activeUsers: 42,
      systemStatus: 'Healthy',
      settings: {
        maintenanceMode: false,
        debugMode: false,
        maxUploadSize: '10MB'
      }
    }
  });
});

// Admin can also manage users
app.get('/api/admin/users', verifyToken, requireRole('admin'), (req, res) => {
  res.json({ 
    message: 'User Management',
    users: [
      { id: 1, username: 'alice', role: 'user', status: 'active' },
      { id: 2, username: 'bob', role: 'manager', status: 'active' },
      { id: 3, username: 'charlie', role: 'admin', status: 'active' }
    ]
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`🚀 RBAC Backend running at http://localhost:${PORT}`);
  console.log(`📋 Endpoints:`);
  console.log(`   GET /api/public - No auth required`);
  console.log(`   GET /api/protected - Any authenticated user`);
  console.log(`   GET /api/user/dashboard - Requires 'user' role`);
  console.log(`   GET /api/manager/reports - Requires 'manager' role`);
  console.log(`   GET /api/admin/settings - Requires 'admin' role`);
});
