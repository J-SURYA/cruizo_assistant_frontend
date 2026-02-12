export type ToastType = "success" | "error" | "info" | "warning";

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
  title?: string;
  duration?: number;
}

export interface ToastContextType {
  toasts: Toast[];
  success: (message: string, title?: string, duration?: number) => void;
  error: (message: string, title?: string, duration?: number) => void;
  info: (message: string, title?: string, duration?: number) => void;
  warning: (message: string, title?: string, duration?: number) => void;
  remove: (id: number) => void;
}

export type DialogType = "danger" | "warning" | "info" | "input";

export interface DialogConfig {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: DialogType;
  inputType?: "text" | "textarea";
  inputValue?: string;
  inputPlaceholder?: string;
  inputRequired?: boolean;
}

export interface DialogContextType {
  activeDialog: DialogConfig | null;
  confirm: (
    message: string,
    title?: string,
    type?: "danger" | "warning" | "info",
    confirmText?: string,
    cancelText?: string,
  ) => Promise<boolean>;
  prompt: (
    message: string,
    title?: string,
    placeholder?: string,
    initialValue?: string,
    inputType?: "text" | "textarea",
    confirmText?: string,
    cancelText?: string,
  ) => Promise<string | null>;
  closeDialog: (result: unknown) => void;
}

export interface TripDetails {
  startDate?: Date;
  endDate?: Date;
  deliveryLocation?: { lat: number; lng: number };
  pickupLocation?: { lat: number; lng: number };
}

export interface TripDetailsModalData {
  deliveryDatetime: string;
  deliveryLocation: { lat: number; lng: number } | null;
  pickupDatetime: string;
  pickupLocation: { lat: number; lng: number } | null;
}
