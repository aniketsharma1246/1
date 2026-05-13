const jwt = require('jsonwebtoken');

/**
 * Middleware to verify JWT token and protect routes
 * Extracts user info from token and attaches to request
 */
const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'No token provided. Please login first.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key');
    req.user = decoded; // Attach user data to request
    next();
  } catch (error) {
    console.error('Token verification failed:', error.message);
    res.status(401).json({
      status: 'error',
      message: 'Invalid or expired token. Please login again.'
    });
  }
};

module.exports = authMiddleware;
