import React from 'react';
import {
  Brain,
  Car,
  Calendar,
  CheckCircle2,
  Circle,
  FileText,
  Loader2,
  Zap,
} from 'lucide-react';
import { NODE_DISPLAY_NAMES } from '@/constants';
import type { ThinkingStep } from '@/types';

interface ThinkingStepsProps {
  steps: ThinkingStep[];
}

const formatNodeName = (node: string): string => {
  return (
    NODE_DISPLAY_NAMES[node] ||
    node.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  );
};

const getNodeIcon = (node: string) => {
  const icons: Record<string, React.ReactNode> = {
    classify_intent: <Brain className="w-4 h-4" />,
    process_inventory: <Car className="w-4 h-4" />,
    process_documents: <FileText className="w-4 h-4" />,
    generate_response: <Zap className="w-4 h-4" />,
    handle_booking: <Calendar className="w-4 h-4" />,
  };
  return icons[node] || <Circle className="w-4 h-4" />;
};

const getStepSummary = (step: ThinkingStep): string | null => {
  if (!step.data || step.status !== 'completed') return null;

  const data = step.data as Record<string, unknown>;

  if (step.node === 'process_inventory' && data.car_embeddings_count) {
    return `Found ${data.car_embeddings_count} cars`;
  }
  if (step.node === 'process_documents' && data.document_embeddings_count) {
    return `Found ${data.document_embeddings_count} documents`;
  }
  if (step.node === 'classify_intent') {
    const intent = data.intent as { intent_type?: string } | undefined;
    if (intent?.intent_type) {
      return `Intent: ${intent.intent_type}`;
    }
  }
  return null;
};

const ThinkingSteps: React.FC<ThinkingStepsProps> = ({ steps }) => {
  if (steps.length === 0) return null;

  return (
    <div className="bg-slate-100 dark:bg-slate-800/50 rounded-xl p-4 mb-3 border border-slate-200 dark:border-slate-700 message-bubble-enter">
      <div className="flex items-center gap-2 mb-3 text-sm font-medium text-slate-600 dark:text-slate-400">
        <Brain className="w-4 h-4 animate-pulse-soft" />
        <span>Processing your request...</span>
      </div>
      <div className="space-y-2">
        {steps.map((step, idx) => (
          <div
            key={idx}
            className={`thinking-step thinking-step-enter flex items-center gap-3 text-sm ${
              step.status === 'completed'
                ? 'text-green-600 dark:text-green-400'
                : step.status === 'started'
                  ? 'text-primary dark:text-primary'
                  : 'text-slate-400'
            }`}
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            {step.status === 'completed' ? (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            ) : step.status === 'started' ? (
              <Loader2 className="w-4 h-4 flex-shrink-0 animate-spin" />
            ) : (
              <Circle className="w-4 h-4 flex-shrink-0" />
            )}
            <span className="flex items-center gap-2">
              {getNodeIcon(step.node)}
              {formatNodeName(step.node)}
            </span>
            {getStepSummary(step) && (
              <span className="text-xs text-slate-500 dark:text-slate-500 ml-auto">
                {getStepSummary(step)}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default React.memo(ThinkingSteps);
