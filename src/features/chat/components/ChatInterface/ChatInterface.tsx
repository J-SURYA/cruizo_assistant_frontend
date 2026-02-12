import React, { useState, useEffect, useRef, useCallback } from "react";
import { TripDetailsModal, Navbar } from "@/components";
import {
  ChatInput,
  ChatSidebar,
  MessageBubble,
  TripPromptModal,
} from "@/features/chat";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useAuth, useToast } from "@/context";
import { useGetSessionsQuery, useDeleteSessionMutation } from "@/store";
import { chatService } from "@/services";
import { generateId } from "@/utils";
import type {
  ChatMessage,
  Session,
  StreamEvent,
  CarEmbedding,
  DocumentEmbedding,
  ThinkingStep,
  BookingDetails,
  TripDetails,
  SuggestedAction,
  NodeStartEvent,
  NodeCompleteEvent,
  TokenEvent,
} from "@/types";

interface StoredTripRaw {
  deliveryDatetime?: string;
  deliveryLocation?: { lat: number; lng: number } | null;
  pickupDatetime?: string;
  pickupLocation?: { lat: number; lng: number } | null;
}

const ChatInterface: React.FC = () => {
  const { logout, token } = useAuth();
  const toast = useToast();

  const {
    data: sessionsData,
    isLoading: isLoadingSessions,
    error: sessionsError,
    refetch: refetchSessions,
  } = useGetSessionsQuery(20, { skip: !token });
  const [deleteSessionMutation] = useDeleteSessionMutation();

  const sessions = sessionsData?.sessions || [];

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [, setThreadId] = useState<string | null>(null);
  const [isTripModalOpen, setIsTripModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [tripDetails, setTripDetails] = useState<TripDetails | null>(null);
  const [storedTripRaw, setStoredTripRaw] = useState<StoredTripRaw | null>(
    null,
  );
  const [showTripPrompt, setShowTripPrompt] = useState(false);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      }
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const loadSessionHistory = useCallback(
    async (sid: string) => {
      try {
        const response = await chatService.getSessionMessages(sid);
        const loadedMessages: ChatMessage[] = response.messages.map((msg) => ({
          id: msg.id || generateId(),
          role: msg.role === "user" ? "user" : "assistant",
          content: msg.content,
          timestamp: new Date(msg.timestamp),
          isHistory: true,
        }));
        setMessages(loadedMessages);
      } catch (error: unknown) {
        const err = error as { response?: { status?: number } };
        if (err.response?.status !== 401) {
          toast.error("Failed to load chat history");
        }
      }
    },
    [toast],
  );

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const savedSessionId = localStorage.getItem("chat_session_id");
    const savedThreadId = localStorage.getItem("chat_thread_id");
    const savedTripDetails = localStorage.getItem("chat_trip_details");

    if (savedTripDetails) {
      try {
        const parsed = JSON.parse(savedTripDetails);
        setStoredTripRaw(parsed);
        const tripDets: TripDetails = {};
        if (parsed.deliveryDatetime) {
          tripDets.startDate = new Date(parsed.deliveryDatetime);
        }
        if (parsed.pickupDatetime) {
          tripDets.endDate = new Date(parsed.pickupDatetime);
        }
        if (parsed.deliveryLocation) {
          tripDets.deliveryLocation = parsed.deliveryLocation;
        }
        if (parsed.pickupLocation) {
          tripDets.pickupLocation = parsed.pickupLocation;
        }
        setTripDetails(tripDets);
      } catch {
        // Ignore parse errors
      }
    }

    if (savedSessionId) {
      setSessionId(savedSessionId);
      if (savedThreadId) setThreadId(savedThreadId);
      loadSessionHistory(savedSessionId);
    }
  }, [loadSessionHistory]);

  useEffect(() => {
    if (!sessionId && messages.length === 0) {
      setMessages([
        {
          id: generateId(),
          role: "assistant",
          content:
            "👋 Hi! I'm your AI car rental assistant. I can help you:\n\n- **Find the perfect car** based on your needs\n- **Answer questions** about our policies and services\n- **Manage your bookings**\n\nHow can I help you today?",
          timestamp: new Date(),
        },
      ]);
    }
  }, [sessionId, messages.length]);

  const processStreamEvents = useCallback(
    (
      event: StreamEvent,
      assistantMessageId: string,
      streamedContentRef: { current: string },
    ) => {
      if (event.type === "node_start") {
        const nodeEvent = event as NodeStartEvent;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? {
                  ...msg,
                  thinkingSteps: [
                    ...(msg.thinkingSteps || []).filter(
                      (s) => s.node !== nodeEvent.node,
                    ),
                    {
                      node: nodeEvent.node,
                      status: "started" as ThinkingStep["status"],
                      timestamp: new Date(),
                    },
                  ],
                }
              : msg,
          ),
        );
      } else if (event.type === "node_complete") {
        const nodeEvent = event as NodeCompleteEvent;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? {
                  ...msg,
                  thinkingSteps: (msg.thinkingSteps || []).map((step) =>
                    step.node === nodeEvent.node
                      ? {
                          ...step,
                          status: "completed" as ThinkingStep["status"],
                          data: {
                            intent: nodeEvent.intent
                              ? {
                                  intent_type: nodeEvent.intent,
                                  sub_intent: nodeEvent.sub_intent,
                                  confidence: nodeEvent.confidence_score,
                                }
                              : undefined,
                          },
                        }
                      : step,
                  ),
                }
              : msg,
          ),
        );
      } else if (event.type === "token") {
        const tokenEvent = event as TokenEvent;
        streamedContentRef.current += tokenEvent.token;
        const newContent = streamedContentRef.current;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? { ...msg, content: newContent }
              : msg,
          ),
        );
      } else if (event.type === "node_output") {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? {
                  ...msg,
                  thinkingSteps: [
                    ...(msg.thinkingSteps || []),
                    {
                      node: event.node,
                      status: event.status as ThinkingStep["status"],
                      data: event.data,
                      timestamp: new Date(),
                    },
                  ],
                }
              : msg,
          ),
        );
      }
    },
    [],
  );

  const handleCompleteEvent = useCallback(
    (
      event: StreamEvent,
      assistantMessageId: string,
      streamedContent: string,
    ) => {
      if (event.type !== "complete") return;

      const response = event.response;
      const finalContent = streamedContent || response.llm_response;
      const finalCars: CarEmbedding[] = response.car_embeddings_used || [];
      const finalDocuments: DocumentEmbedding[] =
        response.document_embeddings_used || [];
      const finalActions: SuggestedAction[] = response.suggested_actions || [];

      if (!sessionId) {
        setSessionId(response.session_id);
        localStorage.setItem("chat_session_id", response.session_id);
      }
      setThreadId(response.thread_id);
      localStorage.setItem("chat_thread_id", response.thread_id);

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? {
                ...msg,
                content: finalContent,
                isStreaming: false,
                cars: finalCars.length > 0 ? finalCars : undefined,
                documents:
                  finalDocuments.length > 0 ? finalDocuments : undefined,
                suggestedActions:
                  finalActions.length > 0 ? finalActions : undefined,
                metadata: response.metadata,
              }
            : msg,
        ),
      );

      refetchSessions();
    },
    [sessionId, refetchSessions],
  );

  const sendMessage = useCallback(
    async (textToSend: string, overrideTripDetails?: TripDetails) => {
      const userMessage: ChatMessage = {
        id: generateId(),
        role: "user",
        content: textToSend,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      const assistantMessageId = generateId();
      const assistantMessage: ChatMessage = {
        id: assistantMessageId,
        role: "assistant",
        content: "",
        timestamp: new Date(),
        thinkingSteps: [],
        isStreaming: true,
      };
      setMessages((prev) => [...prev, assistantMessage]);

      const streamedContentRef = { current: "" };

      try {
        const effectiveTrip = overrideTripDetails || tripDetails;
        const bookingDetails: BookingDetails | undefined = effectiveTrip
          ? {
              start_date: effectiveTrip.startDate?.toLocaleString("sv-SE"),
              end_date: effectiveTrip.endDate?.toLocaleString("sv-SE"),
              delivery_location: effectiveTrip.deliveryLocation
                ? {
                    longitude: effectiveTrip.deliveryLocation.lng,
                    latitude: effectiveTrip.deliveryLocation.lat,
                  }
                : undefined,
              pickup_location: effectiveTrip.pickupLocation
                ? {
                    longitude: effectiveTrip.pickupLocation.lng,
                    latitude: effectiveTrip.pickupLocation.lat,
                  }
                : undefined,
            }
          : undefined;

        const request = {
          message: textToSend,
          session_id: sessionId || undefined,
          booking_details: bookingDetails,
        };

        await chatService.streamChat(
          request,
          token || "",
          (event: StreamEvent) => {
            if (event.type === "complete") {
              handleCompleteEvent(
                event,
                assistantMessageId,
                streamedContentRef.current,
              );
            } else if (event.type === "error") {
              throw new Error(event.error);
            } else {
              processStreamEvents(
                event,
                assistantMessageId,
                streamedContentRef,
              );
            }
          },
          (error) => {
            setMessages((prev) =>
              prev.map((msg) =>
                msg.id === assistantMessageId
                  ? {
                      ...msg,
                      content:
                        streamedContentRef.current ||
                        "Sorry, I encountered an error. Please try again.",
                      isStreaming: false,
                    }
                  : msg,
              ),
            );
            toast.error("Failed to get response", error.message);
          },
          () => {
            toast.error("Session expired", "Please log in again");
            logout();
          },
        );

        if (streamedContentRef.current) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId && msg.isStreaming
                ? {
                    ...msg,
                    content: streamedContentRef.current,
                    isStreaming: false,
                  }
                : msg,
            ),
          );
        }
      } catch (error: unknown) {
        const err = error as { name?: string };
        if (!err.name || err.name !== "AuthenticationError") {
          toast.error("Failed to send message", "Please try again");
        }
      } finally {
        setIsLoading(false);
      }
    },
    [
      tripDetails,
      sessionId,
      token,
      logout,
      toast,
      processStreamEvents,
      handleCompleteEvent,
    ],
  );

  const handleSend = async (overrideInput?: string) => {
    const textToSend = overrideInput || input;
    if (!textToSend.trim() || isLoading) return;

    if (!tripDetails && !sessionId) {
      setPendingMessage(textToSend);
      setShowTripPrompt(true);
      if (!overrideInput) setInput("");
      return;
    }

    if (!overrideInput) setInput("");
    await sendMessage(textToSend);
  };

  const handleNewChat = async () => {
    setSessionId(null);
    setThreadId(null);
    localStorage.removeItem("chat_session_id");
    localStorage.removeItem("chat_thread_id");
    setMessages([
      {
        id: generateId(),
        role: "assistant",
        content: "👋 Starting a new conversation! How can I help you today?",
        timestamp: new Date(),
      },
    ]);
    toast.success("New chat started");
    refetchSessions();
    if (isMobile) setSidebarOpen(false);
  };

  const handleSessionSelect = async (session: Session) => {
    setSessionId(session.session_id);
    setThreadId(null);
    localStorage.setItem("chat_session_id", session.session_id);
    localStorage.removeItem("chat_thread_id");
    setMessages([]);
    await loadSessionHistory(session.session_id);
    if (isMobile) setSidebarOpen(false);
  };

  const handleDeleteSession = async (sid: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await chatService.resetSession(sid);
      if (sessionId === sid) {
        handleNewChat();
      }
      await deleteSessionMutation(sid);
      toast.success("Session deleted");
    } catch {
      toast.error("Failed to delete session");
    }
  };

  const handleTripDetailsConfirm = (details: StoredTripRaw) => {
    setStoredTripRaw(details);
    localStorage.setItem("chat_trip_details", JSON.stringify(details));

    const tripDets: TripDetails = {};
    if (details.deliveryDatetime) {
      tripDets.startDate = new Date(details.deliveryDatetime);
    }
    if (details.pickupDatetime) {
      tripDets.endDate = new Date(details.pickupDatetime);
    }
    if (details.deliveryLocation) {
      tripDets.deliveryLocation = {
        lat: details.deliveryLocation.lat,
        lng: details.deliveryLocation.lng,
      };
    }
    if (details.pickupLocation) {
      tripDets.pickupLocation = {
        lat: details.pickupLocation.lat,
        lng: details.pickupLocation.lng,
      };
    }
    setTripDetails(tripDets);
    setIsTripModalOpen(false);
    setShowTripPrompt(false);
    toast.success("Trip details saved", "They will be used for your searches");

    if (pendingMessage) {
      const msg = pendingMessage;
      setPendingMessage(null);
      sendMessage(msg, tripDets);
    }
  };

  const handleSkipTripDetails = () => {
    setShowTripPrompt(false);
    if (pendingMessage) {
      const msg = pendingMessage;
      setPendingMessage(null);
      sendMessage(msg);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <Navbar
        onMenuClick={() => setSidebarOpen(!sidebarOpen)}
        showMenuButton={true}
      />

      <div className="flex flex-1 overflow-hidden relative">
        {isMobile && sidebarOpen && (
          <div
            className="fixed left-0 right-0 top-16 bottom-0 bg-black/50 z-40 lg:hidden animate-fade-in"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <ChatSidebar
          sessions={sessions}
          currentSessionId={sessionId}
          sidebarOpen={sidebarOpen}
          isMobile={isMobile}
          isLoadingSessions={isLoadingSessions}
          sessionsError={sessionsError ? "Failed to load sessions" : null}
          onNewChat={handleNewChat}
          onSessionSelect={handleSessionSelect}
          onDeleteSession={handleDeleteSession}
          onLogout={logout}
          onClose={() => setSidebarOpen(false)}
          onRetryLoadSessions={refetchSessions}
        />

        {!isMobile && (
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex absolute top-1/2 -translate-y-1/2 z-30 items-center justify-center w-6 h-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-r-lg shadow-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
            style={{ left: sidebarOpen ? "320px" : "80px" }}
          >
            {sidebarOpen ? (
              <ChevronLeft className="w-4 h-4 text-slate-600 dark:text-slate-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-slate-600 dark:text-slate-400" />
            )}
          </button>
        )}

        <div className="flex-1 flex flex-col h-full relative bg-slate-50 dark:bg-slate-950 min-w-0">
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth">
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                tripDetails={tripDetails}
                isHistory={msg.isHistory}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>

          <ChatInput
            input={input}
            isLoading={isLoading}
            tripDetails={tripDetails}
            onInputChange={setInput}
            onSend={() => handleSend()}
            onOpenTripModal={() => setIsTripModalOpen(true)}
          />
        </div>
      </div>

      <TripDetailsModal
        isOpen={isTripModalOpen}
        onClose={() => setIsTripModalOpen(false)}
        onConfirm={handleTripDetailsConfirm}
        initialTripDetails={storedTripRaw}
      />

      {showTripPrompt && (
        <TripPromptModal
          onSkip={handleSkipTripDetails}
          onSetDetails={() => {
            setShowTripPrompt(false);
            setIsTripModalOpen(true);
          }}
        />
      )}
    </div>
  );
};

export default ChatInterface;
