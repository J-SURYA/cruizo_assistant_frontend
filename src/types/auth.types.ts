export interface User {
  id: string;
  email: string;
  full_name?: string;
  role?: string;
}

export interface AuthResponse {
  access_token: string;
  role?: string;
}

export interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}
