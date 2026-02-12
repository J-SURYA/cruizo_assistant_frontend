import axios, {
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { API_CONFIG } from "@/config";
import { APP_CONFIG } from "@/config";

// Create axios instance
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUTS.DEFAULT,
  headers: {
    "Content-Type": "application/json",
  },
});

let globalLogout: (() => void) | null = null;

export const setGlobalLogout = (logoutFn: (() => void) | null) => {
  globalLogout = logoutFn;
};

export const clearAuthData = () => {
  const { STORAGE_KEYS } = APP_CONFIG;

  localStorage.removeItem(STORAGE_KEYS.TOKEN);
  localStorage.removeItem(STORAGE_KEYS.SESSION_ID);
  localStorage.removeItem(STORAGE_KEYS.THREAD_ID);
  localStorage.removeItem(STORAGE_KEYS.TRIP_DETAILS);

  const cookies = document.cookie.split(";");
  for (const cookie of cookies) {
    const eqPos = cookie.indexOf("=");
    const name = eqPos > -1 ? cookie.substring(0, eqPos).trim() : cookie.trim();
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname}`;
  }

  delete axiosInstance.defaults.headers.common["Authorization"];
};

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentToken = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.TOKEN);
      if (currentToken) {
        clearAuthData();

        if (globalLogout) {
          globalLogout();
        } else {
          window.location.replace("/login");
        }
      }
    }
    return Promise.reject(error);
  },
);

export { axiosInstance };
export default axiosInstance;
