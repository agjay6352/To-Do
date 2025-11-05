import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Task, AppView, CalendarEvent, PomodoroSettings, AppData, GeminiSuggestion, Project, WeeklyGoal } from './types';
import Header from './components/Header';
import PomodoroTimer from './components/PomodoroTimer';
import TodoList from './components/TodoList';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';
import TaskDetailModal from './components/TaskDetailModal';
import GamificationWidget from './components/GamificationWidget';
import CalendarView from './components/CalendarView';
import GeminiInbox from './components/GeminiInbox';
import WeeklyReviewView from './components/WeeklyReviewView';
import { ALL_BADGES, getNewlyEarnedBadges } from './lib/gamification';
import { useAuth } from './hooks/useAuth';
import { getUserData, saveUserData } from './lib/sync';
import { LoadingIcon } from './components/icons';

const initialSettings: PomodoroSettings = {
    focusDuration: 25,
    breakDuration: 5,
    calendarConnected: { google: false, outlook: false },
    geminiConnected: false,
    theme: 'dark',
    soundEnabled: false,
};

const initialGamificationStats = {
    points: 0,
    streak: 0,
    lastSessionDate: null,
    completedPomodoros: 0,
};

export interface AddTaskDetails {
    title: string;
    projectId: string | null;
    dueDate?: string | null;
    dueTime?: string | null;
    priority?: number;
    notes?: string;
}

const App: React.FC = () => {
  const { user, loading: authLoading, login, logout } = useAuth();
  const [dataLoading, setDataLoading] = useState(true);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [settings, setSettings] = useState<PomodoroSettings>(initialSettings);
  const [gamificationStats, setGamificationStats] = useState(initialGamificationStats);
  const [earnedBadgeIds, setEarnedBadgeIds] = useState<string[]>([]);
  const [geminiSuggestions, setGeminiSuggestions] = useState<GeminiSuggestion[]>([]);
  const [weeklyGoals, setWeeklyGoals] = useState<WeeklyGoal[]>([]);
  
  const [activeView, setActiveView] = useState<AppView>(AppView.TODO);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Apply theme to HTML element
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(settings.theme);
  }, [settings.theme]);
  
  // Effect to load data
  useEffect(() => {
    const loadData = async () => {
        setDataLoading(true);
        let data: AppData | null = null;
        if (user) {
            data = await getUserData(user.uid);
        } else {
            const localData = localStorage.getItem('localUserData');
            if (localData) {
                data = JSON.parse(localData);
            }
        }
        
        // Data Migrations
        if (data) {
            if (data.tasks && data.tasks.length > 0) {
                 if (typeof (data.tasks[0] as any).priority === 'boolean') {
                     data.tasks = data.tasks.map(task => ({ ...task, priority: (task as any).priority ? 1 : 0, }));
                 }
                 data.tasks = data.tasks.map(task => ({ ...task, projectId: task.projectId || null }));
            }
            if (data.settings && data.settings.theme === undefined) {
                data.settings.theme = 'dark';
                data.settings.soundEnabled = false;
            }
        }
        
        setTasks(data?.tasks || []);
        setProjects(data?.projects || []);
        setSettings(data?.settings || initialSettings);
        setGamificationStats(data?.gamificationStats || initialGamificationStats);
        setEarnedBadgeIds(data?.earnedBadgeIds || []);
        setGeminiSuggestions(data?.geminiSuggestions || []);
        setWeeklyGoals(data?.weeklyGoals || []);
        setDataLoading(false);
    };

    if (!authLoading) {
        loadData();
    }
  }, [user, authLoading]);

  // Effect to save data
  useEffect(() => {
    if (authLoading || dataLoading) return; 
    const appData: AppData = { tasks, projects, settings, gamificationStats, earnedBadgeIds, geminiSuggestions, weeklyGoals };
    if (user) {
        saveUserData(user.uid, appData);
    } else {
        localStorage.setItem('localUserData', JSON.stringify(appData));
    }
  }, [tasks, projects, settings, gamificationStats, earnedBadgeIds, geminiSuggestions, weeklyGoals, user, authLoading, dataLoading]);
  
  const checkAndAwardBadges = useCallback(() => {
    const completedTasksCount = tasks.filter(t => t.completed).length;
    const newBadges = getNewlyEarnedBadges(
        {...gamificationStats, completedTasks: completedTasksCount},
        earnedBadgeIds
    );
    if (newBadges.length > 0) {
        setEarnedBadgeIds(prev => [...prev, ...newBadges.map(b => b.id)]);
    }
  }, [tasks, gamificationStats, earnedBadgeIds]);

  useEffect(() => {
    if (dataLoading) return;
    checkAndAwardBadges();
  }, [gamificationStats, tasks, checkAndAwardBadges, dataLoading]);

  // Effect for daily recurring tasks regeneration
  useEffect(() => {
    const lastCheckDate = localStorage.getItem('lastRecurringCheck');
    const today = new Date().toISOString().split('T')[0];

    if (lastCheckDate === today) return;

    const tasksToCreate: Task[] = [];
    tasks.forEach(task => {
        if (task.recurring === 'daily' && task.dueDate && task.dueDate < today) {
            // Find if a task for today already exists from this recurring series
            const alreadyExists = tasks.some(t => t.title === task.title && t.recurring === 'daily' && t.dueDate === today);
            if(!alreadyExists) {
                tasksToCreate.push({
                    ...task,
                    id: Date.now().toString() + Math.random(),
                    dueDate: today,
                    completed: false,
                    completedAt: null,
                    createdAt: new Date().toISOString(),
                });
            }
        }
    });

    if (tasksToCreate.length > 0) {
        setTasks(prev => [...tasksToCreate, ...prev]);
    }
    localStorage.setItem('lastRecurringCheck', today);
  }, [tasks]);


  const addProject = useCallback((name: string) => {
    if (name.trim() === '') return;
    const newProject: Project = { id: Date.now().toString(), name: name.trim() };
    setProjects(prev => [newProject, ...prev]);
  }, []);
  
  const addTask = useCallback((details: AddTaskDetails) => {
    if (details.title.trim() === '') return;
    const newTask: Task = {
      id: Date.now().toString(),
      title: details.title,
      projectId: details.projectId,
      completed: false,
      priority: details.priority || 0,
      notes: details.notes || '',
      dueDate: details.dueDate || null,
      dueTime: details.dueTime || null,
      subtasks: [],
      fileName: null,
      recurring: null,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    setTasks(prevTasks => [newTask, ...prevTasks]);
  }, []);
  
  const updateTask = useCallback((updatedTask: Task) => {
    const originalTask = tasks.find(t => t.id === updatedTask.id);

    setTasks(prevTasks => {
        let nextRecurringTask: Task | null = null;
        
        const updatedTasks = prevTasks.map(task => {
            if (task.id === updatedTask.id) {
                if (updatedTask.completed && !task.completed) {
                    if (updatedTask.recurring && updatedTask.dueDate) {
                        const currentDueDate = new Date(updatedTask.dueDate);
                        const userTimezoneOffset = currentDueDate.getTimezoneOffset() * 60000;
                        const correctedDate = new Date(currentDueDate.getTime() + userTimezoneOffset);

                        const nextDueDate = new Date(correctedDate);
                        if (updatedTask.recurring === 'daily') {
                            nextDueDate.setDate(correctedDate.getDate() + 1);
                        } else if (updatedTask.recurring === 'weekly') {
                            nextDueDate.setDate(correctedDate.getDate() + 7);
                        } else if (updatedTask.recurring === 'monthly') {
                            nextDueDate.setMonth(correctedDate.getMonth() + 1);
                        }
                        
                        nextRecurringTask = {
                            ...updatedTask,
                            id: Date.now().toString(),
                            dueDate: nextDueDate.toISOString().split('T')[0],
                            completed: false,
                            completedAt: null,
                            createdAt: new Date().toISOString(),
                        };
                    }
                }
                return updatedTask;
            }
            return task;
        });

        if (nextRecurringTask) {
            return [nextRecurringTask, ...updatedTasks];
        }
        
        return updatedTasks;
    });
    
    if (originalTask && !originalTask.completed && updatedTask.completed) {
        const pointsMap: { [key: number]: number } = { 1: 25, 2: 20, 3: 15, 4: 10, 5: 5 };
        const pointsEarned = pointsMap[updatedTask.priority] || 5;
        setGamificationStats(prev => ({ ...prev, points: prev.points + pointsEarned, }));
    }
  }, [tasks]);

  const deleteTask = useCallback((taskId: string) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
    setSelectedTask(null);
  }, []);

  const handleSyncWithGemini = useCallback(() => {
    const mockSuggestion: GeminiSuggestion = {
      id: `gemini_${Date.now()}`,
      title: 'Plan team offsite event',
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 10 days from now
      dueTime: null,
      priority: 2,
      notes: 'Need to find a venue, set a budget, and create an agenda.',
      context: "User: 'Hey Gemini, remind me to plan the team offsite event.'\nGemini: 'Sure. I'll add a task to your FocusFlow app.'",
    };
    if (!geminiSuggestions.some(s => s.title === mockSuggestion.title)) {
        setGeminiSuggestions(prev => [mockSuggestion, ...prev]);
    }
  }, [geminiSuggestions]);
  
  const handleAddTaskFromSuggestion = useCallback((suggestion: GeminiSuggestion) => {
    addTask({ title: suggestion.title, projectId: null, dueDate: suggestion.dueDate, dueTime: suggestion.dueTime, priority: suggestion.priority, notes: suggestion.notes, });
    setGeminiSuggestions(prev => prev.filter(s => s.id !== suggestion.id));
  }, [addTask]);

  const handleDismissSuggestion = useCallback((suggestionId: string) => {
    setGeminiSuggestions(prev => prev.filter(s => s.id !== suggestionId));
  }, []);
  
  const handleTaskSelect = (task: Task) => {
    setSelectedTask(task);
  };

  const closeModal = () => {
    setSelectedTask(null);
  };
  
  const handleSessionComplete = useCallback(() => {
      const today = new Date().toDateString();
      setGamificationStats(prev => {
          const lastDate = prev.lastSessionDate;
          let newStreak = prev.streak;
          
          if (lastDate) {
              const yesterday = new Date();
              yesterday.setDate(yesterday.getDate() - 1);
              if (lastDate === yesterday.toDateString()) { newStreak += 1; } 
              else if (lastDate !== today) { newStreak = 1; }
          } else { newStreak = 1; }

          return { points: prev.points + 25, streak: newStreak, lastSessionDate: today, completedPomodoros: (prev.completedPomodoros || 0) + 1 };
      });
  }, []);

  const handleScheduleFromCalendar = useCallback((event: CalendarEvent) => {
    addTask({
        title: event.title,
        projectId: null,
        dueDate: event.startTime.split('T')[0],
        dueTime: event.startTime.split('T')[1].substring(0, 5),
        priority: 1, // High priority by default
    });
  }, [addTask]);

  const addWeeklyGoal = useCallback((goalText: string, weekOf: string) => {
    const newGoal: WeeklyGoal = {
        id: Date.now().toString(),
        text: goalText,
        weekOf: weekOf,
        completed: false
    };
    setWeeklyGoals(prev => [...prev, newGoal]);
  }, []);

  const updateWeeklyGoal = useCallback((updatedGoal: WeeklyGoal) => {
    setWeeklyGoals(prev => prev.map(g => g.id === updatedGoal.id ? updatedGoal : g));
  }, []);

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const priorityA = a.priority === 0 ? 99 : a.priority;
      const priorityB = b.priority === 0 ? 99 : b.priority;
      if (priorityA !== priorityB) return priorityA - priorityB;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [tasks]);

  const earnedBadges = useMemo(() => {
      return ALL_BADGES.filter(badge => earnedBadgeIds.includes(badge.id));
  }, [earnedBadgeIds]);
  
  const mockCalendarEvents: CalendarEvent[] = [
      { id: '1', title: 'Team Standup', startTime: '2024-08-15T09:00:00', endTime: '2024-08-15T09:15:00', calendar: 'google' },
      { id: '2', title: 'Design Review', startTime: '2024-08-15T11:00:00', endTime: '2024-08-15T12:00:00', calendar: 'outlook' },
  ];
  
  const showCalendar = settings.calendarConnected.google || settings.calendarConnected.outlook;

  const renderContent = () => {
    if (authLoading || dataLoading) {
        return ( <div className="flex justify-center items-center h-full"> <LoadingIcon className="w-12 h-12 text-primary animate-spin" /> </div> );
    }

    switch (activeView) {
      case AppView.REPORTS:
        return <ReportsView tasks={tasks} />;
      case AppView.SETTINGS:
        return <SettingsView settings={settings} setSettings={setSettings} tasks={tasks} projects={projects} />;
      case AppView.GEMINI_INBOX:
        return <GeminiInbox suggestions={geminiSuggestions} onSync={handleSyncWithGemini} onAddTask={handleAddTaskFromSuggestion} onDismiss={handleDismissSuggestion} isConnected={settings.geminiConnected} />;
      case AppView.WEEKLY_REVIEW:
        return <WeeklyReviewView tasks={tasks} goals={weeklyGoals} onAddGoal={addWeeklyGoal} onUpdateGoal={updateWeeklyGoal} gamificationStats={gamificationStats} />;
      case AppView.TODO:
      default:
        return (
            <>
                {showCalendar && <CalendarView events={mockCalendarEvents} connectedCalendars={settings.calendarConnected} onSchedule={handleScheduleFromCalendar} />}
                <TodoList tasks={sortedTasks} projects={projects} onAddTask={addTask} onAddProject={addProject} onUpdateTask={updateTask} onSelectTask={handleTaskSelect} />
            </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-800 font-sans transition-colors duration-300">
      <div className="container mx-auto max-w-6xl p-4 md:p-6 lg:p-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1 flex flex-col gap-8">
            <Header activeView={activeView} setActiveView={setActiveView} user={user} onLogin={login} onLogout={logout} />
            <PomodoroTimer settings={settings} onSessionComplete={handleSessionComplete} />
            <GamificationWidget stats={gamificationStats} earnedBadges={earnedBadges}/>
            <div className="bg-light-bg-secondary dark:bg-dark-700 p-4 rounded-lg text-center text-sm text-light-text-secondary dark:text-dark-400 transition-colors duration-300">
                {user ? ( <p>✅ Data is synced to your account.</p> ) 
                      : ( <> <p>💡 Login to sync data across devices.</p> <p>Currently, data is saved locally.</p> </> )}
            </div>
          </div>
          <main className="md:col-span-2 bg-light-bg-secondary dark:bg-dark-700 p-6 rounded-2xl shadow-lg min-h-[70vh] transition-colors duration-300">
            {renderContent()}
          </main>
        </div>
      </div>
      {selectedTask && (
        <TaskDetailModal task={selectedTask} projects={projects} currentUser={user} onClose={closeModal} onUpdate={updateTask} onDelete={deleteTask} />
      )}
    </div>
  );
};

export default App;