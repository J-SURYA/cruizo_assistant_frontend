import React, { createContext, useContext, useState, useCallback } from "react";
import type { ReactNode } from "react";
import type { DialogConfig, DialogContextType } from "@/types";

const DialogContext = createContext<DialogContextType | undefined>(undefined);

export const DialogProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [activeDialog, setActiveDialog] = useState<DialogConfig | null>(null);
  const [resolver, setResolver] = useState<((value: unknown) => void) | null>(
    null,
  );

  const confirm = useCallback(
    (
      message: string,
      title: string = "Confirm Action",
      type: "danger" | "warning" | "info" = "warning",
      confirmText: string = "Confirm",
      cancelText: string = "Cancel",
    ): Promise<boolean> => {
      return new Promise((resolve) => {
        setActiveDialog({
          title,
          message,
          confirmText,
          cancelText,
          type,
        });
        setResolver(() => resolve);
      });
    },
    [],
  );

  const prompt = useCallback(
    (
      message: string,
      title: string = "Input Required",
      placeholder: string = "",
      initialValue: string = "",
      inputType: "text" | "textarea" = "text",
      confirmText: string = "Submit",
      cancelText: string = "Cancel",
    ): Promise<string | null> => {
      return new Promise((resolve) => {
        setActiveDialog({
          title,
          message,
          confirmText,
          cancelText,
          type: "input",
          inputType,
          inputValue: initialValue,
          inputPlaceholder: placeholder,
          inputRequired: true,
        });
        setResolver(() => resolve);
      });
    },
    [],
  );

  const closeDialog = useCallback(
    (result: unknown) => {
      if (resolver) {
        resolver(result);
        setResolver(null);
      }
      setActiveDialog(null);
    },
    [resolver],
  );

  return (
    <DialogContext.Provider
      value={{ activeDialog, confirm, prompt, closeDialog }}
    >
      {children}
    </DialogContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useDialog = (): DialogContextType => {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error("useDialog must be used within a DialogProvider");
  }
  return context;
};
