import React from 'react';
import { AppView, User } from '../types';
import { ListIcon, ChartIcon, SettingsIcon, CheckCircleIcon, GoogleIcon, InboxIcon, TargetIcon } from './icons';

interface HeaderProps {
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
}

const NavButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 w-full text-left
      ${
        isActive
          ? 'bg-primary text-white shadow-md'
          : 'text-light-text-secondary dark:text-dark-200 hover:bg-light-border dark:hover:bg-dark-600 hover:text-light-text dark:hover:text-white'
      }`}
  >
    {icon}
    <span className="font-semibold">{label}</span>
  </button>
);

const Header: React.FC<HeaderProps> = ({ activeView, setActiveView, user, onLogin, onLogout }) => {
  return (
    <header className="bg-light-bg-secondary dark:bg-dark-700 p-4 rounded-2xl shadow-lg transition-colors duration-300">
       <div className="flex items-center justify-between mb-6 px-2">
            <div className="flex items-center gap-3">
                <CheckCircleIcon className="w-8 h-8 text-primary"/>
                <h1 className="text-2xl font-bold text-light-text dark:text-white">FocusFlow</h1>
            </div>
       </div>

      {user ? (
        <div className="mb-6 flex flex-col items-center text-center">
            <img src={user.photoURL} alt={user.displayName} className="w-16 h-16 rounded-full mb-3 border-2 border-primary" />
            <p className="font-semibold text-light-text dark:text-white">{user.displayName}</p>
            <button onClick={onLogout} className="text-sm text-light-text-secondary dark:text-dark-300 hover:text-primary mt-1 transition-colors">Logout</button>
        </div>
      ) : (
        <div className="mb-6 px-2">
            <button
                onClick={onLogin}
                className="w-full bg-light-bg dark:bg-dark-800 hover:bg-light-border dark:hover:bg-dark-600 text-light-text dark:text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-3 transition-colors duration-300"
            >
                <GoogleIcon className="w-5 h-5" />
                <span>Login with Google</span>
            </button>
        </div>
      )}

      <nav className="flex flex-col gap-2">
        <NavButton
          icon={<ListIcon className="w-5 h-5" />}
          label="To-Do List"
          isActive={activeView === AppView.TODO}
          onClick={() => setActiveView(AppView.TODO)}
        />
        <NavButton
          icon={<InboxIcon className="w-5 h-5" />}
          label="Gemini Inbox"
          isActive={activeView === AppView.GEMINI_INBOX}
          onClick={() => setActiveView(AppView.GEMINI_INBOX)}
        />
        <NavButton
          icon={<TargetIcon className="w-5 h-5" />}
          label="Weekly Review"
          isActive={activeView === AppView.WEEKLY_REVIEW}
          onClick={() => setActiveView(AppView.WEEKLY_REVIEW)}
        />
        <NavButton
          icon={<ChartIcon className="w-5 h-5" />}
          label="Reports"
          isActive={activeView === AppView.REPORTS}
          onClick={() => setActiveView(AppView.REPORTS)}
        />
        <NavButton
          icon={<SettingsIcon className="w-5 h-5" />}
          label="Settings"
          isActive={activeView === AppView.SETTINGS}
          onClick={() => setActiveView(AppView.SETTINGS)}
        />
      </nav>
    </header>
  );
};

export default Header;