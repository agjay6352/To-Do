
import { Task, Project } from '../types';

export const exportTasksToCSV = (tasks: Task[], projects: Project[]): void => {
  const projectMap = new Map(projects.map(p => [p.id, p.name]));

  const headers = [
    'ID', 'Title', 'Completed', 'Priority', 'Project', 'Notes', 
    'Due Date', 'Due Time', 'Recurring', 'Created At', 'Completed At'
  ];

  const rows = tasks.map(task => [
    task.id,
    `"${task.title.replace(/"/g, '""')}"`,
    task.completed,
    task.priority,
    task.projectId ? `"${projectMap.get(task.projectId) || 'N/A'}"` : '',
    `"${task.notes.replace(/"/g, '""').replace(/\n/g, ' ')}"`,
    task.dueDate,
    task.dueTime,
    task.recurring,
    task.createdAt,
    task.completedAt
  ].join(','));

  const csvContent = [headers.join(','), ...rows].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.href) {
    URL.revokeObjectURL(link.href);
  }
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.setAttribute('download', 'FocusFlow_Tasks_Export.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
