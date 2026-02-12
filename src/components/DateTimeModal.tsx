import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Calendar, X, AlertCircle } from "lucide-react";

interface DateTimeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (start: string, end: string) => void;
}

const DateTimeModal: React.FC<DateTimeModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  const formatDateTimeLocal = (date: Date) => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const getMinDate = useCallback(() => {
    return formatDateTimeLocal(new Date());
  }, []);

  const initialEndTime = useMemo(
    () =>
      formatDateTimeLocal(new Date(new Date().getTime() + 24 * 60 * 60 * 1000)),
    [],
  );

  const [startTime, setStartTime] = useState(getMinDate());
  const [endTime, setEndTime] = useState(initialEndTime);
  const [error, setError] = useState<string | null>(null);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (isOpen) {
      setStartTime(getMinDate());
      setEndTime(
        formatDateTimeLocal(
          new Date(new Date().getTime() + 24 * 60 * 60 * 1000),
        ),
      );
      setError(null);
    }
  }, [isOpen, getMinDate]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const validate = () => {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const now = new Date();

    if (start <= now) {
      setError("Start time must be in the future.");
      return false;
    }

    const maxStartDate = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);
    if (start > maxStartDate) {
      setError("Start booking within the next 15 days.");
      return false;
    }

    if (start.getMinutes() !== 0 && start.getMinutes() !== 30) {
      setError(
        "Start time must be on the hour or half-hour (e.g., 10:00, 10:30).",
      );
      return false;
    }
    if (end.getMinutes() !== 0 && end.getMinutes() !== 30) {
      setError("End time must be on the hour or half-hour.");
      return false;
    }

    if (end <= start) {
      setError("End time must be after start time.");
      return false;
    }

    const diffMs = end.getTime() - start.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);

    if (diffHours < 8) {
      setError("Minimum booking duration is 8 hours.");
      return false;
    }
    if (diffHours > 15 * 24) {
      setError("Maximum booking duration is 15 days.");
      return false;
    }

    setError(null);
    return true;
  };

  const handleConfirm = () => {
    if (validate()) {
      onConfirm(startTime, endTime);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-primary text-white">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Select Trip Dates
          </h3>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide">
              Start Time
            </label>
            <div className="relative">
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  setError(null);
                }}
                min={getMinDate()}
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-slate-50 dark:bg-slate-700 dark:text-white"
              />
            </div>
            <p className="text-xs text-slate-500">
              Pick a time in 30-min intervals (e.g., 10:00, 10:30)
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide">
              End Time
            </label>
            <div className="relative">
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  setError(null);
                }}
                min={startTime}
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-slate-50 dark:bg-slate-700 dark:text-white"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm flex items-start gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3 bg-slate-50 dark:bg-slate-900">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            className="px-6 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition-colors font-bold shadow-lg shadow-primary/20"
          >
            Confirm Dates
          </button>
        </div>
      </div>
    </div>
  );
};

export default DateTimeModal;
