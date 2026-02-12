import React, { createContext, useContext, useState, useCallback } from "react";
import type { ReactNode } from "react";
import type { Toast, ToastType, ToastContextType } from "@/types";
import { APP_CONFIG } from "@/config";

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [counter, setCounter] = useState(0);

  const addToast = useCallback((toast: Toast) => {
    setToasts((current) => [toast, ...current]);
    if (toast.duration) {
      setTimeout(() => {
        setToasts((current) => current.filter((t) => t.id !== toast.id));
      }, toast.duration);
    }
  }, []);

  const createToast = useCallback(
    (type: ToastType, message: string, title?: string, duration?: number) => {
      const id = counter;
      setCounter((c) => c + 1);
      addToast({ id, type, message, title, duration });
    },
    [counter, addToast],
  );

  const success = useCallback(
    (
      message: string,
      title: string = "Success",
      duration: number = APP_CONFIG.TOAST_DURATION,
    ) => createToast("success", message, title, duration),
    [createToast],
  );

  const error = useCallback(
    (
      message: string,
      title: string = "Error",
      duration: number = APP_CONFIG.TOAST_DURATION + 2000,
    ) => createToast("error", message, title, duration),
    [createToast],
  );

  const info = useCallback(
    (
      message: string,
      title: string = "Info",
      duration: number = APP_CONFIG.TOAST_DURATION,
    ) => createToast("info", message, title, duration),
    [createToast],
  );

  const warning = useCallback(
    (
      message: string,
      title: string = "Warning",
      duration: number = APP_CONFIG.TOAST_DURATION + 1000,
    ) => createToast("warning", message, title, duration),
    [createToast],
  );

  const remove = useCallback((id: number) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider
      value={{ toasts, success, error, info, warning, remove }}
    >
      {children}
    </ToastContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
};
