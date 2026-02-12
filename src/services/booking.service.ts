import { axiosInstance } from "@/api";
import { API_CONFIG } from "@/config";
import type {
  FreezeCreateRequest,
  FreezeResponse,
  EstimateResponse,
} from "@/types";

const { BOOKINGS } = API_CONFIG.ENDPOINTS;

export async function createFreezeBooking(
  request: FreezeCreateRequest,
): Promise<EstimateResponse> {
  const response = await axiosInstance.post<EstimateResponse>(
    BOOKINGS.FREEZE,
    request,
  );
  return response.data;
}

export async function getFreezeBooking(
  freezeId: number,
): Promise<FreezeResponse> {
  const response = await axiosInstance.get<FreezeResponse>(
    `${BOOKINGS.FREEZE}/${freezeId}`,
  );
  return response.data;
}

export async function cancelFreeze(freezeId: number): Promise<{ msg: string }> {
  const response = await axiosInstance.delete<{ msg: string }>(
    `${BOOKINGS.BASE}/freeze/${freezeId}`,
  );
  return response.data;
}

export const bookingService = {
  createFreezeBooking,
  getFreezeBooking,
  cancelFreeze,
};

export default bookingService;
