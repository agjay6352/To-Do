
import React from 'react';
import { GeminiSuggestion } from '../types';
import { SparkleIcon, InboxIcon, PlusIcon, CloseIcon, CalendarIcon, FlagIcon } from './icons';
import { PRIORITY_CONFIG } from '../lib/priority';

interface GeminiInboxProps {
  suggestions: GeminiSuggestion[];
  onSync: () => void;
  onAddTask: (suggestion: GeminiSuggestion) => void;
  onDismiss: (suggestionId: string) => void;
  isConnected: boolean;
}

const GeminiInbox: React.FC<GeminiInboxProps> = ({ suggestions, onSync, onAddTask, onDismiss, isConnected }) => {

  const formatDueDateTime = (suggestion: GeminiSuggestion) => {
    if (!suggestion.dueDate) return null;
    const date = new Date(suggestion.dueDate);
    const userTimezoneOffset = date.getTimezoneOffset() * 60000;
    const correctedDate = new Date(date.getTime() + userTimezoneOffset);
    const dateString = correctedDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

    if (!suggestion.dueTime) return dateString;
    const timeParts = suggestion.dueTime.split(':');
    const timeDate = new Date();
    timeDate.setHours(parseInt(timeParts[0]), parseInt(timeParts[1]));
    const timeString = timeDate.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    
    return `${dateString} at ${timeString}`;
  };

  if (!isConnected) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center">
            <SparkleIcon className="w-16 h-16 text-purple-400 mb-4" />
            <h2 className="text-xl font-bold text-light-text dark:text-white mb-2">Connect to Gemini</h2>
            <p className="text-light-text-secondary dark:text-dark-300 max-w-sm">Enable the Gemini integration in Settings to sync tasks directly from your conversations.</p>
        </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex items-center gap-3">
          <InboxIcon className="w-6 h-6 text-purple-400" />
          <h2 className="text-2xl font-bold text-light-text dark:text-white">Gemini Inbox</h2>
        </div>
        <button
          onClick={onSync}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-light-bg dark:bg-dark-800 hover:bg-light-border dark:hover:bg-dark-600 text-light-text dark:text-white font-semibold py-2 px-4 rounded-lg transition-colors"
        >
          <SparkleIcon className="w-5 h-5" />
          <span>Sync with Gemini (Simulate)</span>
        </button>
      </div>

      <div className="flex-grow overflow-y-auto pr-2 -mr-2">
        {suggestions.length > 0 ? (
          <ul className="space-y-4">
            {suggestions.map(suggestion => {
              const priorityConfig = suggestion.priority > 0 ? PRIORITY_CONFIG[suggestion.priority] : null;

              return (
              <li key={suggestion.id} className="bg-light-bg dark:bg-dark-800 p-4 rounded-lg">
                <p className="font-bold text-lg text-light-text dark:text-white mb-2">{suggestion.title}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-light-text-secondary dark:text-dark-300 mb-3">
                  {suggestion.dueDate && (
                    <div className="flex items-center gap-1.5"><CalendarIcon className="w-4 h-4" /><span>{formatDueDateTime(suggestion)}</span></div>
                  )}
                  {priorityConfig && (
                    <div className={`flex items-center gap-1.5 ${priorityConfig.textColor}`}><FlagIcon className="w-4 h-4" /><span>{priorityConfig.label}</span></div>
                  )}
                </div>

                {suggestion.notes && <p className="text-light-text dark:text-dark-200 mb-3">{suggestion.notes}</p>}

                <div className="bg-light-bg-secondary dark:bg-dark-900 p-3 rounded-md text-sm">
                  <p className="text-light-text-secondary dark:text-dark-400 font-semibold mb-1">Source Context:</p>
                  <p className="text-light-text-secondary dark:text-dark-300 whitespace-pre-wrap font-mono text-xs">"{suggestion.context}"</p>
                </div>
                
                <div className="flex items-center justify-end gap-3 mt-4">
                  <button onClick={() => onDismiss(suggestion.id)} className="text-light-text-secondary dark:text-dark-300 hover:text-light-text dark:hover:text-white font-semibold flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-light-border dark:hover:bg-dark-600 transition-colors">
                    <CloseIcon className="w-4 h-4" /> Dismiss
                  </button>
                  <button onClick={() => onAddTask(suggestion)} className="text-white bg-primary hover:bg-orange-600 font-semibold flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors">
                    <PlusIcon className="w-4 h-4" /> Add Task
                  </button>
                </div>
              </li>
            )})}
          </ul>
        ) : (
          <div className="text-center py-10">
            <p className="text-light-text-secondary dark:text-dark-400">Your Gemini Inbox is empty.</p>
            <p className="text-light-text-secondary/80 dark:text-dark-500 text-sm mt-1">Click "Sync" to check for new tasks from your conversations.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GeminiInbox;
