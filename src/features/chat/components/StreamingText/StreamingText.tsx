import React, { useState, useEffect, useRef, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface StreamingTextProps {
  content: string;
  isStreaming: boolean;
  isHistory?: boolean;
  onAnimationComplete?: () => void;
}

const TYPING_SPEED = 15;

const StreamingText: React.FC<StreamingTextProps> = ({
  content,
  isStreaming,
  isHistory = false,
  onAnimationComplete,
}) => {
  // For history messages, show content immediately without animation
  const [displayedContent, setDisplayedContent] = useState(
    isHistory ? content : "",
  );
  const contentRef = useRef<HTMLDivElement>(null);
  const targetContentRef = useRef(content);
  const animationFrameRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);
  const displayedLengthRef = useRef(0);
  const hasCalledCompleteRef = useRef(false);

  useEffect(() => {
    targetContentRef.current = content;
    if (!isHistory) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDisplayedContent(content);
    displayedLengthRef.current = content.length;
  }, [content, isHistory]);

  useEffect(() => {
    displayedLengthRef.current = displayedContent.length;
  }, [displayedContent]);

  useEffect(() => {
    // Skip animation for history messages
    if (isHistory) return;

    if (content.length > displayedLengthRef.current) {
      const typeNextChars = (timestamp: number) => {
        if (timestamp - lastUpdateRef.current >= TYPING_SPEED) {
          lastUpdateRef.current = timestamp;

          setDisplayedContent((prev) => {
            const target = targetContentRef.current;
            if (prev.length < target.length) {
              const charsToAdd = Math.min(
                Math.ceil((target.length - prev.length) / 10) + 1,
                3,
              );
              const newContent = target.slice(0, prev.length + charsToAdd);
              displayedLengthRef.current = newContent.length;
              return newContent;
            }
            return prev;
          });
        }

        if (displayedLengthRef.current < targetContentRef.current.length) {
          animationFrameRef.current = requestAnimationFrame(typeNextChars);
        }
      };

      animationFrameRef.current = requestAnimationFrame(typeNextChars);
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [content, isHistory]);

  useEffect(() => {
    // Skip animation for history messages
    if (isHistory) return;

    if (!isStreaming && displayedContent.length < content.length) {
      const finishTyping = (timestamp: number) => {
        if (timestamp - lastUpdateRef.current >= TYPING_SPEED / 2) {
          lastUpdateRef.current = timestamp;

          setDisplayedContent((prev) => {
            const target = targetContentRef.current;
            if (prev.length < target.length) {
              const charsToAdd = Math.min(5, target.length - prev.length);
              const newContent = target.slice(0, prev.length + charsToAdd);
              displayedLengthRef.current = newContent.length;
              return newContent;
            }
            return prev;
          });
        }

        if (displayedLengthRef.current < targetContentRef.current.length) {
          animationFrameRef.current = requestAnimationFrame(finishTyping);
        }
      };

      animationFrameRef.current = requestAnimationFrame(finishTyping);

      return () => {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
      };
    }
  }, [isStreaming, content, displayedContent.length, isHistory]);

  useEffect(() => {
    // Skip for history messages
    if (isHistory) return;

    if (!isStreaming && displayedContent !== content) {
      const timeout = setTimeout(() => {
        setDisplayedContent(content);
        displayedLengthRef.current = content.length;
      }, 500);
      return () => clearTimeout(timeout);
    }
  }, [isStreaming, content, displayedContent, isHistory]);

  // Call onAnimationComplete when typing animation finishes or immediately for history
  useEffect(() => {
    if (isHistory && content.length > 0 && !hasCalledCompleteRef.current) {
      hasCalledCompleteRef.current = true;
      onAnimationComplete?.();
      return;
    }
    if (
      !isStreaming &&
      displayedContent === content &&
      content.length > 0 &&
      !hasCalledCompleteRef.current
    ) {
      hasCalledCompleteRef.current = true;
      onAnimationComplete?.();
    }
  }, [isStreaming, displayedContent, content, onAnimationComplete, isHistory]);

  // Reset the complete flag when content changes significantly (new message)
  useEffect(() => {
    if (content.length === 0) {
      hasCalledCompleteRef.current = false;
    }
  }, [content]);

  const renderedContent = useMemo(
    () => (
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {displayedContent}
      </ReactMarkdown>
    ),
    [displayedContent],
  );

  return (
    <div
      ref={contentRef}
      className="prose prose-sm dark:prose-invert max-w-none prose-headings:text-slate-900 dark:prose-headings:text-white prose-p:text-slate-700 dark:prose-p:text-slate-300 prose-strong:text-slate-900 dark:prose-strong:text-white prose-li:text-slate-700 dark:prose-li:text-slate-300"
    >
      {renderedContent}
    </div>
  );
};

export default React.memo(StreamingText);
