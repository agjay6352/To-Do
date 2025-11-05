import React, { useMemo, useState } from 'react';
import { Task, WeeklyGoal, GamificationStats } from '../types';
import { TargetIcon, ClockIcon, PlusIcon, CheckCircleIcon } from './icons';

interface WeeklyReviewViewProps {
  tasks: Task[];
  goals: WeeklyGoal[];
  onAddGoal: (goalText: string, weekOf: string) => void;
  onUpdateGoal: (goal: WeeklyGoal) => void;
  gamificationStats: GamificationStats;
}

const getStartOfWeek = () => {
    const today = new Date();
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(today.setDate(diff)).toISOString().split('T')[0];
};

const WeeklyReviewView: React.FC<WeeklyReviewViewProps> = ({ tasks, goals, onAddGoal, onUpdateGoal, gamificationStats }) => {
    const [newGoalText, setNewGoalText] = useState('');
    const startOfWeek = getStartOfWeek();

    const weeklyStats = useMemo(() => {
        const lastWeek = new Date();
        lastWeek.setDate(lastWeek.getDate() - 7);
        const lastWeekTasks = tasks.filter(t => t.completedAt && new Date(t.completedAt) >= lastWeek);
        
        const tasksWithDueDate = lastWeekTasks.filter(t => t.dueDate);
        let onTimeCount = 0;
        if (tasksWithDueDate.length > 0) {
            tasksWithDueDate.forEach(t => {
                const completedDate = new Date(t.completedAt!);
                const dueDateTimeStr = t.dueTime ? `${t.dueDate}T${t.dueTime}` : `${t.dueDate}T23:59:59.999`;
                const dueDate = new Date(dueDateTimeStr);
                if (completedDate <= dueDate) { onTimeCount++; }
            });
        }
        
        const onTimePercentage = tasksWithDueDate.length > 0 ? Math.round((onTimeCount / tasksWithDueDate.length) * 100) : 100;

        return {
            completedCount: lastWeekTasks.length,
            onTimePercentage,
        };
    }, [tasks]);
    
    const currentWeekGoals = useMemo(() => goals.filter(g => g.weekOf === startOfWeek), [goals, startOfWeek]);

    const handleAddGoal = (e: React.FormEvent) => {
        e.preventDefault();
        if (newGoalText.trim()) {
            onAddGoal(newGoalText.trim(), startOfWeek);
            setNewGoalText('');
        }
    };
    
    return (
        <div className="animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
                <TargetIcon className="w-8 h-8 text-primary"/>
                <h2 className="text-2xl font-bold text-light-text dark:text-white">Weekly Review & Goals</h2>
            </div>

            <div className="mb-8 p-6 bg-light-bg dark:bg-dark-800 rounded-lg">
                <h3 className="text-lg font-bold text-light-text dark:text-white mb-4">Last 7 Days Summary</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                    <div className="bg-light-bg-secondary dark:bg-dark-900 p-4 rounded-md">
                        <p className="text-3xl font-bold text-primary">{weeklyStats.completedCount}</p>
                        <p className="text-sm font-semibold text-light-text-secondary dark:text-dark-300">Tasks Completed</p>
                    </div>
                     <div className="bg-light-bg-secondary dark:bg-dark-900 p-4 rounded-md">
                        <p className="text-3xl font-bold text-primary">{weeklyStats.onTimePercentage}%</p>
                        <p className="text-sm font-semibold text-light-text-secondary dark:text-dark-300">On-Time Completion</p>
                    </div>
                     <div className="bg-light-bg-secondary dark:bg-dark-900 p-4 rounded-md">
                        <p className="text-3xl font-bold text-primary">{gamificationStats.streak}</p>
                        <p className="text-sm font-semibold text-light-text-secondary dark:text-dark-300">Day Streak</p>
                    </div>
                </div>
            </div>
            
            <div className="p-6 bg-light-bg dark:bg-dark-800 rounded-lg">
                <h3 className="text-lg font-bold text-light-text dark:text-white mb-4">This Week's Goals</h3>
                <form onSubmit={handleAddGoal} className="flex gap-2 mb-4">
                    <input
                        type="text"
                        value={newGoalText}
                        onChange={(e) => setNewGoalText(e.target.value)}
                        placeholder="Set a new goal for this week..."
                        className="flex-grow bg-light-bg-secondary dark:bg-dark-900 border-2 border-light-border dark:border-dark-600 rounded-lg px-4 py-2 text-light-text dark:text-white focus:outline-none focus:border-primary"
                    />
                    <button type="submit" className="bg-primary text-white p-3 rounded-lg hover:bg-orange-600 disabled:bg-gray-500" disabled={!newGoalText.trim()}>
                        <PlusIcon className="w-5 h-5"/>
                    </button>
                </form>
                {currentWeekGoals.length > 0 ? (
                    <ul className="space-y-2">
                        {currentWeekGoals.map(goal => (
                            <li key={goal.id} className="flex items-center gap-3 p-3 bg-light-bg-secondary dark:bg-dark-900 rounded-md">
                                 <div onClick={() => onUpdateGoal({ ...goal, completed: !goal.completed })} className="cursor-pointer">
                                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${goal.completed ? 'bg-secondary border-secondary' : 'border-dark-500 hover:border-secondary'}`}>
                                        {goal.completed && <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                    </div>
                                </div>
                                <p className={`flex-grow text-light-text dark:text-dark-100 ${goal.completed ? 'line-through text-light-text-secondary dark:text-dark-400' : ''}`}>{goal.text}</p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-center text-light-text-secondary dark:text-dark-400 py-4">No goals set for this week. Time to plan!</p>
                )}
            </div>
        </div>
    );
};

export default WeeklyReviewView;