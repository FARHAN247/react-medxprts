// Authentication service using Excel backend (via API)
const CURRENT_USER_KEY = 'medxprts_current_user';
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

// Sign up a new user
export const signup = async (email, password, name = '') => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, name }),
    });

    const data = await response.json();

    if (data.success) {
      // Automatically log in the user
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(data.user));
    }

    return data;
  } catch (error) {
    return {
      success: false,
      message: 'An error occurred during signup. Please try again.'
    };
  }
};

// Login user
export const login = async (email, password) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (data.success) {
      // Set current user
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(data.user));
    }

    return data;
  } catch (error) {
    return {
      success: false,
      message: 'An error occurred during login. Please try again.'
    };
  }
};

// Logout user
export const logout = () => {
  localStorage.removeItem(CURRENT_USER_KEY);
  return {
    success: true,
    message: 'Logged out successfully'
  };
};

// Get current user
export const getCurrentUser = () => {
  try {
    const user = localStorage.getItem(CURRENT_USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch (error) {
    return null;
  }
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return getCurrentUser() !== null;
};

// Update user profile
export const updateUserProfile = async (userId, updates) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/user/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });

    const data = await response.json();

    if (data.success) {
      // Update current user if it's the same user
      const currentUser = getCurrentUser();
      if (currentUser && currentUser.id === userId) {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(data.user));
      }
    }

    return data;
  } catch (error) {
    return {
      success: false,
      message: 'An error occurred while updating profile'
    };
  }
};

