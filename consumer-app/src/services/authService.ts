// Authentication service — calls the authenticate-consumer Edge Function
// which generates a Supabase-compatible JWT using the project JWT secret.

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://flfrkvrgfotiygkthqig.supabase.co';

export const ANON_KEY: string =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  '';

// Edge Function endpoint for meter-number login
const AUTH_ENDPOINT = `${SUPABASE_URL}/functions/v1/authenticate-consumer`;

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

const TOKEN_KEY = 'auth_token';
const USER_KEY  = 'auth_user';

export const authService = {
  async login(meterNumber: string, password: string): Promise<AuthResponse> {
    const response = await fetch(AUTH_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': ANON_KEY,
      },
      body: JSON.stringify({
        p_meter_number: meterNumber,
        p_password: password,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error((err as { error?: string }).error || 'Login failed');
    }

    const data: AuthResponse = await response.json();

    if (!data.token || !data.user) {
      throw new Error('Invalid response from authentication server');
    }

    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));

    return data;
  },

  getCurrentUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  },

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem(TOKEN_KEY);
  },

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  // Returns headers suitable for Supabase REST API calls
  getAuthHeaders(): Record<string, string> {
    const token = this.getToken();
    return {
      'Content-Type': 'application/json',
      'apikey': ANON_KEY,
      'Authorization': token ? `Bearer ${token}` : `Bearer ${ANON_KEY}`,
    };
  },
};
