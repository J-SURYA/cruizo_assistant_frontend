export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || "",
  ENDPOINTS: {
    AUTH: {
      LOGIN: "/api/auth/login",
      LOGOUT: "/api/auth/logout",
      REFRESH: "/api/auth/refresh",
    },
    CHAT: {
      BASE: "/api/chat",
      STREAM: "/api/chat/stream",
      SESSIONS: "/api/chat/sessions",
      MESSAGES: "/api/chat/messages",
      RESET: "/api/chat/reset",
      RECOMMENDATIONS: "/api/chat/recommendations",
    },
    BOOKINGS: {
      BASE: "/api/bookings",
      FREEZE: "/api/bookings/freeze-booking",
    },
  },
  EXTERNAL_URLS: {
    ANGULAR_APP: "http://localhost:4200",
    MAIN_FRONTEND: "http://localhost:4200",
    NOMINATIM: "https://nominatim.openstreetmap.org",
  },
  TIMEOUTS: {
    DEFAULT: 30000,
    STREAM: 60000,
  },
} as const;

export default API_CONFIG;
