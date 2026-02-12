import React, { memo } from "react";
import {
  Plus,
  MessageSquare,
  Sparkles,
  X,
  LogOut,
  Trash2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import type { Session } from "@/types";

interface ChatSidebarProps {
  sessions: Session[];
  currentSessionId: string | null;
  sidebarOpen: boolean;
  isMobile: boolean;
  isLoadingSessions?: boolean;
  sessionsError?: string | null;
  onNewChat: () => void;
  onSessionSelect: (session: Session) => void;
  onDeleteSession: (sessionId: string, e: React.MouseEvent) => void;
  onLogout: () => void;
  onClose: () => void;
  onRetryLoadSessions?: () => void;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({
  sessions,
  currentSessionId,
  sidebarOpen,
  isMobile,
  isLoadingSessions = false,
  sessionsError = null,
  onNewChat,
  onSessionSelect,
  onDeleteSession,
  onLogout,
  onClose,
  onRetryLoadSessions,
}) => {
  return (
    <aside
      className={`
        ${
          isMobile
            ? `fixed left-0 z-50 w-80 transform transition-transform duration-300 ease-in-out ${
                sidebarOpen ? "translate-x-0" : "-translate-x-full"
              } top-16 bottom-0 flex flex-col`
            : `relative transition-all duration-300 ease-in-out ${
                sidebarOpen ? "w-80" : "w-20"
              }`
        }
        bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0
      `}
    >
      <div
        className={`p-4 border-b border-slate-200 dark:border-slate-800 flex items-center ${
          sidebarOpen ? "justify-between" : "justify-center"
        } shrink-0`}
      >
        {sidebarOpen ? (
          <>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Chat History
            </h2>
            <button
              onClick={onClose}
              aria-label="Close sidebar"
              className="lg:hidden p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </>
        ) : (
          <Sparkles className="w-6 h-6 text-primary" />
        )}
      </div>

      <div className={`${sidebarOpen ? "p-4" : "p-2"}`}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNewChat();
          }}
          title="New Chat"
          aria-label="Start new chat conversation"
          className={`${
            sidebarOpen
              ? "w-full flex items-center justify-center gap-2 py-3 px-4"
              : "w-full flex items-center justify-center p-3"
          } bg-primary hover:bg-primary/90 text-white rounded-xl transition-all shadow-lg shadow-primary/20 font-semibold`}
        >
          <Plus className="w-5 h-5" />
          {sidebarOpen && <span>New Chat</span>}
        </button>
      </div>

      <div
        className={`flex-1 overflow-y-auto ${sidebarOpen ? "p-3" : "p-2"} space-y-2`}
      >
        {/* Loading State */}
        {sidebarOpen && isLoadingSessions && (
          <div className="flex flex-col items-center justify-center py-8 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin mb-2" />
            <span className="text-sm">Loading sessions...</span>
          </div>
        )}

        {/* Error State */}
        {sidebarOpen && !isLoadingSessions && sessionsError && (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <AlertCircle className="w-8 h-8 text-red-400 mb-2" />
            <p className="text-sm text-slate-500 mb-3">{sessionsError}</p>
            {onRetryLoadSessions && (
              <button
                onClick={onRetryLoadSessions}
                className="text-sm text-primary hover:text-primary/80 font-medium"
              >
                Try again
              </button>
            )}
          </div>
        )}

        {/* Empty State */}
        {sidebarOpen &&
          !isLoadingSessions &&
          !sessionsError &&
          sessions.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <MessageSquare className="w-8 h-8 text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-sm text-slate-500">No previous sessions</p>
              <p className="text-xs text-slate-400 mt-1">
                Start a new chat to begin
              </p>
            </div>
          )}

        {/* Sessions List */}
        {!isLoadingSessions &&
          !sessionsError &&
          sessions.map((session) => (
            <div
              key={session.session_id}
              onClick={(e) => {
                e.stopPropagation();
                onSessionSelect(session);
              }}
              title={
                sidebarOpen ? undefined : session.title || session.session_id
              }
              className={`${
                sidebarOpen ? "p-3" : "p-2 flex items-center justify-center"
              } rounded-xl text-sm cursor-pointer transition-all group ${
                currentSessionId === session.session_id
                  ? "bg-primary/10 border-2 border-primary text-primary dark:text-white"
                  : "bg-slate-50 dark:bg-slate-800 border-2 border-transparent text-slate-600 dark:text-slate-300 hover:border-primary/30 hover:bg-slate-100 dark:hover:bg-slate-700"
              }`}
            >
              {sidebarOpen ? (
                <div className="flex items-start gap-2">
                  <MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">
                      {session.title || "Chat"}
                    </div>
                    {session.last_activity_at && (
                      <div className="text-xs text-slate-400 mt-1">
                        {new Date(session.last_activity_at).toLocaleString()}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={(e) => onDeleteSession(session.session_id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition-all"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              ) : (
                <MessageSquare className="w-5 h-5" />
              )}
            </div>
          ))}
      </div>

      <div
        className={`${
          sidebarOpen ? "p-4" : "p-2"
        } border-t border-slate-200 dark:border-slate-800 shrink-0`}
      >
        <button
          onClick={onLogout}
          title="Sign Out"
          className={`${
            sidebarOpen
              ? "flex items-center gap-2 w-full p-3"
              : "flex items-center justify-center w-full p-3"
          } text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 font-medium`}
        >
          <LogOut className="w-5 h-5" />
          {sidebarOpen && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};

ChatSidebar.displayName = "ChatSidebar";

export default memo(ChatSidebar);
