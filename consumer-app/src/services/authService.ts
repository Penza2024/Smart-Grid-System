// Direct REST API authentication service (no Supabase auth required)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface AuthResponse {
  user: {
    id: string;
    meter_number: string;
    name: string;
    email: string;
  };
  token: string;
}

export interface User {
  id: string;
  meter_number: string;
  name: string;
  email: string;
}

// Simple JWT token storage
const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

export const authService = {
  // Login with meter number and password
  async login(meterNumber: string, password: string): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_URL}/rpc/authenticate_user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          p_meter_number: meterNumber,
          p_password: password,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }

      const responseData = await response.json();
      
      // PostgREST might wrap RPC responses in an array, or return directly
      let data;
      if (Array.isArray(responseData)) {
        data = responseData[0];
      } else {
        data = responseData;
      }
      
      console.log('Auth response:', data);
      
      if (!data || !data.token || !data.user) {
        throw new Error('Invalid response from server');
      }
      
      // Store token and user
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      
      console.log('User stored in localStorage:', data.user);

      return data;
    } catch (error) {
      throw error;
    }
  },

  // Get current user from storage
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem(USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },

  // Get stored token
  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!localStorage.getItem(TOKEN_KEY);
  },

  // Logout
  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  // Get auth headers for API requests
  getAuthHeaders(): Record<string, string> {
    const token = this.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
    };
  },
};
