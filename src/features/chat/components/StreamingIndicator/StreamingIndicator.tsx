import React from 'react';

const StreamingIndicator: React.FC = () => (
  <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 py-2">
    <div className="flex gap-1 streaming-indicator">
      <span
        className="w-2 h-2 bg-primary/60 dark:bg-primary/80 rounded-full animate-bounce"
        style={{ animationDelay: '0ms' }}
      />
      <span
        className="w-2 h-2 bg-primary/60 dark:bg-primary/80 rounded-full animate-bounce"
        style={{ animationDelay: '150ms' }}
      />
      <span
        className="w-2 h-2 bg-primary/60 dark:bg-primary/80 rounded-full animate-bounce"
        style={{ animationDelay: '300ms' }}
      />
    </div>
    <span className="text-sm font-medium">AI is thinking</span>
  </div>
);

export default StreamingIndicator;
