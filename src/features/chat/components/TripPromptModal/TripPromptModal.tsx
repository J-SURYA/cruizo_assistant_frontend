import React from 'react';
import { Calendar, CheckCircle2 } from 'lucide-react';

interface TripPromptModalProps {
  onSkip: () => void;
  onSetDetails: () => void;
}

const TripPromptModal: React.FC<TripPromptModalProps> = ({ onSkip, onSetDetails }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in">
        <div className="bg-gradient-to-r from-primary to-primary/80 p-6 text-white">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Set Your Trip Details</h3>
              <p className="text-white/80 text-sm">Get personalized car recommendations</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-slate-600 dark:text-slate-300">
            Setting your trip details helps us find the best cars available for your dates and
            locations.
          </p>

          <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>See cars available for your dates</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>Get accurate pricing</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span>Faster booking process</span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onSkip}
              className="flex-1 py-3 px-4 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors font-medium"
            >
              Skip for now
            </button>
            <button
              onClick={onSetDetails}
              className="flex-1 py-3 px-4 bg-primary hover:bg-primary/90 text-white rounded-xl transition-colors font-bold shadow-lg shadow-primary/20"
            >
              Set Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripPromptModal;
