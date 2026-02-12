import type { CarEmbedding, DocumentEmbedding } from "./car.types";

export interface Location {
  longitude: number;
  latitude: number;
}

export interface BookingDetails {
  start_date?: string;
  end_date?: string;
  delivery_location?: Location;
  pickup_location?: Location;
}

export interface ChatStreamRequest {
  message: string;
  session_id?: string;
  booking_details?: BookingDetails;
  context?: Record<string, unknown>;
}

export interface SearchFilter {
  category?: string | null;
  brand?: string | null;
  model?: string | null;
  max_price_per_hour?: number | null;
  min_price_per_hour?: number | null;
  max_price_per_day?: number | null;
  min_price_per_day?: number | null;
  min_seats?: number | null;
  max_seats?: number | null;
  fuel_type?: string | null;
  transmission?: string | null;
  color?: string | null;
  min_year?: number | null;
  max_year?: number | null;
  min_mileage?: number | null;
  max_mileage?: number | null;
  status?: string | null;
  features?: string[] | null;
  use_cases?: string[] | null;
}

export interface Intent {
  intent_type: string;
  sub_intent?: string | null;
  confidence: number;
  filters: SearchFilter;
  extracted_start_date?: string | null;
  extracted_end_date?: string | null;
  has_dates: boolean;
  flow_continuation: boolean;
  continuation_context: Record<string, unknown>;
}

export interface SuggestedAction {
  action: string;
  label: string;
}

export interface FlowAnalysis {
  reason: string;
  intent_match: string;
  confidence_factors: string[];
}

export interface ResponseMetadata {
  created_at: string;
  version: string;
  needs_clarification: boolean;
  clarification_questions: string[];
  flow_analysis: FlowAnalysis;
  streaming: boolean;
  chunk: boolean;
  source: string;
  results: boolean;
  results_count: number;
  ask_preferences: boolean;
  preference_questions: string[];
  generated_response: boolean;
}

export interface StreamCompleteResponse {
  session_id: string;
  thread_id: string;
  query: string;
  rephrased_query: string;
  intent: Intent;
  conversation_flow?: unknown;
  llm_response: string;
  needs_clarification: boolean;
  clarification_questions: string[];
  car_embeddings_used: CarEmbedding[];
  document_embeddings_used: DocumentEmbedding[];
  suggested_actions: SuggestedAction[];
  flow_analysis: FlowAnalysis;
  metadata: ResponseMetadata;
}

export interface NodeOutputEvent {
  type: "node_output";
  node: string;
  status: "started" | "completed" | "error";
  data: unknown;
  complete: false;
}

export interface NodeStartEvent {
  type: "node_start";
  node: string;
  complete: boolean;
}

export interface NodeCompleteEvent {
  type: "node_complete";
  node: string;
  intent?: string;
  sub_intent?: string;
  confidence_score?: number;
  status?: string;
  complete: boolean;
}

export interface TokenEvent {
  type: "token";
  node: string;
  token: string;
  complete: boolean;
}

export interface CompleteEvent {
  type: "complete";
  thread_id: string;
  response: StreamCompleteResponse;
  complete: true;
}

export interface ErrorEvent {
  type: "error";
  error: string;
  complete: true;
}

export type StreamEvent =
  | NodeOutputEvent
  | NodeStartEvent
  | NodeCompleteEvent
  | TokenEvent
  | CompleteEvent
  | ErrorEvent;

export interface ThinkingStep {
  node: string;
  status: string;
  data?: unknown;
  timestamp: Date;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
  thinkingSteps?: ThinkingStep[];
  isStreaming?: boolean;
  isHistory?: boolean;
  cars?: CarEmbedding[];
  documents?: DocumentEmbedding[];
  suggestedActions?: SuggestedAction[];
  metadata?: unknown;
}

export interface Session {
  session_id: string;
  title: string;
  created_at?: string;
  last_activity_at?: string;
  is_active: boolean;
}

export interface SessionListResponse {
  sessions: Session[];
  total: number;
}

export interface ThreadMessage {
  id: string;
  role: string;
  content: string;
  timestamp: string;
}

export interface AllMessagesResponse {
  threads_requested: number;
  threads_processed: number;
  failed_threads: string[];
  thread_responses: Record<string, unknown>;
  messages: ThreadMessage[];
  total_messages: number;
  returned_messages: number;
}
