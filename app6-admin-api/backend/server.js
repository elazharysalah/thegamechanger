import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3060;

// Configuration - UPDATE THESE VALUES
const KEYCLOAK_URL = 'http://localhost:8080';
const REALM = 'practice-realm';
const ADMIN_CLIENT_ID = 'admin-cli';
const ADMIN_CLIENT_SECRET = process.env.ADMIN_CLIENT_SECRET || 'your-client-secret-here';

app.use(cors({
  origin: 'http://localhost:3006',
  credentials: true
}));
app.use(express.json());

// ============================================
// Admin Token Management
// ============================================

let adminToken = null;
let tokenExpiry = null;

// Get admin access token using client credentials
async function getAdminToken() {
  // Return cached token if still valid
  if (adminToken && tokenExpiry && Date.now() < tokenExpiry) {
    return adminToken;
  }

  try {
    const response = await fetch(
      `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: ADMIN_CLIENT_ID,
          client_secret: ADMIN_CLIENT_SECRET
        })
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to get admin token: ${error}`);
    }

    const data = await response.json();
    adminToken = data.access_token;
    // Set expiry 30 seconds before actual expiry for safety
    tokenExpiry = Date.now() + (data.expires_in - 30) * 1000;
    
    return adminToken;
  } catch (error) {
    console.error('Admin token error:', error);
    throw error;
  }
}

// Admin API request helper
async function adminRequest(endpoint, method = 'GET', body = null) {
  const token = await getAdminToken();
  
  const options = {
    method,
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(
    `${KEYCLOAK_URL}/admin/realms/${REALM}${endpoint}`,
    options
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Admin API error (${response.status}): ${error}`);
  }

  // Some endpoints return no content
  if (response.status === 204) {
    return { success: true };
  }

  return response.json();
}

// ============================================
// API Routes
// ============================================

// Get server status
app.get('/api/status', async (req, res) => {
  try {
    await getAdminToken();
    res.json({ 
      status: 'connected',
      keycloakUrl: KEYCLOAK_URL,
      realm: REALM
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'error',
      message: error.message
    });
  }
});

// List all users
app.get('/api/users', async (req, res) => {
  try {
    const { search, first = 0, max = 20 } = req.query;
    let endpoint = `/users?first=${first}&max=${max}`;
    if (search) {
      endpoint += `&search=${encodeURIComponent(search)}`;
    }
    const users = await adminRequest(endpoint);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user count
app.get('/api/users/count', async (req, res) => {
  try {
    const count = await adminRequest('/users/count');
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single user
app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await adminRequest(`/users/${req.params.id}`);
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new user
app.post('/api/users', async (req, res) => {
  try {
    const { username, email, firstName, lastName, password, enabled = true } = req.body;
    
    // Create user
    await adminRequest('/users', 'POST', {
      username,
      email,
      firstName,
      lastName,
      enabled,
      emailVerified: true,
      credentials: password ? [{
        type: 'password',
        value: password,
        temporary: false
      }] : undefined
    });

    // Get the created user
    const users = await adminRequest(`/users?username=${username}`);
    res.status(201).json(users[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user
app.put('/api/users/:id', async (req, res) => {
  try {
    const { email, firstName, lastName, enabled } = req.body;
    await adminRequest(`/users/${req.params.id}`, 'PUT', {
      email,
      firstName,
      lastName,
      enabled
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete user
app.delete('/api/users/:id', async (req, res) => {
  try {
    await adminRequest(`/users/${req.params.id}`, 'DELETE');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reset password
app.post('/api/users/:id/reset-password', async (req, res) => {
  try {
    const { password, temporary = false } = req.body;
    await adminRequest(`/users/${req.params.id}/reset-password`, 'PUT', {
      type: 'password',
      value: password,
      temporary
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user roles
app.get('/api/users/:id/roles', async (req, res) => {
  try {
    const roles = await adminRequest(`/users/${req.params.id}/role-mappings/realm`);
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get available roles
app.get('/api/roles', async (req, res) => {
  try {
    const roles = await adminRequest('/roles');
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Assign role to user
app.post('/api/users/:id/roles', async (req, res) => {
  try {
    const { roles } = req.body; // Array of role objects with id and name
    await adminRequest(`/users/${req.params.id}/role-mappings/realm`, 'POST', roles);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove role from user
app.delete('/api/users/:id/roles', async (req, res) => {
  try {
    const { roles } = req.body;
    await adminRequest(`/users/${req.params.id}/role-mappings/realm`, 'DELETE', roles);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user sessions
app.get('/api/users/:id/sessions', async (req, res) => {
  try {
    const sessions = await adminRequest(`/users/${req.params.id}/sessions`);
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Logout user (all sessions)
app.post('/api/users/:id/logout', async (req, res) => {
  try {
    await adminRequest(`/users/${req.params.id}/logout`, 'POST');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get realm info
app.get('/api/realm', async (req, res) => {
  try {
    // This endpoint requires master realm access or specific permissions
    const response = await fetch(`${KEYCLOAK_URL}/realms/${REALM}`);
    const realmInfo = await response.json();
    res.json(realmInfo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🚀 Admin API Backend running at http://localhost:${PORT}`);
  console.log(`\n📋 Endpoints:`);
  console.log(`   GET  /api/status - Check connection`);
  console.log(`   GET  /api/users - List users`);
  console.log(`   GET  /api/users/count - Get user count`);
  console.log(`   GET  /api/users/:id - Get user details`);
  console.log(`   POST /api/users - Create user`);
  console.log(`   PUT  /api/users/:id - Update user`);
  console.log(`   DELETE /api/users/:id - Delete user`);
  console.log(`   POST /api/users/:id/reset-password - Reset password`);
  console.log(`   GET  /api/users/:id/roles - Get user roles`);
  console.log(`   POST /api/users/:id/roles - Assign roles`);
  console.log(`   DELETE /api/users/:id/roles - Remove roles`);
  console.log(`   GET  /api/roles - List available roles`);
  console.log(`\n⚠️  Make sure to set ADMIN_CLIENT_SECRET environment variable!`);
});
