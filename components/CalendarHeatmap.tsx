
import React, { useMemo } from 'react';
import { Task } from '../types';

interface CalendarHeatmapProps {
  tasks: Task[];
}

const CalendarHeatmap: React.FC<CalendarHeatmapProps> = ({ tasks }) => {
  const data = useMemo(() => {
    const counts: { [key: string]: number } = {};
    tasks.forEach(task => {
      if (task.completedAt) {
        const date = new Date(task.completedAt).toISOString().split('T')[0];
        counts[date] = (counts[date] || 0) + 1;
      }
    });
    return counts;
  }, [tasks]);

  const today = new Date();
  const yearAgo = new Date();
  yearAgo.setFullYear(today.getFullYear() - 1);

  const days = [];
  let currentDate = new Date(yearAgo);
  // Pad the beginning to align the first day with the correct day of the week
  const firstDay = currentDate.getDay();
  for (let i = 0; i < firstDay; i++) {
      days.push({ date: null, count: 0 });
  }

  while (currentDate <= today) {
    const dateString = currentDate.toISOString().split('T')[0];
    days.push({
      date: dateString,
      count: data[dateString] || 0,
    });
    currentDate.setDate(currentDate.getDate() + 1);
  }

  const getColor = (count: number) => {
    if (count === 0) return 'bg-light-bg dark:bg-dark-900';
    if (count <= 2) return 'bg-primary/20';
    if (count <= 5) return 'bg-primary/50';
    if (count <= 10) return 'bg-primary/80';
    return 'bg-primary';
  };
  
  const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="flex gap-3">
        <div className="grid grid-rows-7 grid-flow-col gap-1.5">
          {days.map((day, index) => (
            <div
              key={index}
              className={`w-4 h-4 rounded-sm ${day.date ? getColor(day.count) : 'bg-transparent'}`}
              title={day.date ? `${day.count} tasks on ${day.date}` : ''}
            />
          ))}
        </div>
    </div>
  );
};

export default CalendarHeatmap;
