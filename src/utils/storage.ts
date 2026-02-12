import { APP_CONFIG } from "@/config";

const { STORAGE_KEYS } = APP_CONFIG;

export function getAuthToken(): string | null {
  return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
}

export function setAuthToken(token: string): void {
  localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
}

export function removeAuthToken(): void {
  localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
}

export function getSessionId(): string | null {
  return localStorage.getItem(STORAGE_KEYS.SESSION_ID);
}

export function setSessionId(sessionId: string): void {
  localStorage.setItem(STORAGE_KEYS.SESSION_ID, sessionId);
}

export function removeSessionId(): void {
  localStorage.removeItem(STORAGE_KEYS.SESSION_ID);
}

export function getUserData<T>(): T | null {
  const data = localStorage.getItem(STORAGE_KEYS.USER_DATA);
  if (!data) return null;
  try {
    return JSON.parse(data) as T;
  } catch {
    return null;
  }
}

export function setUserData<T>(data: T): void {
  localStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(data));
}

export function removeUserData(): void {
  localStorage.removeItem(STORAGE_KEYS.USER_DATA);
}

export function clearAuthStorage(): void {
  removeAuthToken();
  removeSessionId();
  removeUserData();
}

export function getStorageItem<T>(
  key: string,
  storage: Storage = localStorage,
): T | null {
  const item = storage.getItem(key);
  if (!item) return null;
  try {
    return JSON.parse(item) as T;
  } catch {
    return item as unknown as T;
  }
}

export function setStorageItem<T>(
  key: string,
  value: T,
  storage: Storage = localStorage,
): void {
  storage.setItem(
    key,
    typeof value === "string" ? value : JSON.stringify(value),
  );
}

export function removeStorageItem(
  key: string,
  storage: Storage = localStorage,
): void {
  storage.removeItem(key);
}
