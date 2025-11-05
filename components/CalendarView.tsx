import React from 'react';
import { CalendarEvent } from '../types';
import { GoogleIcon, OutlookIcon, PlusIcon } from './icons';

interface CalendarViewProps {
  events: CalendarEvent[];
  connectedCalendars: { google: boolean; outlook: boolean };
  onSchedule: (event: CalendarEvent) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ events, connectedCalendars, onSchedule }) => {
  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  const filteredEvents = events.filter(event => connectedCalendars[event.calendar]);

  return (
    <div className="bg-light-bg dark:bg-dark-800 p-4 rounded-lg mb-6 transition-colors duration-300 animate-fade-in">
      <h3 className="text-lg font-bold text-light-text dark:text-white mb-4">Today's Calendar Events</h3>
      {filteredEvents.length > 0 ? (
        <ul className="space-y-3">
          {filteredEvents.map(event => (
            <li key={event.id} className="flex items-center gap-4 p-2 rounded-md bg-light-bg-secondary dark:bg-dark-900/50 group">
              <div className="w-1 h-full bg-primary rounded-full self-stretch">&nbsp;</div>
              <div className="flex-grow">
                <p className="font-semibold text-light-text dark:text-dark-100">{event.title}</p>
                <p className="text-xs text-light-text-secondary dark:text-dark-400">
                  {formatTime(event.startTime)} - {formatTime(event.endTime)}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <button onClick={() => onSchedule(event)} className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 text-xs bg-primary/20 text-primary font-semibold px-2 py-1 rounded-md hover:bg-primary/40">
                  <PlusIcon className="w-3 h-3" />
                  Schedule Focus
                </button>
                <div className="flex-shrink-0">
                  {event.calendar === 'google' ? <GoogleIcon className="w-5 h-5" /> : <OutlookIcon className="w-5 h-5" />}
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
          <p className="text-sm text-light-text-secondary dark:text-dark-400">No events to show. Connect a calendar in settings.</p>
      )}
    </div>
  );
};

export default CalendarView;