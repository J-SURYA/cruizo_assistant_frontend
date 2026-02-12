import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { axiosInstance, setGlobalLogout, clearAuthData } from "@/api";
import { authService } from "@/services";
import { APP_CONFIG } from "@/config";
import type { AuthContextType } from "@/types";

const { STORAGE_KEYS } = APP_CONFIG;

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [token, setToken] = useState<string | null>(() => {
    const savedToken = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (savedToken) {
      axiosInstance.defaults.headers.common["Authorization"] =
        `Bearer ${savedToken}`;
    }
    return savedToken;
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    () => !!localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN),
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const isLoggingOut = useRef(false);

  useEffect(() => {
    if (token) {
      axiosInstance.defaults.headers.common["Authorization"] =
        `Bearer ${token}`;
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
      setIsAuthenticated(true);
    } else {
      delete axiosInstance.defaults.headers.common["Authorization"];
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      setIsAuthenticated(false);
    }
  }, [token]);

  const login = useCallback(async (username: string, password: string) => {
    setIsLoading(true);
    isLoggingOut.current = false;
    try {
      const response = await authService.login(username, password);
      setToken(response.access_token);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    if (isLoggingOut.current) return;
    isLoggingOut.current = true;

    clearAuthData();
    setToken(null);
    setIsAuthenticated(false);

    window.location.replace("/login");
  }, []);

  // Register logout function globally for axios interceptor
  useEffect(() => {
    setGlobalLogout(logout);
    return () => {
      setGlobalLogout(null);
    };
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{ isAuthenticated, token, login, logout, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
