import React from "react";
import { Send, Calendar, Loader2, CheckCircle2, RefreshCw } from "lucide-react";
import type { TripDetails } from "@/types";

interface ChatInputProps {
  input: string;
  isLoading: boolean;
  tripDetails: TripDetails | null;
  onInputChange: (value: string) => void;
  onSend: () => void;
  onOpenTripModal: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
  input,
  isLoading,
  tripDetails,
  onInputChange,
  onSend,
  onOpenTripModal,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      onSend();
    }
  };

  return (
    <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-4xl mx-auto">
        {tripDetails ? (
          <div className="mb-3 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800 rounded-xl p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-green-800 dark:text-green-300">
                    Trip Details Set
                  </p>
                  <p className="text-green-600 dark:text-green-400 text-xs">
                    {tripDetails.startDate && (
                      <span>
                        {new Date(tripDetails.startDate).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}
                      </span>
                    )}
                    {tripDetails.startDate && tripDetails.endDate && (
                      <span> → </span>
                    )}
                    {tripDetails.endDate && (
                      <span>
                        {new Date(tripDetails.endDate).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )}
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <button
                onClick={onOpenTripModal}
                disabled={isLoading}
                className="text-green-700 dark:text-green-300 hover:text-green-900 dark:hover:text-green-100 text-sm font-semibold flex items-center gap-1 transition-colors disabled:opacity-50"
              >
                <RefreshCw className="w-4 h-4" />
                Update
              </button>
            </div>
          </div>
        ) : (
          <div className="mb-3 flex items-center gap-2">
            <button
              onClick={onOpenTripModal}
              disabled={isLoading}
              aria-label="Set trip details for car search"
              className="bg-accent hover:bg-accent/90 text-slate-900 px-4 py-2 rounded-xl transition-colors disabled:opacity-50 font-bold flex items-center gap-2 shadow-md"
            >
              <Calendar className="w-4 h-4" />
              <span className="text-sm">Set Trip Details</span>
            </button>
            <span className="text-xs text-slate-500">
              Optional - helps find available cars
            </span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about cars, bookings, or policies..."
            disabled={isLoading}
            aria-label="Chat message input"
            aria-describedby="chat-input-hint"
            className="flex-1 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none shadow-sm disabled:opacity-50"
          />
          <button
            onClick={onSend}
            disabled={isLoading || !input.trim()}
            aria-label={isLoading ? "Sending message" : "Send message"}
            className="bg-primary hover:bg-primary/90 text-white p-3 rounded-xl transition-all shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>

        <p
          id="chat-input-hint"
          className="text-center text-xs text-slate-400 mt-2"
        >
          AI can make mistakes. Please verify important information.
        </p>
      </div>
    </div>
  );
};

ChatInput.displayName = "ChatInput";

export default React.memo(ChatInput);
