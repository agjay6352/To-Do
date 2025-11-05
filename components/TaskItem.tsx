
import React from 'react';
import { Task } from '../types';
import { CalendarIcon, NoteIcon, RecurringIcon } from './icons';
import { PRIORITY_CONFIG } from '../lib/priority';

interface TaskItemProps {
  task: Task;
  onUpdate: (task: Task) => void;
  onSelect: (task: Task) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onUpdate, onSelect }) => {
  const handleToggleComplete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdate({ ...task, completed: !task.completed, completedAt: !task.completed ? new Date().toISOString() : null });
  };
  
  const priorityConfig = task.priority > 0 ? PRIORITY_CONFIG[task.priority] : null;

  const formatDueDateTime = () => {
    if (!task.dueDate) return '';
    const date = new Date(task.dueDate);
    const userTimezoneOffset = date.getTimezoneOffset() * 60000;
    const correctedDate = new Date(date.getTime() + userTimezoneOffset);

    const dateString = correctedDate.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
    });

    if (!task.dueTime) return dateString;

    const timeParts = task.dueTime.split(':');
    const timeDate = new Date();
    timeDate.setHours(parseInt(timeParts[0]), parseInt(timeParts[1]));
    
    const timeString = timeDate.toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
    });

    return `${dateString} at ${timeString}`;
  };

  return (
    <li
      onClick={() => onSelect(task)}
      className={`bg-light-bg-secondary dark:bg-dark-800 rounded-lg flex items-center gap-4 cursor-pointer transition-all duration-200 hover:bg-light-border dark:hover:bg-dark-600 group border-l-4 ${priorityConfig ? priorityConfig.borderColor : 'border-transparent'}`}
    >
        <div className="pl-4">
            <div onClick={handleToggleComplete} className="cursor-pointer">
                <div
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                    ${task.completed ? 'bg-primary border-primary' : 'border-dark-500 group-hover:border-primary'}`}
                >
                {task.completed && (
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                )}
                </div>
            </div>
        </div>
      <div className="flex-grow py-4 pr-4">
        <p className={`text-light-text dark:text-dark-100 transition-colors ${task.completed ? 'line-through text-light-text-secondary dark:text-dark-400' : ''}`}>
          {task.title}
        </p>
        <div className="flex items-center gap-4 text-xs text-light-text-secondary dark:text-dark-400 mt-1">
            {task.recurring && <span title={`Repeats ${task.recurring}`}><RecurringIcon className="w-3.5 h-3.5" /></span>}
            {task.dueDate && <div className="flex items-center gap-1"><CalendarIcon className="w-3 h-3"/><span>{formatDueDateTime()}</span></div>}
            {task.notes && <NoteIcon className="w-3 h-3"/>}
            {task.subtasks.length > 0 && <span>{task.subtasks.filter(st => st.completed).length}/{task.subtasks.length}</span>}
        </div>
      </div>
    </li>
  );
};

export default TaskItem;
