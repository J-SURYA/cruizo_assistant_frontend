export interface LocationCreate {
  longitude: number;
  latitude: number;
}

export interface FreezeCreateRequest {
  car_id: number;
  start_date: string;
  end_date: string;
  delivery_location: LocationCreate;
  pickup_location: LocationCreate;
}

export interface FreezeResponse {
  freeze_id: number;
  car_id: number;
  user_id: string;
  start_date: string;
  end_date: string;
  freeze_expires_at: string;
  is_active: boolean;
}

export interface EstimateResponse {
  freeze_id: number;
  payment_summary: unknown;
  message: string;
}
