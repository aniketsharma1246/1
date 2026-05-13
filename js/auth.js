/**
 * Authentication utilities for RedStore frontend
 */

const AUTH_API = 'http://localhost:5000/api/auth';
const USERS_API = 'http://localhost:5000/api/users';

// Check if user is logged in
function isUserLoggedIn() {
    return localStorage.getItem('token') && localStorage.getItem('userId');
}

// Get current user info
function getCurrentUser() {
    return {
        userId: localStorage.getItem('userId'),
        username: localStorage.getItem('username'),
        token: localStorage.getItem('token')
    };
}

// Login user
async function loginUser(email, password) {
    try {
        const response = await fetch(`${AUTH_API}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (data.status === 'success') {
            localStorage.setItem('token', data.data.token);
            localStorage.setItem('userId', data.data.userId);
            localStorage.setItem('username', data.data.username);
            return { success: true, data: data.data };
        } else {
            return { success: false, error: data.message };
        }
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Register user
async function registerUser(userData) {
    try {
        const response = await fetch(`${AUTH_API}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (data.status === 'success') {
            localStorage.setItem('token', data.data.token);
            localStorage.setItem('userId', data.data.userId);
            localStorage.setItem('username', data.data.username);
            return { success: true, data: data.data };
        } else {
            return { success: false, error: data.message };
        }
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Get user profile
async function getUserProfile(userId) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${USERS_API}/profile/${userId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.status === 'success') {
            return { success: true, data: data.data };
        } else {
            return { success: false, error: data.message };
        }
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Update user profile
async function updateUserProfile(userId, profileData) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${USERS_API}/profile/${userId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(profileData)
        });

        const data = await response.json();

        if (data.status === 'success') {
            return { success: true, data: data.data };
        } else {
            return { success: false, error: data.message };
        }
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Get user order history
async function getUserOrders(userId) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${USERS_API}/${userId}/orders`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (data.status === 'success') {
            return { success: true, data: data.data };
        } else {
            return { success: false, error: data.message };
        }
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// Logout user
function logoutUser() {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
}

// Update navbar with login/logout links
function updateNavbar() {
    const isLoggedIn = isUserLoggedIn();
    const user = getCurrentUser();

    // You can customize this based on your navbar structure
    if (isLoggedIn) {
        // Show user's username and logout button
        console.log('User logged in:', user.username);
    } else {
        // Show login/register buttons
        console.log('No user logged in');
    }
}
