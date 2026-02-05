import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import jwksRsa from 'jwks-rsa';
const app = express();
const PORT = 3020;

// Configuration
const KEYCLOAK_URL = 'http://localhost:8080';
const REALM = 'practice-realm';
const CLIENT_ID = 'app3-api';
const clientSecret = process.env.CLIENT_SECRET || 'ICiBafVSH8MzG0UVCKNPdvTwc7OZHY3u';

app.use(cors({
  origin: 'http://localhost:3002',
  credentials: true
}));
app.use(express.json());

// ============================================
// METHOD 1: JWKS Verification (Recommended)
// ============================================
// Uses Keycloak's public keys to verify tokens locally
// No network call needed for each verification (cached)

const jwksClient = jwksRsa({
  jwksUri: `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/certs`,
  cache: true,
  cacheMaxEntries: 5,
  cacheMaxAge: 600000, // 10 minutes
  rateLimit: true,
  jwksRequestsPerMinute: 10
});

function getSigningKey(header, callback) {
  jwksClient.getSigningKey(header.kid, (err, key) => {
    if (err) {
      console.error('Error getting signing key:', err);
      callback(err);
    } else {
      callback(null, key.publicKey || key.rsaPublicKey);
    }
  });
}

// Middleware: Verify token using JWKS
const verifyTokenJWKS = (req, res, next) => {
  const startTime = Date.now();
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ 
      error: 'Unauthorized',
      message: 'Missing or invalid Authorization header'
    });
  }

  const token = authHeader.split(' ')[1];

  jwt.verify(token, getSigningKey, {
    algorithms: ['RS256'],
    issuer: `${KEYCLOAK_URL}/realms/${REALM}`,
    audience: 'account' // Or your specific client
  }, (err, decoded) => {
    const verifyTime = Date.now() - startTime;
    
    if (err) {
      console.error('JWKS Verification failed:', err.message);
      return res.status(401).json({ 
        error: 'Invalid token',
        message: err.message,
        method: 'JWKS',
        verifyTime: `${verifyTime}ms`
      });
    }

    req.user = decoded;
    req.verifyMethod = 'JWKS';
    req.verifyTime = verifyTime;
    next();
  });
};

// ============================================
// METHOD 2: Token Introspection
// ============================================
// Calls Keycloak to verify the token
// Always up-to-date (catches revoked tokens)

const verifyTokenIntrospection = async (req, res, next) => {
  const startTime = Date.now();
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ 
      error: 'Unauthorized',
      message: 'Missing or invalid Authorization header'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    // You need client credentials for introspection
    const clientId = CLIENT_ID;
    const clientSecret = process.env.CLIENT_SECRET || 'ICiBafVSH8MzG0UVCKNPdvTwc7OZHY3u';

    const response = await fetch(
      `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token/introspect`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          token: token,
          client_id: clientId,
          client_secret: clientSecret
        })
      }
    );

    const data = await response.json();
    const verifyTime = Date.now() - startTime;

    if (!data.active) {
      return res.status(401).json({ 
        error: 'Invalid token',
        message: 'Token is not active or has been revoked',
        method: 'Introspection',
        verifyTime: `${verifyTime}ms`
      });
    }

    req.user = data;
    req.verifyMethod = 'Introspection';
    req.verifyTime = verifyTime;
    next();
  } catch (err) {
    console.error('Introspection failed:', err);
    res.status(500).json({ 
      error: 'Verification failed',
      message: err.message
    });
  }
};

// ============================================
// Routes
// ============================================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Protected endpoint using JWKS verification
app.get('/api/data/jwks', verifyTokenJWKS, (req, res) => {
  res.json({
    message: 'Success! Token verified using JWKS',
    method: req.verifyMethod,
    verifyTime: `${req.verifyTime}ms`,
    user: {
      username: req.user.preferred_username,
      email: req.user.email,
      name: req.user.name
    },
    tokenInfo: {
      issuer: req.user.iss,
      audience: req.user.aud,
      expiresAt: new Date(req.user.exp * 1000).toISOString(),
      issuedAt: new Date(req.user.iat * 1000).toISOString()
    },
    data: {
      items: [
        { id: 1, name: 'Item 1', value: 100 },
        { id: 2, name: 'Item 2', value: 200 },
        { id: 3, name: 'Item 3', value: 300 }
      ]
    }
  });
});

// Protected endpoint using token introspection
app.get('/api/data/introspection', verifyTokenIntrospection, (req, res) => {
  res.json({
    message: 'Success! Token verified using Introspection',
    method: req.verifyMethod,
    verifyTime: `${req.verifyTime}ms`,
    user: {
      username: req.user.username,
      email: req.user.email,
      name: req.user.name
    },
    tokenInfo: {
      active: req.user.active,
      clientId: req.user.client_id,
      expiresAt: new Date(req.user.exp * 1000).toISOString()
    },
    data: {
      items: [
        { id: 1, name: 'Secret Item A', value: 'Confidential' },
        { id: 2, name: 'Secret Item B', value: 'Top Secret' }
      ]
    }
  });
});

// Endpoint to get JWKS info (for learning)
app.get('/api/jwks-info', async (req, res) => {
  try {
    const response = await fetch(
      `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/certs`
    );
    const jwks = await response.json();
    res.json({
      message: 'Keycloak JWKS (JSON Web Key Set)',
      explanation: 'These are the public keys used to verify JWT signatures',
      jwksUri: `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/certs`,
      keys: jwks.keys.map(key => ({
        kid: key.kid,
        kty: key.kty,
        alg: key.alg,
        use: key.use,
        n: key.n?.substring(0, 50) + '...' // Truncate for display
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Endpoint to decode a token (without verification - for learning)
app.post('/api/decode-token', (req, res) => {
  const { token } = req.body;
  
  if (!token) {
    return res.status(400).json({ error: 'Token is required' });
  }

  try {
    // Decode without verifying (for educational purposes)
    const decoded = jwt.decode(token, { complete: true });
    
    res.json({
      warning: 'This endpoint decodes without verification - NEVER trust unverified tokens!',
      header: decoded.header,
      payload: {
        ...decoded.payload,
        exp_human: new Date(decoded.payload.exp * 1000).toISOString(),
        iat_human: new Date(decoded.payload.iat * 1000).toISOString()
      },
      signature: decoded.signature.substring(0, 50) + '...'
    });
  } catch (err) {
    res.status(400).json({ error: 'Invalid token format', message: err.message });
  }
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`🚀 API Protection Backend running at http://localhost:${PORT}`);
  console.log(`\n📋 Endpoints:`);
  console.log(`   GET  /api/health - Health check`);
  console.log(`   GET  /api/data/jwks - Protected (JWKS verification)`);
  console.log(`   GET  /api/data/introspection - Protected (Token introspection)`);
  console.log(`   GET  /api/jwks-info - View JWKS public keys`);
  console.log(`   POST /api/decode-token - Decode a JWT (educational)`);
});
