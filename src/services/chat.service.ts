import { axiosInstance } from "@/api";
import { API_CONFIG } from "@/config";
import type {
  ChatStreamRequest,
  SessionListResponse,
  AllMessagesResponse,
  RecommendationResponse,
  StreamEvent,
} from "@/types";

const { CHAT } = API_CONFIG.ENDPOINTS;

export class AuthenticationError extends Error {
  constructor(message: string = "Unauthorized") {
    super(message);
    this.name = "AuthenticationError";
  }
}

export async function* parseSSEStream(
  response: Response,
): AsyncGenerator<StreamEvent> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error("No response body");

  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith("data: ")) {
          const jsonStr = trimmed.slice(6);
          if (jsonStr === "[DONE]") continue;
          try {
            const event: StreamEvent = JSON.parse(jsonStr);
            yield event;
          } catch {
            // ignore parse errors for individual chunks
          }
        }
      }
    }

    if (buffer.trim().startsWith("data: ")) {
      const jsonStr = buffer.trim().slice(6);
      if (jsonStr && jsonStr !== "[DONE]") {
        try {
          const event: StreamEvent = JSON.parse(jsonStr);
          yield event;
        } catch {
          // ignore final parse errors
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export async function streamChat(
  request: ChatStreamRequest,
  token: string,
  onEvent: (event: StreamEvent) => void,
  onError?: (error: Error) => void,
  onAuthError?: () => void,
): Promise<void> {
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}${CHAT.STREAM}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        Accept: "text/event-stream",
      },
      body: JSON.stringify(request),
    });

    if (response.status === 401) {
      onAuthError?.();
      throw new AuthenticationError("Session expired. Please log in again.");
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `HTTP ${response.status}`);
    }

    for await (const event of parseSSEStream(response)) {
      onEvent(event);
    }
  } catch (error) {
    if (error instanceof AuthenticationError) {
      onAuthError?.();
    }
    onError?.(error instanceof Error ? error : new Error(String(error)));
    throw error;
  }
}

export async function getSessions(
  limit: number = 20,
): Promise<SessionListResponse> {
  const response = await axiosInstance.get<SessionListResponse>(CHAT.SESSIONS, {
    params: { limit },
  });
  return response.data;
}

export async function getSessionMessages(
  sessionId: string,
  limit?: number,
): Promise<AllMessagesResponse> {
  const response = await axiosInstance.post<AllMessagesResponse>(
    `${CHAT.MESSAGES}/${sessionId}`,
    null,
    { params: limit ? { limit } : undefined },
  );
  return response.data;
}

export async function resetSession(
  sessionId: string,
): Promise<{ success: boolean }> {
  const response = await axiosInstance.delete(`${CHAT.RESET}/${sessionId}`);
  return response.data;
}

export async function getRecommendations(
  forceRefresh: boolean = false,
): Promise<RecommendationResponse> {
  const response = await axiosInstance.get<RecommendationResponse>(
    CHAT.RECOMMENDATIONS,
    { params: { force_refresh: forceRefresh } },
  );
  return response.data;
}

export const chatService = {
  streamChat,
  getSessions,
  getSessionMessages,
  resetSession,
  getRecommendations,
  parseSSEStream,
};

export default chatService;
