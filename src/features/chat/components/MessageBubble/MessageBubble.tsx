import React, { useState, useCallback } from "react";
import { CarCard } from "@/features/booking";
import {
  DocumentCard,
  StreamingText,
  StreamingIndicator,
  ThinkingSteps,
} from "@/features/chat";
import type { ChatMessage, TripDetails } from "@/types";

interface MessageBubbleProps {
  message: ChatMessage;
  tripDetails?: TripDetails | null;
  isHistory?: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = React.memo(
  ({ message, tripDetails, isHistory = false }) => {
    const isUser = message.role === "user";
    // For history messages, animation is already complete
    const [isAnimationComplete, setIsAnimationComplete] = useState(
      !message.isStreaming || isHistory,
    );

    const handleAnimationComplete = useCallback(() => {
      setIsAnimationComplete(true);
    }, []);

    // Show cards only after typing animation is complete
    const showCards = isUser || isAnimationComplete;

    return (
      <div
        className={`flex ${isUser ? "justify-end" : "justify-start"} message-bubble-enter`}
      >
        <div className="max-w-[85%] md:max-w-[75%] space-y-3">
          {!isUser &&
            message.thinkingSteps &&
            message.thinkingSteps.length > 0 && (
              <ThinkingSteps steps={message.thinkingSteps} />
            )}

          {!isUser && message.isStreaming && !message.content && (
            <StreamingIndicator />
          )}

          {message.content && (
            <div
              className={`p-4 rounded-2xl shadow-sm transition-all duration-200 ${
                isUser
                  ? "bg-primary text-white rounded-tr-none"
                  : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-tl-none"
              }`}
            >
              {isUser ? (
                <p className="whitespace-pre-wrap leading-relaxed">
                  {message.content}
                </p>
              ) : (
                <StreamingText
                  content={message.content}
                  isStreaming={message.isStreaming || false}
                  isHistory={isHistory}
                  onAnimationComplete={handleAnimationComplete}
                />
              )}
            </div>
          )}

          {!isUser && showCards && message.cars && message.cars.length > 0 && (
            <div className="flex overflow-x-auto gap-3 sm:gap-4 pb-2 -mx-4 px-4 snap-x scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600 animate-fade-in">
              {message.cars.map((car) => (
                <div key={car.car_id} className="snap-start flex-shrink-0">
                  <CarCard car={car} tripDetails={tripDetails} />
                </div>
              ))}
            </div>
          )}

          {!isUser &&
            showCards &&
            message.documents &&
            message.documents.length > 0 && (
              <div className="flex overflow-x-auto gap-3 sm:gap-4 pb-2 -mx-4 px-4 snap-x scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600 animate-fade-in">
                {message.documents.map((doc) => (
                  <div
                    key={`${doc.doc_id}-${doc.chunk_index}`}
                    className="snap-start flex-shrink-0"
                  >
                    <DocumentCard document={doc} />
                  </div>
                ))}
              </div>
            )}

          {!isUser &&
            showCards &&
            message.suggestedActions &&
            message.suggestedActions.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2 animate-fade-in">
                {message.suggestedActions.map((action, idx) => (
                  <button
                    key={idx}
                    className="text-sm bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-full transition-all duration-200 hover:scale-105"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            )}

          <span className="text-xs text-slate-400 ml-1 transition-opacity duration-200">
            {isUser ? "You" : "AI Assistant"}
          </span>
        </div>
      </div>
    );
  },
);

MessageBubble.displayName = "MessageBubble";

export default MessageBubble;
