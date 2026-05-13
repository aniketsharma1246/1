const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * User Controller - Handles authentication and user profile operations
 */

/**
 * Register a new user
 * POST /api/auth/register
 */
exports.register = async (req, res) => {
  try {
    const { username, email, password, first_name, last_name } = req.body;

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Username, email, and password are required'
      });
    }

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        status: 'error',
        message: 'User with this email already exists'
      });
    }

    const existingUsername = await User.findByUsername(username);
    if (existingUsername) {
      return res.status(409).json({
        status: 'error',
        message: 'Username already taken'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const userId = await User.create({
      username,
      email,
      password: hashedPassword,
      first_name: first_name || '',
      last_name: last_name || ''
    });

    // Generate JWT token
    const token = jwt.sign(
      { id: userId, email, username },
      process.env.JWT_SECRET || 'your_jwt_secret_key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      status: 'success',
      message: 'User registered successfully',
      data: {
        userId,
        username,
        email,
        token
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error registering user',
      error: error.message
    });
  }
};

/**
 * Login user
 * POST /api/auth/login
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        status: 'error',
        message: 'Email and password are required'
      });
    }

    // Find user
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password'
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, username: user.username },
      process.env.JWT_SECRET || 'your_jwt_secret_key',
      { expiresIn: '7d' }
    );

    res.status(200).json({
      status: 'success',
      message: 'Login successful',
      data: {
        userId: user.id,
        username: user.username,
        email: user.email,
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error during login',
      error: error.message
    });
  }
};

/**
 * Get user profile with order history
 * GET /api/users/profile/:id
 * Requires: JWT token in header
 */
exports.getProfile = async (req, res) => {
  try {
    const userId = req.params.id;

    // Verify user is accessing their own profile or is admin
    if (req.user.id !== parseInt(userId)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view this profile'
      });
    }

    const user = await User.getUserWithOrders(userId);
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Profile retrieved successfully',
      data: user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching profile',
      error: error.message
    });
  }
};

/**
 * Update user profile
 * PUT /api/users/profile/:id
 * Requires: JWT token in header
 */
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.params.id;
    const { first_name, last_name, phone, address, city, state, postal_code, country } = req.body;

    // Verify user is updating their own profile
    if (req.user.id !== parseInt(userId)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to update this profile'
      });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Update profile
    await User.update(userId, {
      first_name: first_name || user.first_name,
      last_name: last_name || user.last_name,
      phone: phone || user.phone,
      address: address || user.address,
      city: city || user.city,
      state: state || user.state,
      postal_code: postal_code || user.postal_code,
      country: country || user.country
    });

    // Fetch updated user
    const updatedUser = await User.findById(userId);

    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error updating profile',
      error: error.message
    });
  }
};

/**
 * Get user's order history
 * GET /api/users/:id/orders
 * Requires: JWT token in header
 */
exports.getOrderHistory = async (req, res) => {
  try {
    const userId = req.params.id;

    // Verify user is accessing their own orders
    if (req.user.id !== parseInt(userId)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to view these orders'
      });
    }

    const user = await User.getUserWithOrders(userId);
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Order history retrieved successfully',
      data: user.orders
    });
  } catch (error) {
    console.error('Get order history error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching order history',
      error: error.message
    });
  }
};
