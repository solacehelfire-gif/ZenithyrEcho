// Simple auth state management (not using Supabase client directly as per blueprint)
type User = {
  id: string;
  email: string;
  dailySpoons: number;
};

class AuthState {
  private user: User | null = null;
  private listeners: ((user: User | null) => void)[] = [];

  getUser(): User | null {
    return this.user;
  }

  setUser(user: User | null) {
    this.user = user;
    this.listeners.forEach(listener => listener(user));
  }

  onAuthStateChange(listener: (user: User | null) => void) {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  async signUp(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        return { user: null, error: data.message };
      }

      this.setUser(data.user);
      return { user: data.user, error: null };
    } catch (error) {
      return { user: null, error: 'Network error' };
    }
  }

  async signIn(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
    try {
      const response = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        return { user: null, error: data.message };
      }

      this.setUser(data.user);
      return { user: data.user, error: null };
    } catch (error) {
      return { user: null, error: 'Network error' };
    }
  }

  async signOut() {
    this.setUser(null);
  }
}

export const auth = new AuthState();

// Custom fetch that includes auth headers
export const authenticatedFetch = (url: string, options: RequestInit = {}) => {
  const user = auth.getUser();
  const headers = {
    ...options.headers,
    ...(user ? { 'X-User-Id': user.id } : {}),
  };

  return fetch(url, {
    ...options,
    headers,
  });
};
