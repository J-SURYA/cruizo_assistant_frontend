import { baseApi } from "./baseApi";
import type { FreezeCreateRequest, FreezeResponse } from "@/types";

export const bookingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createBooking: builder.mutation<FreezeResponse, FreezeCreateRequest>({
      query: (booking) => ({
        url: "/api/bookings",
        method: "POST",
        body: booking,
      }),
    }),
  }),
});

export const { useCreateBookingMutation } = bookingApi;
