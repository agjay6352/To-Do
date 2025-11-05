// FIX: Import React to provide the JSX namespace, which is required by the `JSX.Element` type used in the `Badge` interface.
import React from 'react';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Project {
  id: string;
  name: string;
}

export interface User {
  uid: string;
  displayName: string;
  photoURL: string;
}

export interface Comment {
    id: string;
    author: User;
    text: string;
    createdAt: string;
}

export interface Task {
  id:string;
  title: string;
  completed: boolean;
  priority: number; // 0 = None, 1 = P1 (Highest), ..., 5 = P5 (Lowest)
  projectId: string | null;

  notes: string; // Can contain HTML from the rich text editor
  dueDate: string | null;
  dueTime: string | null;
  subtasks: Subtask[];
  fileName: string | null;
  recurring: 'daily' | 'weekly' | 'monthly' | null;
  
  assignees?: User[];
  comments?: Comment[];
  
  createdAt: string;
  completedAt: string | null;
}

export interface PomodoroSettings {
  focusDuration: number;
  breakDuration: number;
  calendarConnected: {
    google: boolean;
    outlook: boolean;
  };
  geminiConnected: boolean;
  theme: 'light' | 'dark';
  soundEnabled: boolean;
}

export enum AppView {
    TODO = 'todo',
    REPORTS = 'reports',
    SETTINGS = 'settings',
    GEMINI_INBOX = 'gemini_inbox',
    WEEKLY_REVIEW = 'weekly_review'
}

export interface GamificationStats {
  points: number;
  streak: number;
  lastSessionDate: string | null;
  completedPomodoros: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: React.FC<React.SVGProps<SVGSVGElement>>;
  goal: (stats: { completedTasks: number; completedPomodoros: number; streak: number; }) => boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  calendar: 'google' | 'outlook';
}

export interface GeminiSuggestion {
    id: string;
    title: string;
    dueDate: string | null;
    dueTime: string | null;
    priority: number;
    notes: string;
    context: string; // The conversational context from which the task was derived
}

export interface WeeklyGoal {
    id: string;
    text: string;
    weekOf: string; // YYYY-MM-DD format for the start of the week
    completed: boolean;
}

export interface AppData {
  tasks: Task[];
  projects: Project[];
  settings: PomodoroSettings;
  gamificationStats: GamificationStats;
  earnedBadgeIds: string[];
  geminiSuggestions: GeminiSuggestion[];
  weeklyGoals?: WeeklyGoal[];
}