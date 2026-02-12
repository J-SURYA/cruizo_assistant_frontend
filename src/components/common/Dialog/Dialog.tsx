import React, { useState, useEffect } from "react";
import { AlertCircle, AlertTriangle, Info, Edit } from "lucide-react";
import { useDialog } from "@/context";
import type { DialogType } from "@/types";

type ExtendedDialogType = DialogType | undefined;

const getIconBg = (type: ExtendedDialogType): string => {
  const backgrounds: Record<DialogType, string> = {
    danger: "bg-red-100",
    warning: "bg-yellow-100",
    info: "bg-blue-100",
    input: "bg-purple-100",
  };
  return type ? backgrounds[type] : "bg-gray-100";
};

const getIcon = (type: ExtendedDialogType) => {
  const icons: Record<DialogType, React.ReactNode> = {
    danger: <AlertCircle className="w-6 h-6 text-red-600" />,
    warning: <AlertTriangle className="w-6 h-6 text-yellow-600" />,
    info: <Info className="w-6 h-6 text-blue-600" />,
    input: <Edit className="w-6 h-6 text-purple-600" />,
  };
  return type ? icons[type] : <Info className="w-6 h-6 text-gray-600" />;
};

const getButtonStyles = (type: ExtendedDialogType): string => {
  const styles: Record<DialogType, string> = {
    danger: "bg-red-600 hover:bg-red-700 shadow-red-500/30",
    warning: "bg-yellow-600 hover:bg-yellow-700 shadow-yellow-500/30",
    info: "bg-blue-600 hover:bg-blue-700 shadow-blue-500/30",
    input: "bg-purple-600 hover:bg-purple-700 shadow-purple-500/30",
  };
  return type ? styles[type] : "bg-gray-800 hover:bg-gray-900";
};

const Dialog: React.FC = () => {
  const { activeDialog, closeDialog } = useDialog();
  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (activeDialog?.type !== "input") return;
    
    setInputValue(activeDialog.inputValue || "");
    setError(false);
  }, [activeDialog]);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (!activeDialog) return null;

  const handleConfirm = () => {
    if (activeDialog.type === "input") {
      if (activeDialog.inputRequired && !inputValue.trim()) {
        setError(true);
        return;
      }
      closeDialog(inputValue);
    } else {
      closeDialog(true);
    }
  };

  const handleCancel = () => {
    closeDialog(activeDialog.type === "input" ? null : false);
  };

  const handleKeyUp = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleConfirm();
    if (e.key === "Escape") handleCancel();
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 animate-fade-in">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={handleCancel}
        aria-hidden="true"
      />

      {/* Dialog */}
      <div
        className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md relative overflow-hidden flex flex-col pointer-events-auto modal-fade-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
      >
        {/* Header & Content */}
        <div className="p-6 pb-4">
          <div className="flex items-center gap-3 mb-2">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${getIconBg(
                activeDialog.type,
              )}`}
            >
              {getIcon(activeDialog.type)}
            </div>
            <h3
              id="dialog-title"
              className="text-xl font-bold text-gray-900 dark:text-white"
            >
              {activeDialog.title}
            </h3>
          </div>

          <div className="ml-13 lg:ml-0 mt-3 lg:mt-0 lg:pl-13">
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
              {activeDialog.message}
            </p>

            {/* Input field for input type dialog */}
            {activeDialog.type === "input" && (
              <div className="mt-4">
                {activeDialog.inputType === "text" ? (
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      setError(false);
                    }}
                    onKeyUp={handleKeyUp}
                    placeholder={activeDialog.inputPlaceholder || ""}
                    className={`w-full px-4 py-3 rounded-xl border ${
                      error
                        ? "border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    } bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none`}
                    autoFocus
                  />
                ) : (
                  <textarea
                    value={inputValue}
                    onChange={(e) => {
                      setInputValue(e.target.value);
                      setError(false);
                    }}
                    placeholder={activeDialog.inputPlaceholder || ""}
                    rows={4}
                    className={`w-full px-4 py-3 rounded-xl border ${
                      error
                        ? "border-red-500"
                        : "border-gray-300 dark:border-gray-600"
                    } bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:border-primary transition-all outline-none resize-none`}
                    autoFocus
                  />
                )}

                {error && (
                  <p className="text-red-500 text-sm mt-1">
                    This field is required
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 dark:bg-slate-900 flex justify-end gap-3">
          <button
            onClick={handleCancel}
            className="px-5 py-2.5 rounded-xl font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            {activeDialog.cancelText || "Cancel"}
          </button>
          <button
            onClick={handleConfirm}
            className={`px-5 py-2.5 rounded-xl font-bold text-white shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 ${getButtonStyles(
              activeDialog.type,
            )}`}
          >
            {activeDialog.confirmText || "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dialog;
