export const NODE_DISPLAY_NAMES: Record<string, string> = {
  classify_intent: "Understanding your request",
  _route_after_classification: "Routing request",
  process_inventory: "Searching cars",
  process_documents: "Searching documents",
  generate_response: "Generating response",
  handle_booking: "Processing booking",
  handle_general: "Processing request",
};

export const SUGGESTED_PROMPTS = [
  "Show me SUVs available for this weekend",
  "I need a car for a family trip",
  "What are your rental policies?",
  "Help me find a budget-friendly car",
];

export const DEFAULT_SESSION_TITLE = "New Chat";

export default {
  NODE_DISPLAY_NAMES,
  SUGGESTED_PROMPTS,
  DEFAULT_SESSION_TITLE,
};
