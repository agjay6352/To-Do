
import React from 'react';
import { PomodoroSettings, Task, Project } from '../types';
import { GoogleIcon, OutlookIcon, GeminiIcon } from './icons';
import { exportTasksToCSV } from '../lib/csv';

interface SettingsViewProps {
  settings: PomodoroSettings;
  setSettings: React.Dispatch<React.SetStateAction<PomodoroSettings>>;
  tasks: Task[];
  projects: Project[];
}

const SettingsView: React.FC<SettingsViewProps> = ({ settings, setSettings, tasks, projects }) => {
    
    const handleValueChange = (field: keyof PomodoroSettings, value: any) => {
        setSettings(s => ({...s, [field]: value}));
    }

    const toggleCalendarConnection = (calendar: 'google' | 'outlook') => {
        setSettings(s => ({...s, calendarConnected: { ...s.calendarConnected, [calendar]: !s.calendarConnected[calendar] }}));
    }

  return (
    <div>
      <h2 className="text-2xl font-bold text-light-text dark:text-white mb-6">Settings</h2>
      <div className="space-y-8">
        <div className="space-y-6 bg-light-bg-secondary dark:bg-dark-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-light-text dark:text-dark-100 border-b border-light-border dark:border-dark-600 pb-3">Appearance</h3>
            <div className="flex flex-col sm:flex-row items-center justify-between">
                <label className="text-light-text-secondary dark:text-dark-200 mb-2 sm:mb-0">Theme</label>
                <div className="flex items-center gap-2 p-1 bg-light-bg dark:bg-dark-900 rounded-lg">
                    <button onClick={() => handleValueChange('theme', 'light')} className={`px-4 py-1.5 rounded-md font-semibold text-sm ${settings.theme === 'light' ? 'bg-primary text-white' : 'text-light-text-secondary dark:text-dark-300'}`}>Light</button>
                    <button onClick={() => handleValueChange('theme', 'dark')} className={`px-4 py-1.5 rounded-md font-semibold text-sm ${settings.theme === 'dark' ? 'bg-primary text-white' : 'text-light-text-secondary dark:text-dark-300'}`}>Dark</button>
                </div>
            </div>
        </div>
        <div className="space-y-6 bg-light-bg-secondary dark:bg-dark-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-light-text dark:text-dark-100 border-b border-light-border dark:border-dark-600 pb-3">Timer</h3>
            <div className="flex flex-col sm:flex-row items-center justify-between">
                <label className="text-light-text-secondary dark:text-dark-200 mb-2 sm:mb-0">Ambient Sounds</label>
                <button onClick={() => handleValueChange('soundEnabled', !settings.soundEnabled)} className={`px-4 py-2 rounded-lg font-semibold transition-colors ${settings.soundEnabled ? 'bg-green-600 text-white' : 'bg-light-bg dark:bg-dark-600 text-light-text-secondary dark:text-dark-200'}`}>
                    {settings.soundEnabled ? 'Enabled' : 'Disabled'}
                </button>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-between">
                <label htmlFor="focus-duration" className="text-light-text-secondary dark:text-dark-200 mb-2 sm:mb-0">Focus (minutes)</label>
                <input id="focus-duration" type="number" min="1" value={settings.focusDuration} onChange={e => handleValueChange('focusDuration', parseInt(e.target.value, 10) || 1)} className="w-full sm:w-24 bg-light-bg dark:bg-dark-900 border-2 border-light-border dark:border-dark-600 rounded-lg px-3 py-2 text-light-text dark:text-white focus:outline-none focus:border-primary"/>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-between">
                <label htmlFor="break-duration" className="text-light-text-secondary dark:text-dark-200 mb-2 sm:mb-0">Break (minutes)</label>
                <input id="break-duration" type="number" min="1" value={settings.breakDuration} onChange={e => handleValueChange('breakDuration', parseInt(e.target.value, 10) || 1)} className="w-full sm:w-24 bg-light-bg dark:bg-dark-900 border-2 border-light-border dark:border-dark-600 rounded-lg px-3 py-2 text-light-text dark:text-white focus:outline-none focus:border-primary"/>
            </div>
        </div>
        <div className="space-y-6 bg-light-bg-secondary dark:bg-dark-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-light-text dark:text-dark-100 border-b border-light-border dark:border-dark-600 pb-3">Integrations</h3>
            <p className="text-sm text-light-text-secondary dark:text-dark-400">Connect accounts to streamline workflow. (Simulated)</p>
             <div className="flex flex-col sm:flex-row items-center justify-between">
                <div className="flex items-center gap-3"> <GeminiIcon className="w-6 h-6"/> <span className="text-light-text-secondary dark:text-dark-200">Connect to Gemini</span> </div>
                 <button onClick={() => handleValueChange('geminiConnected', !settings.geminiConnected)} className={`px-4 py-2 rounded-lg font-semibold transition-colors ${settings.geminiConnected ? 'bg-green-600 text-white' : 'bg-light-bg dark:bg-dark-600 text-light-text-secondary dark:text-dark-200'}`}> {settings.geminiConnected ? 'Connected' : 'Connect'} </button>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-between">
                <div className="flex items-center gap-3"> <GoogleIcon className="w-6 h-6"/> <span className="text-light-text-secondary dark:text-dark-200">Google Calendar</span> </div>
                <button onClick={() => toggleCalendarConnection('google')} className={`px-4 py-2 rounded-lg font-semibold transition-colors ${settings.calendarConnected.google ? 'bg-green-600 text-white' : 'bg-light-bg dark:bg-dark-600 text-light-text-secondary dark:text-dark-200'}`}> {settings.calendarConnected.google ? 'Connected' : 'Connect'} </button>
            </div>
             <div className="flex flex-col sm:flex-row items-center justify-between">
                <div className="flex items-center gap-3"> <OutlookIcon className="w-6 h-6"/> <span className="text-light-text-secondary dark:text-dark-200">Outlook Calendar</span> </div>
                <button onClick={() => toggleCalendarConnection('outlook')} className={`px-4 py-2 rounded-lg font-semibold transition-colors ${settings.calendarConnected.outlook ? 'bg-green-600 text-white' : 'bg-light-bg dark:bg-dark-600 text-light-text-secondary dark:text-dark-200'}`}> {settings.calendarConnected.outlook ? 'Connected' : 'Connect'} </button>
            </div>
        </div>
        <div className="space-y-6 bg-light-bg-secondary dark:bg-dark-800 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-light-text dark:text-dark-100 border-b border-light-border dark:border-dark-600 pb-3">Data</h3>
             <div className="flex flex-col sm:flex-row items-center justify-between">
                <p className="text-light-text-secondary dark:text-dark-200 mb-2 sm:mb-0">Export all your task data to a CSV file.</p>
                <button onClick={() => exportTasksToCSV(tasks, projects)} className="font-semibold bg-primary text-white py-2 px-4 rounded-lg hover:bg-orange-600 transition-colors">Export Data</button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
