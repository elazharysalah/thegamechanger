import { useState } from 'react';

function App({ keycloak }) {
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [jwksInfo, setJwksInfo] = useState(null);
  const [decodedToken, setDecodedToken] = useState(null);

  // API call helper
  const callApi = async (endpoint, method = 'GET', body = null, includeAuth = true) => {
    setLoading(true);
    const startTime = Date.now();
    
    try {
      const headers = { 'Content-Type': 'application/json' };
      
      if (includeAuth && keycloak.token) {
        headers['Authorization'] = `Bearer ${keycloak.token}`;
      }

      const options = { method, headers };
      if (body) {
        options.body = JSON.stringify(body);
      }

      const res = await fetch(`/api${endpoint}`, options);
      const data = await res.json();
      const responseTime = Date.now() - startTime;

      const newResponse = {
        id: Date.now(),
        endpoint,
        status: res.status,
        statusText: res.statusText,
        responseTime: `${responseTime}ms`,
        data,
        timestamp: new Date().toLocaleTimeString()
      };

      setResponses(prev => [newResponse, ...prev.slice(0, 4)]);
      return data;
    } catch (err) {
      const newResponse = {
        id: Date.now(),
        endpoint,
        status: 'Error',
        error: err.message,
        timestamp: new Date().toLocaleTimeString()
      };
      setResponses(prev => [newResponse, ...prev.slice(0, 4)]);
    } finally {
      setLoading(false);
    }
  };

  // Load JWKS info
  const loadJwksInfo = async () => {
    const data = await callApi('/jwks-info', 'GET', null, false);
    if (data) setJwksInfo(data);
  };

  // Decode current token
  const decodeCurrentToken = async () => {
    if (!keycloak.token) {
      alert('Please login first to get a token');
      return;
    }
    const data = await callApi('/decode-token', 'POST', { token: keycloak.token }, false);
    if (data) setDecodedToken(data);
  };

  return (
    <div className="container">
      <header>
        <h1>🔒 API Protection with JWT</h1>
        <p className="subtitle">App 3: Learn JWT verification methods</p>
      </header>

      {/* Auth Section */}
      <div className="card">
        <div className="auth-section">
          {keycloak.authenticated ? (
            <>
              <span className="auth-status success">
                ✅ Logged in as {keycloak.tokenParsed?.preferred_username}
              </span>
              <button className="btn btn-danger" onClick={() => keycloak.logout()}>
                Logout
              </button>
            </>
          ) : (
            <>
              <span className="auth-status">Not authenticated</span>
              <button className="btn btn-primary" onClick={() => keycloak.login()}>
                Login with Keycloak
              </button>
            </>
          )}
        </div>
      </div>

      {/* Verification Methods Comparison */}
      <div className="card">
        <h2>🧪 Compare Verification Methods</h2>
        <div className="comparison-grid">
          <div className="method-card">
            <h3>JWKS Verification</h3>
            <p>Verifies tokens locally using Keycloak's public keys</p>
            <ul className="pros-cons">
              <li className="pro">✅ Fast (keys are cached)</li>
              <li className="pro">✅ No network call per request</li>
              <li className="con">❌ Won't catch revoked tokens immediately</li>
            </ul>
            <button 
              className="btn btn-primary"
              onClick={() => callApi('/data/jwks')}
              disabled={!keycloak.authenticated || loading}
            >
              Test JWKS Verification
            </button>
          </div>
          
          <div className="method-card">
            <h3>Token Introspection</h3>
            <p>Calls Keycloak to verify each token</p>
            <ul className="pros-cons">
              <li className="pro">✅ Always up-to-date</li>
              <li className="pro">✅ Catches revoked tokens</li>
              <li className="con">❌ Slower (network call each time)</li>
            </ul>
            <button 
              className="btn btn-primary"
              onClick={() => callApi('/data/introspection')}
              disabled={!keycloak.authenticated || loading}
            >
              Test Introspection
            </button>
          </div>
        </div>
      </div>

      {/* Token Exploration */}
      <div className="card">
        <h2>🔍 Token Exploration</h2>
        <div className="button-group">
          <button 
            className="btn btn-secondary"
            onClick={loadJwksInfo}
            disabled={loading}
          >
            View JWKS Public Keys
          </button>
          <button 
            className="btn btn-secondary"
            onClick={decodeCurrentToken}
            disabled={!keycloak.authenticated || loading}
          >
            Decode My Token
          </button>
        </div>

        {jwksInfo && (
          <div className="info-panel">
            <h4>JWKS Information</h4>
            <p className="hint">{jwksInfo.explanation}</p>
            <p><strong>JWKS URI:</strong> <code>{jwksInfo.jwksUri}</code></p>
            <h5>Public Keys:</h5>
            {jwksInfo.keys?.map((key, i) => (
              <div key={i} className="key-info">
                <span><strong>Key ID:</strong> {key.kid}</span>
                <span><strong>Algorithm:</strong> {key.alg}</span>
                <span><strong>Type:</strong> {key.kty}</span>
                <span><strong>Use:</strong> {key.use}</span>
              </div>
            ))}
          </div>
        )}

        {decodedToken && (
          <div className="info-panel warning">
            <h4>⚠️ {decodedToken.warning}</h4>
            <div className="token-parts">
              <div className="token-part">
                <h5>Header</h5>
                <pre>{JSON.stringify(decodedToken.header, null, 2)}</pre>
              </div>
              <div className="token-part">
                <h5>Payload</h5>
                <pre>{JSON.stringify(decodedToken.payload, null, 2)}</pre>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Current Token Display */}
      {keycloak.authenticated && (
        <div className="card">
          <h2>🎫 Your Current Access Token</h2>
          <div className="token-display">
            <code>{keycloak.token}</code>
          </div>
          <p className="hint">
            This Bearer token is sent with each API request in the Authorization header
          </p>
        </div>
      )}

      {/* API Responses */}
      {responses.length > 0 && (
        <div className="card">
          <h2>📡 API Responses</h2>
          <div className="responses">
            {responses.map(response => (
              <div 
                key={response.id} 
                className={`response ${response.status === 200 ? 'success' : 'error'}`}
              >
                <div className="response-header">
                  <span className="endpoint">{response.endpoint}</span>
                  <span className={`status status-${response.status}`}>
                    {response.status} {response.statusText}
                  </span>
                  <span className="time">{response.responseTime}</span>
                  <span className="timestamp">{response.timestamp}</span>
                </div>
                <pre className="response-body">
                  {JSON.stringify(response.data || response.error, null, 2)}
                </pre>
              </div>
            ))}
          </div>
          <button 
            className="btn btn-secondary"
            onClick={() => setResponses([])}
          >
            Clear Responses
          </button>
        </div>
      )}

      {/* Learning Section */}
      <footer className="card">
        <h2>📚 What You're Learning</h2>
        <div className="learning-grid">
          <div>
            <h4>JWKS (JSON Web Key Set)</h4>
            <p>A set of public keys used to verify JWT signatures. Keycloak publishes these at a well-known endpoint.</p>
          </div>
          <div>
            <h4>Token Introspection</h4>
            <p>RFC 7662 standard for checking token validity. Useful when you need real-time revocation checking.</p>
          </div>
          <div>
            <h4>Bearer Authentication</h4>
            <p>The token is sent in the Authorization header: <code>Authorization: Bearer &lt;token&gt;</code></p>
          </div>
          <div>
            <h4>JWT Structure</h4>
            <p>Three parts: Header (algorithm), Payload (claims), Signature (verification)</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
