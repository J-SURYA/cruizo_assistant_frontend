import { axiosInstance } from "@/api";
import { API_CONFIG } from "@/config";
import type { AuthResponse } from "@/types";

const { AUTH } = API_CONFIG.ENDPOINTS;

export async function login(
  username: string,
  password: string,
): Promise<AuthResponse> {
  const formData = new FormData();
  formData.append("username", username);
  formData.append("password", password);

  const response = await axiosInstance.post<AuthResponse>(
    AUTH.LOGIN,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return response.data;
}

export async function verifyToken(): Promise<boolean> {
  try {
    await axiosInstance.get("/api/auth/verify");
    return true;
  } catch {
    return false;
  }
}

export const authService = {
  login,
  verifyToken,
};

export default authService;
