export const APP_CONFIG = {
  APP_NAME: "Cruizon",
  VERSION: "1.0.0",

  STORAGE_KEYS: {
    TOKEN: "token",
    AUTH_TOKEN: "token",
    SESSION_ID: "chat_session_id",
    THREAD_ID: "chat_thread_id",
    TRIP_DETAILS: "chat_trip_details",
    USER_DATA: "user_data",
  },

  TOAST_DURATION: 3000,
  TOAST_DURATIONS: {
    SUCCESS: 3000,
    ERROR: 5000,
    INFO: 3000,
    WARNING: 4000,
  },

  BOOKING: {
    MIN_DURATION_HOURS: 8,
    MAX_DURATION_DAYS: 15,
  },

  SESSION: {
    DEFAULT_LIMIT: 20,
    MAX_MESSAGES: 100,
  },
} as const;

export default APP_CONFIG;
