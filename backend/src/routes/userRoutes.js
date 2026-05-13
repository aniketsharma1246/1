const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');

/**
 * Authentication Routes
 */

// Register a new user
router.post('/register', userController.register);

// Login user
router.post('/login', userController.login);

/**
 * Protected Routes - Require JWT token
 */

// Get user profile with order history
router.get('/profile/:id', authMiddleware, userController.getProfile);

// Update user profile
router.put('/profile/:id', authMiddleware, userController.updateProfile);

// Get user's order history
router.get('/:id/orders', authMiddleware, userController.getOrderHistory);

module.exports = router;
