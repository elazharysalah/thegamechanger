import { useState, useEffect } from 'react';

function App() {
  const [status, setStatus] = useState(null);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userRoles, setUserRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form states
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    firstName: '',
    lastName: '',
    password: ''
  });

  // Check connection status
  useEffect(() => {
    checkStatus();
    loadRoles();
  }, []);

  const checkStatus = async () => {
    try {
      const res = await fetch('/api/status');
      const data = await res.json();
      setStatus(data);
      if (data.status === 'connected') {
        loadUsers();
      }
    } catch (err) {
      setStatus({ status: 'error', message: 'Cannot connect to backend' });
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const endpoint = searchTerm 
        ? `/api/users?search=${encodeURIComponent(searchTerm)}`
        : '/api/users';
      const res = await fetch(endpoint);
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      showMessage('Failed to load users', 'error');
    }
    setLoading(false);
  };

  const loadRoles = async () => {
    try {
      const res = await fetch('/api/roles');
      const data = await res.json();
      setRoles(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load roles');
    }
  };

  const loadUserRoles = async (userId) => {
    try {
      const res = await fetch(`/api/users/${userId}/roles`);
      const data = await res.json();
      setUserRoles(Array.isArray(data) ? data : []);
    } catch (err) {
      setUserRoles([]);
    }
  };

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  const selectUser = async (user) => {
    setSelectedUser(user);
    await loadUserRoles(user.id);
  };

  const createUser = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });
      if (res.ok) {
        showMessage('User created successfully');
        setShowCreateForm(false);
        setNewUser({ username: '', email: '', firstName: '', lastName: '', password: '' });
        loadUsers();
      } else {
        const error = await res.json();
        showMessage(error.error || 'Failed to create user', 'error');
      }
    } catch (err) {
      showMessage('Failed to create user', 'error');
    }
    setLoading(false);
  };

  const deleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    try {
      const res = await fetch(`/api/users/${userId}`, { method: 'DELETE' });
      if (res.ok) {
        showMessage('User deleted');
        setSelectedUser(null);
        loadUsers();
      }
    } catch (err) {
      showMessage('Failed to delete user', 'error');
    }
  };

  const resetPassword = async (userId) => {
    const password = prompt('Enter new password:');
    if (!password) return;

    try {
      const res = await fetch(`/api/users/${userId}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, temporary: false })
      });
      if (res.ok) {
        showMessage('Password reset successfully');
      }
    } catch (err) {
      showMessage('Failed to reset password', 'error');
    }
  };

  const toggleRole = async (role, hasRole) => {
    if (!selectedUser) return;

    try {
      const res = await fetch(`/api/users/${selectedUser.id}/roles`, {
        method: hasRole ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roles: [{ id: role.id, name: role.name }] })
      });
      if (res.ok) {
        showMessage(`Role ${hasRole ? 'removed' : 'assigned'}`);
        loadUserRoles(selectedUser.id);
      }
    } catch (err) {
      showMessage('Failed to update role', 'error');
    }
  };

  const toggleUserEnabled = async (user) => {
    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ...user,
          enabled: !user.enabled 
        })
      });
      if (res.ok) {
        showMessage(`User ${user.enabled ? 'disabled' : 'enabled'}`);
        loadUsers();
        if (selectedUser?.id === user.id) {
          setSelectedUser({ ...user, enabled: !user.enabled });
        }
      }
    } catch (err) {
      showMessage('Failed to update user', 'error');
    }
  };

  return (
    <div className="container">
      <header>
        <h1>👑 Keycloak Admin API</h1>
        <p className="subtitle">App 6: Programmatic User Management</p>
      </header>

      {/* Status Indicator */}
      <div className={`status-bar ${status?.status || 'loading'}`}>
        {status?.status === 'connected' ? (
          <>
            <span className="status-dot"></span>
            Connected to {status.keycloakUrl} / {status.realm}
          </>
        ) : status?.status === 'error' ? (
          <>
            <span className="status-dot error"></span>
            {status.message}
          </>
        ) : (
          'Connecting...'
        )}
      </div>

      {/* Message Toast */}
      {message && (
        <div className={`toast ${message.type}`}>
          {message.text}
        </div>
      )}

      {status?.status === 'connected' && (
        <div className="main-content">
          {/* Users Panel */}
          <div className="panel users-panel">
            <div className="panel-header">
              <h2>👥 Users</h2>
              <button 
                className="btn btn-primary btn-small"
                onClick={() => setShowCreateForm(true)}
              >
                + New User
              </button>
            </div>

            <div className="search-bar">
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
              />
              <button onClick={loadUsers}>Search</button>
            </div>

            <div className="users-list">
              {loading ? (
                <div className="loading">Loading...</div>
              ) : users.length === 0 ? (
                <div className="empty">No users found</div>
              ) : (
                users.map(user => (
                  <div 
                    key={user.id}
                    className={`user-item ${selectedUser?.id === user.id ? 'selected' : ''}`}
                    onClick={() => selectUser(user)}
                  >
                    <div className="user-avatar">
                      {user.username?.charAt(0).toUpperCase()}
                    </div>
                    <div className="user-details">
                      <span className="username">{user.username}</span>
                      <span className="email">{user.email || 'No email'}</span>
                    </div>
                    <span className={`status-badge ${user.enabled ? 'enabled' : 'disabled'}`}>
                      {user.enabled ? 'Active' : 'Disabled'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* User Details Panel */}
          <div className="panel details-panel">
            {selectedUser ? (
              <>
                <div className="panel-header">
                  <h2>User Details</h2>
                  <div className="actions">
                    <button 
                      className="btn btn-secondary btn-small"
                      onClick={() => toggleUserEnabled(selectedUser)}
                    >
                      {selectedUser.enabled ? 'Disable' : 'Enable'}
                    </button>
                    <button 
                      className="btn btn-secondary btn-small"
                      onClick={() => resetPassword(selectedUser.id)}
                    >
                      Reset Password
                    </button>
                    <button 
                      className="btn btn-danger btn-small"
                      onClick={() => deleteUser(selectedUser.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <div className="details-grid">
                  <div className="detail-item">
                    <label>ID</label>
                    <code>{selectedUser.id}</code>
                  </div>
                  <div className="detail-item">
                    <label>Username</label>
                    <span>{selectedUser.username}</span>
                  </div>
                  <div className="detail-item">
                    <label>Email</label>
                    <span>{selectedUser.email || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <label>First Name</label>
                    <span>{selectedUser.firstName || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Last Name</label>
                    <span>{selectedUser.lastName || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Created</label>
                    <span>{selectedUser.createdTimestamp 
                      ? new Date(selectedUser.createdTimestamp).toLocaleDateString()
                      : 'N/A'}</span>
                  </div>
                </div>

                <div className="roles-section">
                  <h3>Roles</h3>
                  <div className="roles-grid">
                    {roles.filter(r => !r.name.startsWith('default-')).map(role => {
                      const hasRole = userRoles.some(ur => ur.id === role.id);
                      return (
                        <button
                          key={role.id}
                          className={`role-chip ${hasRole ? 'active' : ''}`}
                          onClick={() => toggleRole(role, hasRole)}
                        >
                          {hasRole ? '✓ ' : ''}{role.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div className="empty-state">
                <span className="empty-icon">👆</span>
                <p>Select a user to view details</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {showCreateForm && (
        <div className="modal-overlay" onClick={() => setShowCreateForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Create New User</h2>
            <form onSubmit={createUser}>
              <div className="form-group">
                <label>Username *</label>
                <input
                  type="text"
                  value={newUser.username}
                  onChange={e => setNewUser(prev => ({ ...prev, username: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={e => setNewUser(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>First Name</label>
                  <input
                    type="text"
                    value={newUser.firstName}
                    onChange={e => setNewUser(prev => ({ ...prev, firstName: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input
                    type="text"
                    value={newUser.lastName}
                    onChange={e => setNewUser(prev => ({ ...prev, lastName: e.target.value }))}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={e => setNewUser(prev => ({ ...prev, password: e.target.value }))}
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="card">
        <h3>📚 What You're Learning</h3>
        <div className="learning-grid">
          <div>
            <h4>Service Account Auth</h4>
            <p>Using client credentials grant to get admin access tokens</p>
          </div>
          <div>
            <h4>Admin REST API</h4>
            <p>CRUD operations on users, roles, and realm settings</p>
          </div>
          <div>
            <h4>User Management</h4>
            <p>Creating users, resetting passwords, assigning roles</p>
          </div>
          <div>
            <h4>Role Assignment</h4>
            <p>Managing realm roles and role mappings</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
