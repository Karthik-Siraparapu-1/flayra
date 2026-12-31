const jwt = require('jsonwebtoken');
const User = require('../models/User');

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be configured in production');
  }
  return 'dev_only_jwt_secret';
};

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, getJwtSecret());

      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({ error: 'Not authorized, user not found' });
      }
      if (user.isSuspended) {
        return res.status(403).json({
          error: user.suspendedReason
            ? `Account suspended: ${user.suspendedReason}`
            : 'Account suspended by Flayra Trust & Safety.',
        });
      }

      req.user = user;
      return next();
    } catch (error) {
      console.error('Auth verification failed:', error.message);
      return res.status(401).json({ error: 'Not authorized, token failed' });
    }
  }

  return res.status(401).json({ error: 'Not authorized, no token' });
};

module.exports = { protect, getJwtSecret };
