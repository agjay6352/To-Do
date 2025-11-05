
import React, { useState, useMemo } from 'react';
import { Task, Project } from '../types';
import TaskItem from './TaskItem';
import { PlusIcon, ProjectIcon } from './icons';
import { AddTaskDetails } from '../App';

interface TodoListProps {
  tasks: Task[];
  projects: Project[];
  onAddTask: (details: AddTaskDetails) => void;
  onAddProject: (name: string) => void;
  onUpdateTask: (task: Task) => void;
  onSelectTask: (task: Task) => void;
}

const TodoList: React.FC<TodoListProps> = ({ tasks, projects, onAddTask, onAddProject, onUpdateTask, onSelectTask }) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newProjectName, setNewProjectName] = useState('');
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddTask({ title: newTaskTitle, projectId: activeProjectId });
    setNewTaskTitle('');
  };
  
  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    onAddProject(newProjectName);
    setNewProjectName('');
    setShowProjectForm(false);
  }

  const filteredTasks = useMemo(() => {
      if (activeProjectId === null) {
          return tasks; // "All Tasks"
      }
      return tasks.filter(task => task.projectId === activeProjectId);
  }, [tasks, activeProjectId]);
  
  const activeProjectName = useMemo(() => {
      if (activeProjectId === null) return "All Tasks";
      return projects.find(p => p.id === activeProjectId)?.name || "Project";
  }, [activeProjectId, projects]);

  return (
    <div className="flex flex-col h-full mt-4">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-light-text dark:text-white mb-4">{activeProjectName}</h2>
        <div className="flex items-center gap-2 flex-wrap border-b border-light-border dark:border-dark-600 pb-4">
            <button onClick={() => setActiveProjectId(null)} className={`px-3 py-1.5 text-sm font-semibold rounded-full transition-colors ${activeProjectId === null ? 'bg-primary text-white' : 'bg-light-bg-secondary dark:bg-dark-800 text-light-text-secondary dark:text-dark-300 hover:bg-light-border dark:hover:bg-dark-600'}`}>All Tasks</button>
            {projects.map(project => (
                <button key={project.id} onClick={() => setActiveProjectId(project.id)} className={`px-3 py-1.5 text-sm font-semibold rounded-full transition-colors ${activeProjectId === project.id ? 'bg-primary text-white' : 'bg-light-bg-secondary dark:bg-dark-800 text-light-text-secondary dark:text-dark-300 hover:bg-light-border dark:hover:bg-dark-600'}`}>{project.name}</button>
            ))}
            <button onClick={() => setShowProjectForm(!showProjectForm)} className="px-3 py-1.5 text-sm font-semibold rounded-full bg-light-bg-secondary dark:bg-dark-800 text-primary hover:bg-light-border dark:hover:bg-dark-600"><PlusIcon className="w-4 h-4 inline-block mr-1"/>New Project</button>
        </div>
        {showProjectForm && (
            <form onSubmit={handleAddProject} className="flex gap-2 mt-4 p-3 bg-light-bg-secondary dark:bg-dark-800 rounded-lg">
                <input type="text" value={newProjectName} onChange={e => setNewProjectName(e.target.value)} placeholder="New project name..." className="flex-grow bg-light-bg dark:bg-dark-900 border-2 border-light-border dark:border-dark-600 rounded-lg px-4 py-2 text-light-text dark:text-white placeholder-light-text-secondary dark:placeholder-dark-400 focus:outline-none focus:border-primary transition-colors"/>
                <button type="submit" className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors" disabled={!newProjectName.trim()}>Add</button>
            </form>
        )}
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="Add a new task..."
          className="flex-grow bg-light-bg dark:bg-dark-800 border-2 border-light-border dark:border-dark-600 rounded-lg px-4 py-2 text-light-text dark:text-white placeholder-light-text-secondary dark:placeholder-dark-400 focus:outline-none focus:border-primary transition-colors"
          aria-label="New task title"
        />
        <button
          type="submit"
          className="bg-primary text-white p-3 rounded-lg hover:bg-orange-600 transition-colors disabled:bg-gray-400 dark:disabled:bg-dark-600 disabled:cursor-not-allowed"
          disabled={!newTaskTitle.trim()}
          aria-label="Add new task"
        >
          <PlusIcon className="w-5 h-5" />
        </button>
      </form>
      <div className="flex-grow overflow-y-auto pr-2 -mr-2">
         {filteredTasks.length > 0 ? (
            <ul className="space-y-3">
              {filteredTasks.map(task => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onUpdate={onUpdateTask}
                  onSelect={onSelectTask}
                />
              ))}
            </ul>
         ) : (
            <div className="text-center py-10">
                <p className="text-light-text-secondary dark:text-dark-400">No tasks in this view. Add one to get started!</p>
            </div>
         )}
      </div>
    </div>
  );
};

export default TodoList;
