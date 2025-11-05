
import React, { useMemo, useState } from 'react';
import { Task } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AlertIcon, ClockIcon } from './icons';
import CalendarHeatmap from './CalendarHeatmap';

interface ReportsViewProps {
  tasks: Task[];
}

type ReportPeriod = 'week' | 'month' | 'year' | 'all';

const PeriodButton: React.FC<{
    label: string;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 rounded-md font-semibold transition-colors text-sm ${
            isActive ? 'bg-primary text-white' : 'bg-light-bg-secondary dark:bg-dark-900 text-light-text-secondary dark:text-dark-300 hover:bg-light-border dark:hover:bg-dark-600'
        }`}
    >
        {label}
    </button>
);

const ReportsView: React.FC<ReportsViewProps> = ({ tasks }) => {
  const [period, setPeriod] = useState<ReportPeriod>('week');
  
  const completedTasks = useMemo(() => tasks.filter(task => task.completed && task.completedAt), [tasks]);
  
  const overdueTasksCount = useMemo(() => {
    const now = new Date();
    return tasks.filter(t => {
      if (t.recurring === 'daily') { return false; }
      if (!t.completed && t.dueDate) {
        const dueDateTimeStr = t.dueTime ? `${t.dueDate}T${t.dueTime}` : `${t.dueDate}T23:59:59.999`;
        const dueDateTime = new Date(dueDateTimeStr);
        return dueDateTime < now;
      }
      return false;
    }).length;
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const now = new Date();
    now.setHours(23, 59, 59, 999);

    if (period === 'week') {
        const lastWeek = new Date();
        lastWeek.setDate(now.getDate() - 6);
        lastWeek.setHours(0,0,0,0);
        return completedTasks.filter(t => new Date(t.completedAt!) >= lastWeek);
    }
    if (period === 'month') {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        startOfMonth.setHours(0,0,0,0);
        return completedTasks.filter(t => new Date(t.completedAt!) >= startOfMonth);
    }
    if (period === 'year') {
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        startOfYear.setHours(0,0,0,0);
        return completedTasks.filter(t => new Date(t.completedAt!) >= startOfYear);
    }
    return completedTasks;
  }, [completedTasks, period]);
  
  const { onTimeCompletionPercentage, lateCompletionsCount } = useMemo(() => {
    const tasksWithDueDate = filteredTasks.filter(t => t.dueDate);
    if (tasksWithDueDate.length === 0) return { onTimeCompletionPercentage: 100, lateCompletionsCount: 0 };

    let onTimeCount = 0;
    tasksWithDueDate.forEach(t => {
        const completedDate = new Date(t.completedAt!);
        const dueDateTimeStr = t.dueTime ? `${t.dueDate}T${t.dueTime}` : `${t.dueDate}T23:59:59.999`;
        const dueDate = new Date(dueDateTimeStr);
        if (completedDate <= dueDate) { onTimeCount++; }
    });
    
    const percentage = Math.round((onTimeCount / tasksWithDueDate.length) * 100);
    return { onTimeCompletionPercentage: percentage, lateCompletionsCount: tasksWithDueDate.length - onTimeCount };
  }, [filteredTasks]);

  const { chartData, chartTitle } = useMemo(() => {
    let title = '';
    let data: { name: string; completed: number }[] = [];
    switch (period) {
        case 'week':
            title = 'Completed Tasks This Week';
            const today = new Date();
            for (let i = 6; i >= 0; i--) {
                const date = new Date(today);
                date.setDate(today.getDate() - i);
                const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
                data.push({ name: dayName, completed: filteredTasks.filter(task => new Date(task.completedAt!).toDateString() === date.toDateString()).length });
            }
            break;
        case 'month':
            title = 'Completed Tasks This Month';
            const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
            data = Array.from({ length: daysInMonth }, (_, i) => ({ name: `${i + 1}`, completed: 0 }));
            filteredTasks.forEach(task => { data[new Date(task.completedAt!).getDate() - 1].completed++; });
            break;
        case 'year':
            title = 'Completed Tasks This Year';
            data = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(name => ({ name, completed: 0 }));
            filteredTasks.forEach(task => { data[new Date(task.completedAt!).getMonth()].completed++; });
            break;
        case 'all':
            title = 'Completed Tasks (All Time)';
            const grouped = filteredTasks.reduce((acc, task) => {
                const key = new Date(task.completedAt!).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
                acc[key] = (acc[key] || 0) + 1;
                return acc;
            }, {} as Record<string, number>);
            data = Object.entries(grouped).map(([name, completed]) => ({ name, completed }));
            break;
    }
    return { chartData: data, chartTitle: title };
  }, [filteredTasks, period]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-2xl font-bold text-light-text dark:text-white">Progress Report</h2>
        <div className="flex items-center gap-2 p-1 bg-light-bg dark:bg-dark-800 rounded-lg">
            <PeriodButton label="Week" isActive={period === 'week'} onClick={() => setPeriod('week')} />
            <PeriodButton label="Month" isActive={period === 'month'} onClick={() => setPeriod('month')} />
            <PeriodButton label="Year" isActive={period === 'year'} onClick={() => setPeriod('year')} />
            <PeriodButton label="All" isActive={period === 'all'} onClick={() => setPeriod('all')} />
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-light-bg-secondary dark:bg-dark-800 p-6 rounded-lg">
          <h3 className="text-light-text-secondary dark:text-dark-300 font-semibold">Tasks Completed ({period})</h3>
          <p className="text-4xl font-bold text-light-text dark:text-white mt-2">{filteredTasks.length}</p>
        </div>
        <div className="bg-light-bg-secondary dark:bg-dark-800 p-6 rounded-lg">
          <div className="flex items-center gap-2"> <ClockIcon className="w-5 h-5 text-light-text-secondary dark:text-dark-300"/> <h3 className="text-light-text-secondary dark:text-dark-300 font-semibold">On-Time Completion</h3> </div>
          <p className="text-4xl font-bold text-light-text dark:text-white mt-2">{onTimeCompletionPercentage}%</p>
        </div>
        <div className="bg-light-bg-secondary dark:bg-dark-800 p-6 rounded-lg">
          <div className="flex items-center gap-2"> <AlertIcon className="w-5 h-5 text-light-text-secondary dark:text-dark-300"/> <h3 className="text-light-text-secondary dark:text-dark-300 font-semibold">Completed Late</h3> </div>
          <p className={`text-4xl font-bold mt-2 ${lateCompletionsCount > 0 ? 'text-orange-500' : 'text-light-text dark:text-white'}`}>{lateCompletionsCount}</p>
        </div>
        <div className="bg-light-bg-secondary dark:bg-dark-800 p-6 rounded-lg col-span-1 sm:col-span-2 lg:col-span-3">
          <div className="flex items-center gap-2"> <AlertIcon className="w-5 h-5 text-light-text-secondary dark:text-dark-300"/> <h3 className="text-light-text-secondary dark:text-dark-300 font-semibold">Currently Overdue</h3> </div>
          <p className={`text-4xl font-bold mt-2 ${overdueTasksCount > 0 ? 'text-red-500' : 'text-light-text dark:text-white'}`}>{overdueTasksCount}</p>
        </div>
      </div>
      <div className="bg-light-bg-secondary dark:bg-dark-800 p-6 rounded-lg mb-8">
        <h3 className="text-lg font-bold text-light-text dark:text-white mb-4">Productivity Heatmap (Last Year)</h3>
        <CalendarHeatmap tasks={completedTasks} />
      </div>
      <div className="bg-light-bg-secondary dark:bg-dark-800 p-6 rounded-lg">
        <h3 className="text-lg font-bold text-light-text dark:text-white mb-4">{chartTitle}</h3>
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-dark-600)" />
                <XAxis dataKey="name" stroke="var(--color-dark-400)" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} stroke="var(--color-dark-400)" tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--color-dark-800)', border: '1px solid var(--color-dark-600)', borderRadius: '0.5rem' }} labelStyle={{ color: 'var(--color-dark-200)', fontWeight: 'bold' }} itemStyle={{ color: 'var(--color-primary)' }} />
                <Bar dataKey="completed" fill="var(--color-primary)" name="Tasks Completed" barSize={30}/>
              </BarChart>
            </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default ReportsView;
