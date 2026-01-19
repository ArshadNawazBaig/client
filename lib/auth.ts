// Authentication utility functions for client-side route protection

export interface DecodedToken {
  id: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

/**
 * Check if user is authenticated by verifying JWT token exists and is valid
 */
export const isAuthenticated = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  const token = localStorage.getItem('token');
  if (!token) return false;

  try {
    const decoded = decodeToken(token);
    // Check if token is expired
    const currentTime = Date.now() / 1000;
    return decoded.exp > currentTime;
  } catch {
    return false;
  }
};

/**
 * Decode JWT token (simple base64 decode, no verification)
 * Note: This is for client-side checks only. Server validates the signature.
 */
export const decodeToken = (token: string): DecodedToken => {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid token format');
  }

  const payload = parts[1];
  const decoded = JSON.parse(atob(payload));
  return decoded as DecodedToken;
};

/**
 * Get current user info from token
 */
export const getCurrentUser = (): DecodedToken | null => {
  if (typeof window === 'undefined') return null;
  
  const token = localStorage.getItem('token');
  if (!token) return null;

  try {
    return decodeToken(token);
  } catch {
    return null;
  }
};

/**
 * Check if current user is admin
 */
export const isAdmin = (): boolean => {
  const user = getCurrentUser();
  return user?.role === 'admin';
};

/**
 * Logout user by clearing tokens
 */
export const logout = (): void => {
  if (typeof window === 'undefined') return;
  
  localStorage.removeItem('token');
  localStorage.removeItem('userInfo');
  window.location.href = '/login';
};
