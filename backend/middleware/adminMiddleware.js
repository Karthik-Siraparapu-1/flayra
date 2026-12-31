const crypto = require('crypto');

/**
 * Protects /admin/* endpoints using a separate server-side ADMIN_API_KEY
 * verified with constant-time comparison so it is fully isolated from regular user JWTs.
 */
const requireAdmin = (req, res, next) => {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) {
    return res.status(503).json({
      error: 'Admin API is disabled. Set ADMIN_API_KEY in backend environment variables to enable.',
    });
  }

  const provided = req.headers['x-admin-key'] || '';
  if (!provided || typeof provided !== 'string') {
    return res.status(401).json({ error: 'Admin key required' });
  }

  const a = Buffer.from(configuredKey, 'utf8');
  const b = Buffer.from(provided, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: 'Invalid admin key' });
  }

  return next();
};

module.exports = { requireAdmin };
