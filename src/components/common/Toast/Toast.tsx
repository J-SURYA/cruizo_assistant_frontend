import React from "react";
import {
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Info as InfoIcon,
  X,
} from "lucide-react";
import { useToast } from "@/context";
import type { ToastType } from "@/types";

const getStyles = (type: ToastType): string => {
  const styles: Record<ToastType, string> = {
    success: "bg-white/90 border-green-100 text-green-800 shadow-green-500/10",
    error: "bg-white/90 border-red-100 text-red-800 shadow-red-500/10",
    warning:
      "bg-white/90 border-yellow-100 text-yellow-800 shadow-yellow-500/10",
    info: "bg-white/90 border-blue-100 text-blue-800 shadow-blue-500/10",
  };
  return styles[type] || "bg-white border-gray-100 text-gray-800";
};

const getTitleColor = (type: ToastType): string => {
  const colors: Record<ToastType, string> = {
    success: "text-green-900",
    error: "text-red-900",
    warning: "text-yellow-900",
    info: "text-blue-900",
  };
  return colors[type] || "text-gray-900";
};

const getIcon = (type: ToastType) => {
  const className = "text-xl";
  const icons: Record<ToastType, React.ReactNode> = {
    success: <CheckCircle className={`${className} text-green-500`} />,
    error: <AlertCircle className={`${className} text-red-500`} />,
    warning: <AlertTriangle className={`${className} text-yellow-500`} />,
    info: <InfoIcon className={`${className} text-blue-500`} />,
  };
  return icons[type] || <InfoIcon className={className} />;
};

const Toast: React.FC = () => {
  const { toasts, remove } = useToast();

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto w-80 md:w-96 rounded-2xl shadow-lg border backdrop-blur-md transition-all overflow-hidden relative animate-slide-in ${getStyles(
            toast.type,
          )}`}
        >
          <div className="p-4 flex gap-3 items-start">
            <div className="flex-shrink-0 mt-0.5">{getIcon(toast.type)}</div>

            <div className="flex-1 min-w-0">
              <h4
                className={`font-bold text-sm leading-tight mb-1 ${getTitleColor(
                  toast.type,
                )}`}
              >
                {toast.title}
              </h4>
              <p className="text-sm font-medium opacity-90 leading-snug break-words">
                {toast.message}
              </p>
            </div>

            <button
              onClick={() => remove(toast.id)}
              className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Toast;
