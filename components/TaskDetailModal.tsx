import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Task, Subtask, Project, User, Comment } from '../types';
import { CloseIcon, TrashIcon, PlusIcon, FlagIcon, CalendarIcon, NoteIcon, FileIcon, BoldIcon, ItalicIcon, UnderlineIcon, LinkIcon, RecurringIcon, SparkleIcon, ProjectIcon, UsersIcon, CommentIcon, SendIcon } from './icons';
import { PRIORITY_CONFIG } from '../lib/priority';

interface TaskDetailModalProps {
  task: Task;
  projects: Project[];
  currentUser: User | null;
  onClose: () => void;
  onUpdate: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

const MOCK_TEAM: User[] = [
    { uid: 'jane_smith_456', displayName: 'Jane Smith', photoURL: 'https://i.pravatar.cc/150?u=janesmith' },
    { uid: 'john_doe_789', displayName: 'John Doe', photoURL: 'https://i.pravatar.cc/150?u=johndoe' },
];

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ task, projects, currentUser, onClose, onUpdate, onDelete }) => {
  const [editedTask, setEditedTask] = useState<Task>(task);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newComment, setNewComment] = useState('');
  const notesEditorRef = useRef<HTMLDivElement>(null);
  const [isBreakingDown, setIsBreakingDown] = useState(false);

  useEffect(() => { setEditedTask(task); }, [task]);

  useEffect(() => {
    if (notesEditorRef.current) {
        notesEditorRef.current.innerHTML = task.notes;
    }
  }, [task.id, task.notes]);
  
  const handleUpdate = useCallback(() => { onUpdate(editedTask); }, [editedTask, onUpdate]);

  useEffect(() => {
    const handler = setTimeout(() => {
        if(JSON.stringify(task) !== JSON.stringify(editedTask)) { handleUpdate(); }
    }, 500);
    return () => clearTimeout(handler);
  }, [editedTask, task, handleUpdate]);

  const handleChange = (field: keyof Task, value: any) => {
    setEditedTask(prev => ({ ...prev, [field]: value }));
  };
  
  const handleDateTimeChange = (field: 'dueDate' | 'dueTime', value: string | null) => {
    setEditedTask(prev => {
        const newState = { ...prev, [field]: value };
        if (field === 'dueDate' && value === null) { newState.dueTime = null; }
        if (field === 'dueTime' && value !== null && !newState.dueDate) {
            newState.dueDate = new Date().toISOString().split('T')[0];
        }
        return newState;
    });
  }

  const handleNotesChange = (e: React.FormEvent<HTMLDivElement>) => { handleChange('notes', e.currentTarget.innerHTML); };
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => { if (e.target.files && e.target.files[0]) { handleChange('fileName', e.target.files[0].name); } };

  const addSubtask = () => {
    if (newSubtaskTitle.trim() === '') return;
    const newSubtask: Subtask = { id: Date.now().toString(), title: newSubtaskTitle, completed: false, };
    handleChange('subtasks', [...editedTask.subtasks, newSubtask]);
    setNewSubtaskTitle('');
  };

  const updateSubtask = (subtaskId: string, newTitle: string, completed: boolean) => {
    handleChange('subtasks', editedTask.subtasks.map(st => st.id === subtaskId ? { ...st, title: newTitle, completed } : st));
  };
  
  const deleteSubtask = (subtaskId: string) => { handleChange('subtasks', editedTask.subtasks.filter(st => st.id !== subtaskId)); };

  const addComment = () => {
    if (newComment.trim() === '' || !currentUser) return;
    const comment: Comment = {
        id: Date.now().toString(),
        author: currentUser,
        text: newComment.trim(),
        createdAt: new Date().toISOString()
    };
    handleChange('comments', [...(editedTask.comments || []), comment]);
    setNewComment('');
  };

  const setDueDate = (option: 'today' | 'tomorrow' | 'nextWeek' | null) => {
      if (option === null) { handleDateTimeChange('dueDate', null); return; }
      const date = new Date();
      if (option === 'tomorrow') { date.setDate(date.getDate() + 1); } 
      else if (option === 'nextWeek') { date.setDate(date.getDate() + 7); }
      handleDateTimeChange('dueDate', date.toISOString().split('T')[0]);
  }

  const handleFormat = (command: string, value: string | null = null) => {
      document.execCommand(command, false, value);
      notesEditorRef.current?.focus();
      if (notesEditorRef.current) { handleChange('notes', notesEditorRef.current.innerHTML); }
  };

  const handleLink = () => {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0 || selection.toString().trim() === '') { alert("Please select text to link."); return; }
      const url = prompt("Enter URL:");
      if (url) { handleFormat('createLink', url); }
  };

  const handleAiBreakdown = () => {
      setIsBreakingDown(true);
      // Simulate API call to Gemini
      setTimeout(() => {
          const mockSubtasks: Subtask[] = [
              { id: Date.now().toString() + '1', title: 'Research venues and catering', completed: false },
              { id: Date.now().toString() + '2', title: 'Finalize budget and get approval', completed: false },
              { id: Date.now().toString() + '3', title: 'Create and send out invitations', completed: false },
              { id: Date.now().toString() + '4', title: 'Plan agenda and activities', completed: false },
          ];
          handleChange('subtasks', [...editedTask.subtasks, ...mockSubtasks]);
          setIsBreakingDown(false);
      }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4 transition-opacity duration-300 animate-fade-in" onClick={onClose}>
      <div className="bg-light-bg-secondary dark:bg-dark-700 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col transition-transform duration-300 scale-95 animate-scale-in" onClick={e => e.stopPropagation()}>
        <header className="p-4 border-b border-light-border dark:border-dark-600 flex items-center justify-between">
            <div className="flex items-center gap-3">
                 <div onClick={() => handleChange('completed', !editedTask.completed)} className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center cursor-pointer transition-colors ${editedTask.completed ? 'bg-primary border-primary' : 'border-dark-500'}`}>
                    {editedTask.completed && <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                  </div>
                <input type="text" value={editedTask.title} onChange={(e) => handleChange('title', e.target.value)} className={`w-full bg-transparent text-lg font-semibold text-light-text dark:text-white focus:outline-none ${editedTask.completed ? 'line-through text-dark-400' : ''}`}/>
            </div>
          <button onClick={onClose} className="text-light-text-secondary dark:text-dark-400 hover:text-light-text dark:hover:text-white transition-colors"><CloseIcon className="w-6 h-6"/></button>
        </header>
        
        <div className="p-6 overflow-y-auto flex-grow">
          <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                      <h3 className="text-sm font-semibold text-light-text-secondary dark:text-dark-300 mb-2 flex items-center gap-2"><FlagIcon className="w-4 h-4"/> Priority</h3>
                      <div className="flex flex-wrap gap-2">
                          {Object.entries(PRIORITY_CONFIG).map(([level, config]) => (
                               <button key={level} onClick={() => handleChange('priority', parseInt(level))} className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-md transition-colors ${editedTask.priority === parseInt(level) ? `${config.bgColor} ${config.textColor}` : 'bg-light-bg dark:bg-dark-800 hover:bg-light-border dark:hover:bg-dark-600'}`}>
                                   <FlagIcon className={`w-4 h-4 ${config.textColor}`} /> {config.label}
                               </button>
                          ))}
                           <button onClick={() => handleChange('priority', 0)} className={`px-3 py-1.5 text-sm rounded-md transition-colors ${editedTask.priority === 0 ? 'bg-dark-600 text-white' : 'bg-light-bg dark:bg-dark-800 hover:bg-light-border dark:hover:bg-dark-600 text-light-text-secondary dark:text-dark-300'}`}> Clear </button>
                      </div>
                  </div>
                  <div>
                      <h3 className="text-sm font-semibold text-light-text-secondary dark:text-dark-300 mb-2 flex items-center gap-2"><CalendarIcon className="w-4 h-4"/> Due Date</h3>
                      <div className="flex flex-wrap gap-2 mb-2">
                          <button onClick={() => setDueDate('today')} className="px-3 py-1.5 text-sm bg-light-bg dark:bg-dark-800 rounded-md hover:bg-primary transition-colors">Today</button>
                          <button onClick={() => setDueDate('tomorrow')} className="px-3 py-1.5 text-sm bg-light-bg dark:bg-dark-800 rounded-md hover:bg-primary transition-colors">Tomorrow</button>
                          <button onClick={() => setDueDate('nextWeek')} className="px-3 py-1.5 text-sm bg-light-bg dark:bg-dark-800 rounded-md hover:bg-primary transition-colors">Next Week</button>
                      </div>
                      <div className="flex items-center gap-2 p-1 rounded-lg bg-light-bg dark:bg-dark-800 text-light-text-secondary dark:text-dark-300">
                          <input type="date" value={editedTask.dueDate || ''} onChange={(e) => handleDateTimeChange('dueDate', e.target.value)} className="bg-transparent w-full focus:outline-none p-1" style={{colorScheme: 'dark'}}/>
                          <input type="time" value={editedTask.dueTime || ''} onChange={(e) => handleDateTimeChange('dueTime', e.target.value)} className="bg-transparent w-full focus:outline-none p-1" style={{colorScheme: 'dark'}}/>
                          <button onClick={() => setDueDate(null)} className="text-light-text-secondary dark:text-dark-400 hover:text-white p-1 transition-colors"><CloseIcon className="w-4 h-4"/></button>
                      </div>
                  </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-light-text-secondary dark:text-dark-300 mb-2 flex items-center gap-2"><ProjectIcon className="w-4 h-4"/> Project</h3>
                <select value={editedTask.projectId || ''} onChange={e => handleChange('projectId', e.target.value || null)} className="w-full bg-light-bg dark:bg-dark-800 border border-light-border dark:border-dark-600 rounded-lg px-3 py-2 text-light-text dark:text-white focus:outline-none focus:border-primary transition-colors">
                    <option value="">No Project</option>
                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                  <h3 className="text-sm font-semibold text-light-text-secondary dark:text-dark-300 mb-2 flex items-center gap-2"><RecurringIcon className="w-4 h-4"/> Repeats</h3>
                  <div className="flex flex-wrap gap-2">
                      <button onClick={() => handleChange('recurring', null)} className={`px-3 py-1.5 text-sm rounded-md transition-colors ${!editedTask.recurring ? 'bg-primary text-white' : 'bg-light-bg dark:bg-dark-800 hover:bg-light-border dark:hover:bg-dark-600'}`}>Never</button>
                      <button onClick={() => handleChange('recurring', 'daily')} className={`px-3 py-1.5 text-sm rounded-md transition-colors ${editedTask.recurring === 'daily' ? 'bg-primary text-white' : 'bg-light-bg dark:bg-dark-800 hover:bg-light-border dark:hover:bg-dark-600'}`}>Daily</button>
                      <button onClick={() => handleChange('recurring', 'weekly')} className={`px-3 py-1.5 text-sm rounded-md transition-colors ${editedTask.recurring === 'weekly' ? 'bg-primary text-white' : 'bg-light-bg dark:bg-dark-800 hover:bg-light-border dark:hover:bg-dark-600'}`}>Weekly</button>
                      <button onClick={() => handleChange('recurring', 'monthly')} className={`px-3 py-1.5 text-sm rounded-md transition-colors ${editedTask.recurring === 'monthly' ? 'bg-primary text-white' : 'bg-light-bg dark:bg-dark-800 hover:bg-light-border dark:hover:bg-dark-600'}`}>Monthly</button>
                  </div>
              </div>
               <div>
                <h3 className="text-sm font-semibold text-light-text-secondary dark:text-dark-300 mb-2 flex items-center gap-2"><UsersIcon className="w-4 h-4"/> Assignees (Simulated)</h3>
                <div className="flex items-center gap-2">
                    {currentUser && <img src={currentUser.photoURL} title={`Assigned to ${currentUser.displayName}`} className="w-8 h-8 rounded-full border-2 border-primary" />}
                    {MOCK_TEAM.slice(0,1).map(user => ( <img key={user.uid} src={user.photoURL} title={`Assigned to ${user.displayName}`} className="w-8 h-8 rounded-full" /> ))}
                    <button className="w-8 h-8 rounded-full bg-light-bg dark:bg-dark-800 border-2 border-dashed border-light-border dark:border-dark-500 text-light-text-secondary dark:text-dark-400 flex items-center justify-center hover:border-primary hover:text-primary transition-colors"> <PlusIcon className="w-5 h-5"/> </button>
                </div>
              </div>
              <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-light-text-secondary dark:text-dark-300">Subtasks</h3>
                    <button onClick={handleAiBreakdown} disabled={isBreakingDown} className="flex items-center gap-2 text-sm text-purple-400 font-semibold hover:text-purple-300 disabled:opacity-50 transition-colors">
                        <SparkleIcon className={`w-4 h-4 ${isBreakingDown ? 'animate-spin' : ''}`} /> {isBreakingDown ? 'Working...' : 'Breakdown with AI'}
                    </button>
                  </div>
                  <div className="space-y-2">
                      {editedTask.subtasks.map(st => (
                          <div key={st.id} className="flex items-center gap-3 bg-light-bg dark:bg-dark-800 p-2 rounded-md group">
                              <input type="checkbox" checked={st.completed} onChange={(e) => updateSubtask(st.id, st.title, e.target.checked)} className="form-checkbox h-4 w-4 bg-dark-600 border-dark-500 text-primary rounded focus:ring-primary"/>
                              <input type="text" value={st.title} onChange={(e) => updateSubtask(st.id, e.target.value, st.completed)} className={`flex-grow bg-transparent focus:outline-none ${st.completed ? 'line-through text-dark-400' : ''}`} />
                              <button onClick={() => deleteSubtask(st.id)} className="text-dark-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><TrashIcon className="w-4 h-4"/></button>
                          </div>
                      ))}
                  </div>
                   <div className="flex gap-2 mt-2">
                      <input type="text" value={newSubtaskTitle} onChange={e => setNewSubtaskTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && addSubtask()} placeholder="Add subtask..." className="flex-grow bg-light-bg dark:bg-dark-800 border border-light-border dark:border-dark-600 rounded-md px-2 py-1 text-sm focus:outline-none focus:border-primary"/>
                      <button onClick={addSubtask} className="bg-dark-600 p-2 rounded-md hover:bg-primary"><PlusIcon className="w-4 h-4"/></button>
                   </div>
              </div>
            <div>
              <h3 className="text-sm font-semibold text-light-text-secondary dark:text-dark-300 mb-2 flex items-center gap-2"><NoteIcon className="w-4 h-4"/> Notes</h3>
              <div className="bg-light-bg dark:bg-dark-800 rounded-lg border border-light-border dark:border-dark-600 focus-within:border-primary">
                <div className="flex items-center gap-1 p-2 border-b border-light-border dark:border-dark-600">
                    <button onClick={() => handleFormat('bold')} className="p-2 text-light-text-secondary dark:text-dark-300 hover:bg-light-border dark:hover:bg-dark-900 rounded-md"><BoldIcon className="w-4 h-4"/></button>
                    <button onClick={() => handleFormat('italic')} className="p-2 text-light-text-secondary dark:text-dark-300 hover:bg-light-border dark:hover:bg-dark-900 rounded-md"><ItalicIcon className="w-4 h-4"/></button>
                    <button onClick={() => handleFormat('underline')} className="p-2 text-light-text-secondary dark:text-dark-300 hover:bg-light-border dark:hover:bg-dark-900 rounded-md"><UnderlineIcon className="w-4 h-4"/></button>
                    <button onClick={handleLink} className="p-2 text-light-text-secondary dark:text-dark-300 hover:bg-light-border dark:hover:bg-dark-900 rounded-md"><LinkIcon className="w-4 h-4"/></button>
                </div>
                <div ref={notesEditorRef} contentEditable onInput={handleNotesChange} className="w-full p-3 text-light-text dark:text-dark-200 min-h-[120px] focus:outline-none prose prose-sm max-w-none dark:prose-invert prose-a:text-primary"></div>
              </div>
            </div>
            <div>
                <h3 className="text-sm font-semibold text-light-text-secondary dark:text-dark-300 mb-2 flex items-center gap-2"><CommentIcon className="w-4 h-4"/> Comments (Simulated)</h3>
                <div className="space-y-3">
                    {editedTask.comments?.map(comment => (
                        <div key={comment.id} className="flex items-start gap-3">
                            <img src={comment.author.photoURL} alt={comment.author.displayName} className="w-8 h-8 rounded-full mt-1" />
                            <div className="flex-grow bg-light-bg dark:bg-dark-800 p-3 rounded-lg">
                                <p className="font-semibold text-sm text-light-text dark:text-white">{comment.author.displayName}</p>
                                <p className="text-light-text dark:text-dark-200">{comment.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
                {currentUser && (
                <div className="flex items-start gap-3 mt-4">
                    <img src={currentUser.photoURL} alt={currentUser.displayName} className="w-8 h-8 rounded-full mt-1" />
                    <div className="flex-grow flex items-center gap-2 bg-light-bg dark:bg-dark-800 p-2 rounded-lg border border-light-border dark:border-dark-600 focus-within:border-primary">
                        <input type="text" value={newComment} onChange={e => setNewComment(e.target.value)} onKeyDown={e => e.key === 'Enter' && addComment()} placeholder="Add a comment..." className="bg-transparent w-full focus:outline-none text-light-text dark:text-white"/>
                        <button onClick={addComment} className="text-primary hover:text-orange-400 p-1" disabled={!newComment.trim()}><SendIcon className="w-5 h-5"/></button>
                    </div>
                </div>
                )}
            </div>
          </div>
        </div>
        
        <footer className="p-4 border-t border-light-border dark:border-dark-600 flex justify-between items-center text-xs text-light-text-secondary dark:text-dark-400">
          <p>Created: {new Date(editedTask.createdAt).toLocaleString()}</p>
          <button onClick={() => onDelete(task.id)} className="text-red-500 hover:text-red-400 flex items-center gap-1 font-semibold">
              <TrashIcon className="w-4 h-4"/> Delete Task
          </button>
        </footer>
      </div>
    </div>
  );
};

export default TaskDetailModal;