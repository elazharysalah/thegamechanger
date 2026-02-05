import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

// Hook to check user roles
function useRoles(keycloak) {
  const [roles, setRoles] = useState([]);
  
  useEffect(() => {
    if (keycloak.authenticated && keycloak.tokenParsed) {
      const realmRoles = keycloak.tokenParsed.realm_access?.roles || [];
      const clientRoles = keycloak.tokenParsed.resource_access?.['app2-client']?.roles || [];
      setRoles([...realmRoles, ...clientRoles]);
    } else {
      setRoles([]);
    }
  }, [keycloak.authenticated, keycloak.tokenParsed]);
  
  const hasRole = (role) => roles.includes(role);
  const hasAnyRole = (...checkRoles) => checkRoles.some(r => roles.includes(r));
  
  return { roles, hasRole, hasAnyRole };
}

// Protected Route component
function ProtectedRoute({ keycloak, requiredRole, children }) {
  const { hasRole } = useRoles(keycloak);
  
  if (!keycloak.authenticated) {
    return <Navigate to="/" replace />;
  }
  
  if (requiredRole && !hasRole(requiredRole)) {
    return (
      <div className="card error">
        <h2>🚫 Access Denied</h2>
        <p>You don't have the required role: <strong>{requiredRole}</strong></p>
        <Link to="/" className="btn btn-secondary">Go Home</Link>
      </div>
    );
  }
  
  return children;
}

// Navigation component
function Navigation({ keycloak }) {
  const { hasRole } = useRoles(keycloak);
  
  return (
    <nav className="nav">
      <div className="nav-brand">🔐 RBAC Demo</div>
      <div className="nav-links">
        <Link to="/" className="nav-link">Home</Link>
        {keycloak.authenticated && (
          <>
            {hasRole('user') && (
              <Link to="/user" className="nav-link">User Dashboard</Link>
            )}
            {hasRole('manager') && (
              <Link to="/manager" className="nav-link">Manager</Link>
            )}
            {hasRole('admin') && (
              <Link to="/admin" className="nav-link">Admin</Link>
            )}
          </>
        )}
      </div>
      <div className="nav-actions">
        {keycloak.authenticated ? (
          <>
            <span className="nav-user">{keycloak.tokenParsed?.preferred_username}</span>
            <button 
              className="btn btn-small btn-danger"
              onClick={() => keycloak.logout()}
            >
              Logout
            </button>
          </>
        ) : (
          <button 
            className="btn btn-small btn-primary"
            onClick={() => keycloak.login()}
          >
            Login
          </button>
        )}
      </div>
    </nav>
  );
}

// Home page
function Home({ keycloak }) {
  const { roles } = useRoles(keycloak);
  const [apiResponse, setApiResponse] = useState(null);
  
  const callApi = async (endpoint) => {
    try {
      const headers = {};
      if (keycloak.token) {
        headers['Authorization'] = `Bearer ${keycloak.token}`;
      }
      
      const res = await fetch(`/api${endpoint}`, { headers });
      const data = await res.json();
      setApiResponse({ endpoint, status: res.status, data });
    } catch (err) {
      setApiResponse({ endpoint, error: err.message });
    }
  };
  
  return (
    <div className="page">
      <h1>Role-Based Access Control Demo</h1>
      
      {!keycloak.authenticated ? (
        <div className="card">
          <h2>Welcome!</h2>
          <p>Please login to access protected features.</p>
          <button className="btn btn-primary" onClick={() => keycloak.login()}>
            Login with Keycloak
          </button>
        </div>
      ) : (
        <>
          <div className="card success">
            <h2>✅ Logged in as {keycloak.tokenParsed?.preferred_username}</h2>
            <div className="roles-display">
              <strong>Your Roles:</strong>
              <div className="role-badges">
                {roles.length > 0 ? (
                  roles.map(role => (
                    <span key={role} className={`badge badge-${role}`}>{role}</span>
                  ))
                ) : (
                  <span className="badge badge-none">No roles assigned</span>
                )}
              </div>
            </div>
          </div>
          
          <div className="card">
            <h2>🧪 Test API Endpoints</h2>
            <p>Try calling different endpoints to see role-based protection in action:</p>
            <div className="button-group">
              <button className="btn btn-secondary" onClick={() => callApi('/public')}>
                Public (No Auth)
              </button>
              <button className="btn btn-secondary" onClick={() => callApi('/protected')}>
                Protected (Any User)
              </button>
              <button className="btn btn-secondary" onClick={() => callApi('/user/dashboard')}>
                User Dashboard
              </button>
              <button className="btn btn-secondary" onClick={() => callApi('/manager/reports')}>
                Manager Reports
              </button>
              <button className="btn btn-secondary" onClick={() => callApi('/admin/settings')}>
                Admin Settings
              </button>
            </div>
            
            {apiResponse && (
              <div className={`api-response ${apiResponse.status === 200 ? 'success' : 'error'}`}>
                <h4>Response from {apiResponse.endpoint}</h4>
                <p className="status">Status: {apiResponse.status || 'Error'}</p>
                <pre>{JSON.stringify(apiResponse.data || apiResponse.error, null, 2)}</pre>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// User Dashboard
function UserDashboard({ keycloak }) {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    fetch('/api/user/dashboard', {
      headers: { 'Authorization': `Bearer ${keycloak.token}` }
    })
      .then(res => res.json())
      .then(setData)
      .catch(console.error);
  }, [keycloak.token]);
  
  return (
    <div className="page">
      <h1>👤 User Dashboard</h1>
      <div className="card">
        <h2>Welcome, {keycloak.tokenParsed?.preferred_username}!</h2>
        {data && (
          <div className="dashboard-content">
            <div className="stat-card">
              <span className="stat-number">{data.data.notifications}</span>
              <span className="stat-label">Notifications</span>
            </div>
            <div className="tasks">
              <h3>Your Tasks</h3>
              <ul>
                {data.data.tasks.map((task, i) => (
                  <li key={i}>{task}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Manager Dashboard
function ManagerDashboard({ keycloak }) {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    fetch('/api/manager/reports', {
      headers: { 'Authorization': `Bearer ${keycloak.token}` }
    })
      .then(res => res.json())
      .then(setData)
      .catch(console.error);
  }, [keycloak.token]);
  
  return (
    <div className="page">
      <h1>📊 Manager Dashboard</h1>
      <div className="card">
        {data && (
          <div className="dashboard-content">
            <div className="stats-row">
              <div className="stat-card">
                <span className="stat-number">{data.data.teamSize}</span>
                <span className="stat-label">Team Members</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">{data.data.pendingApprovals}</span>
                <span className="stat-label">Pending Approvals</span>
              </div>
            </div>
            <h3>Reports</h3>
            <table className="data-table">
              <thead>
                <tr><th>ID</th><th>Title</th><th>Status</th></tr>
              </thead>
              <tbody>
                {data.data.reports.map(r => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{r.title}</td>
                    <td><span className="badge">{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// Admin Dashboard
function AdminDashboard({ keycloak }) {
  const [data, setData] = useState(null);
  const [users, setUsers] = useState(null);
  
  useEffect(() => {
    Promise.all([
      fetch('/api/admin/settings', {
        headers: { 'Authorization': `Bearer ${keycloak.token}` }
      }).then(res => res.json()),
      fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${keycloak.token}` }
      }).then(res => res.json())
    ]).then(([settingsData, usersData]) => {
      setData(settingsData);
      setUsers(usersData);
    }).catch(console.error);
  }, [keycloak.token]);
  
  return (
    <div className="page">
      <h1>⚙️ Admin Control Panel</h1>
      
      {data && (
        <div className="card">
          <h2>System Overview</h2>
          <div className="stats-row">
            <div className="stat-card">
              <span className="stat-number">{data.data.totalUsers}</span>
              <span className="stat-label">Total Users</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{data.data.activeUsers}</span>
              <span className="stat-label">Active Now</span>
            </div>
            <div className="stat-card">
              <span className="stat-number status-healthy">{data.data.systemStatus}</span>
              <span className="stat-label">System Status</span>
            </div>
          </div>
        </div>
      )}
      
      {users && (
        <div className="card">
          <h2>User Management</h2>
          <table className="data-table">
            <thead>
              <tr><th>ID</th><th>Username</th><th>Role</th><th>Status</th></tr>
            </thead>
            <tbody>
              {users.users.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.username}</td>
                  <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                  <td><span className="badge badge-active">{u.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// Main App
function App({ keycloak }) {
  return (
    <div className="app">
      <Navigation keycloak={keycloak} />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home keycloak={keycloak} />} />
          <Route 
            path="/user" 
            element={
              <ProtectedRoute keycloak={keycloak} requiredRole="user">
                <UserDashboard keycloak={keycloak} />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/manager" 
            element={
              <ProtectedRoute keycloak={keycloak} requiredRole="manager">
                <ManagerDashboard keycloak={keycloak} />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute keycloak={keycloak} requiredRole="admin">
                <AdminDashboard keycloak={keycloak} />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
