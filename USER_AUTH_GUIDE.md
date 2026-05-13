# RedStore E-Commerce User Authentication & Profile System

## Overview
This document explains how the user login, registration, and profile management system works in the RedStore e-commerce application.

## Features Implemented

### 1. User Registration
- Users can create a new account with username, email, and password
- Password is hashed using bcryptjs for security
- Users can optionally provide first name and last name during registration

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "secure_password",
  "first_name": "John",
  "last_name": "Doe"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "User registered successfully",
  "data": {
    "userId": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "token": "JWT_TOKEN_HERE"
  }
}
```

### 2. User Login
- Users can log in with email and password
- JWT token is generated for session management
- Token is valid for 7 days

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "secure_password"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Login successful",
  "data": {
    "userId": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "token": "JWT_TOKEN_HERE"
  }
}
```

### 3. User Profile Management
- Users can view their complete profile with the following information:
  - Username and Email
  - First Name and Last Name
  - Phone Number
  - Address (Street, City, State, Postal Code, Country)
  - Account Creation Date

- Users can edit and update their profile information

**Get Profile Endpoint:** `GET /api/users/profile/:userId`

**Update Profile Endpoint:** `PUT /api/users/profile/:userId`

**Request Body for Update:**
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+1-555-0123",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "postal_code": "10001",
  "country": "USA"
}
```

### 4. Order History
- Users can view their complete order history with:
  - Order ID and Order Status
  - Order Date
  - Total Amount
  - Shipping Address
  - Item Details (Product Name, Quantity, Price at Purchase)

**Endpoint:** `GET /api/users/:userId/orders`

**Response:**
```json
{
  "status": "success",
  "message": "Profile retrieved successfully",
  "data": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "+1-555-0123",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "postal_code": "10001",
    "country": "USA",
    "orders": [
      {
        "id": 100,
        "total_amount": 99.99,
        "status": "delivered",
        "shipping_address": "123 Main St, New York, NY 10001",
        "created_at": "2024-05-10T10:30:00Z",
        "items": [
          {
            "id": 1,
            "name": "Blue T-Shirt",
            "quantity": 2,
            "price_at_purchase": 25.00,
            "subtotal": 50.00
          }
        ]
      }
    ]
  }
}
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    city VARCHAR(50),
    state VARCHAR(50),
    postal_code VARCHAR(20),
    country VARCHAR(50),
    role ENUM('user', 'admin') DEFAULT 'user',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Orders Table
```sql
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    shipping_address TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Order Items Table
```sql
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price_at_purchase DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
```

## Frontend Files

### 1. register.html
- Registration form for new users
- Collects: username, email, password, first_name, last_name
- Saves token and user info to localStorage
- Redirects to profile page after successful registration

### 2. login.html
- Login form for existing users
- Collects: email, password
- Saves token and user info to localStorage
- Redirects to profile page after successful login

### 3. profile.html
- Displays user profile information
- Shows order history with detailed order items
- Allows users to edit and update their profile
- Logout functionality
- Protected route (requires valid JWT token)

### 4. js/auth.js
- Authentication utility functions
- Functions: isUserLoggedIn(), getCurrentUser(), loginUser(), registerUser(), getUserProfile(), updateUserProfile(), getUserOrders(), logoutUser()

## Authentication Flow

### 1. Registration Flow
```
User fills registration form
  ↓
POST /api/auth/register
  ↓
Backend validates and hashes password
  ↓
User record created in database
  ↓
JWT token generated
  ↓
Token and user info saved to localStorage
  ↓
Redirect to profile page
```

### 2. Login Flow
```
User fills login form
  ↓
POST /api/auth/login
  ↓
Backend validates email and password
  ↓
JWT token generated
  ↓
Token and user info saved to localStorage
  ↓
Redirect to profile page
```

### 3. Profile Access Flow
```
User visits profile page
  ↓
Check if token exists in localStorage
  ↓
If no token → Redirect to login
  ↓
If token exists → GET /api/users/profile/:userId with Authorization header
  ↓
Backend verifies JWT token
  ↓
Fetch user profile and order history
  ↓
Display profile information and orders
```

## Security Features

1. **Password Hashing**: Passwords are hashed using bcryptjs with 10 salt rounds
2. **JWT Authentication**: Protected routes require valid JWT token in Authorization header
3. **Token Expiration**: JWT tokens expire after 7 days
4. **CORS**: Cross-Origin Resource Sharing is enabled for frontend-backend communication
5. **Helmet**: Security headers are set using Helmet middleware

## How to Use

### 1. Register a New Account
1. Navigate to `register.html`
2. Fill in the registration form
3. Click "Register"
4. You'll be redirected to your profile page

### 2. Login to Existing Account
1. Navigate to `login.html`
2. Enter your email and password
3. Click "Login"
4. You'll be redirected to your profile page

### 3. View Your Profile
1. After logging in, you'll see your profile information
2. View your order history with all details
3. Each order shows:
   - Order ID
   - Order Status (pending, processing, shipped, delivered, cancelled)
   - Order Date
   - Total Amount
   - Shipping Address
   - List of items purchased

### 4. Edit Your Profile
1. Click "Edit Profile" button on the profile page
2. Update your information (phone, address, city, etc.)
3. Click "Save Changes"
4. Your profile will be updated immediately

### 5. Logout
1. Click the "Logout" button in the top-right corner
2. You'll be redirected to the login page

## API Endpoints Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---|
| POST | /api/auth/register | Register new user | No |
| POST | /api/auth/login | Login user | No |
| GET | /api/users/profile/:id | Get user profile with orders | Yes |
| PUT | /api/users/profile/:id | Update user profile | Yes |
| GET | /api/users/:id/orders | Get user order history | Yes |

## Testing the System

### Test Register Endpoint
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "first_name": "Test",
    "last_name": "User"
  }'
```

### Test Login Endpoint
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Test Get Profile Endpoint
```bash
curl -X GET http://localhost:5000/api/users/profile/1 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Test Update Profile Endpoint
```bash
curl -X PUT http://localhost:5000/api/users/profile/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "first_name": "Updated",
    "phone": "+1-555-0123",
    "address": "123 New St",
    "city": "Boston",
    "state": "MA",
    "postal_code": "02101",
    "country": "USA"
  }'
```

## Files Created/Modified

### Backend Files Created:
- `/backend/src/middleware/authMiddleware.js` - JWT authentication middleware
- `/backend/src/models/User.js` - User database model
- `/backend/src/controllers/userController.js` - User controller with auth logic
- `/backend/src/routes/userRoutes.js` - User routes

### Backend Files Modified:
- `/backend/database/schema.sql` - Added profile fields to users table
- `/backend/src/app.js` - Added user routes

### Frontend Files Created:
- `/login.html` - User login page
- `/register.html` - User registration page
- `/profile.html` - User profile and order history page
- `/js/auth.js` - Authentication utility functions

## Troubleshooting

### Issue: "Invalid or expired token"
- Make sure the token is stored in localStorage
- Token might have expired (valid for 7 days)
- Try logging in again

### Issue: "CORS error"
- Make sure backend is running on port 5000
- Check that CORS middleware is enabled in app.js

### Issue: "Database connection failed"
- Verify MySQL is running
- Check database credentials in `.env` file
- Run `npm run db:setup` to initialize database

## Next Steps

To complete the e-commerce system, you should also implement:
1. Product listing and details endpoints
2. Shopping cart functionality
3. Order creation and payment processing
4. Product reviews and ratings
5. Admin dashboard for order management

