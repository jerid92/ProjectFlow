'use client';

import { Task, TaskStatus } from '@/types/database';
import { useState } from 'react';
import { updateTaskStatus, deleteTask } from '@/app/actions/tasks';

interface TaskListProps {
  tasks: Task[];
  projectId: string;
}

const statusColors = {
  todo: 'bg-gray-100 text-gray-800',
  in_progress: 'bg-yellow-100 text-yellow-800',
  done: 'bg-green-100 text-green-800',
};

const statusLabels = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

export default function TaskList({ tasks, projectId }: TaskListProps) {
  const [filter, setFilter] = useState<TaskStatus | 'all'>('all');
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const filteredTasks = filter === 'all' 
    ? tasks 
    : tasks.filter(task => task.status === filter);

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    setIsUpdating(taskId);
    setMessage(null);

    try {
      const result = await updateTaskStatus(taskId, newStatus);
      
      if (result?.error) {
        setMessage({ type: 'error', text: result.error });
      } else {
        setMessage({ type: 'success', text: 'Task status updated successfully!' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update task status' });
    } finally {
      setIsUpdating(null);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    setIsUpdating(taskId);
    setMessage(null);

    try {
      const result = await deleteTask(taskId);
      
      if (result?.error) {
        setMessage({ type: 'error', text: result.error });
      } else {
        setMessage({ type: 'success', text: 'Task deleted successfully!' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to delete task' });
    } finally {
      setIsUpdating(null);
    }
  };

  if (tasks.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-400 mb-4">
          <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks yet</h3>
        <p className="text-gray-500">Get started by creating your first task.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Message display */}
      {message && (
        <div className={`mb-4 p-3 rounded-md text-sm ${
          message.type === 'success' 
            ? 'bg-green-100 text-green-700 border border-green-200' 
            : 'bg-red-100 text-red-700 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      {/* Filter buttons */}
      <div className="mb-6 flex space-x-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1 rounded-full text-sm font-medium ${
            filter === 'all'
              ? 'bg-blue-100 text-blue-800'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All ({tasks.length})
        </button>
        <button
          onClick={() => setFilter('todo')}
          className={`px-3 py-1 rounded-full text-sm font-medium ${
            filter === 'todo'
              ? 'bg-gray-100 text-gray-800'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          To Do ({tasks.filter(t => t.status === 'todo').length})
        </button>
        <button
          onClick={() => setFilter('in_progress')}
          className={`px-3 py-1 rounded-full text-sm font-medium ${
            filter === 'in_progress'
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          In Progress ({tasks.filter(t => t.status === 'in_progress').length})
        </button>
        <button
          onClick={() => setFilter('done')}
          className={`px-3 py-1 rounded-full text-sm font-medium ${
            filter === 'done'
              ? 'bg-green-100 text-green-800'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Done ({tasks.filter(t => t.status === 'done').length})
        </button>
      </div>

      {/* Task list */}
      <div className="space-y-3">
        {filteredTasks.map((task) => (
          <div
            key={task.id}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h4 className="text-lg font-medium text-gray-900 mb-2">
                  {task.title}
                </h4>
                {task.description && (
                  <p className="text-gray-600 mb-3 whitespace-pre-wrap">
                    {task.description}
                  </p>
                )}
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span>Created: {new Date(task.created_at).toLocaleDateString()}</span>
                  {task.due_date && (
                    <span>Due: {new Date(task.due_date).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
              <div className="ml-4 flex flex-col items-end space-y-2">
                <div className="flex items-center space-x-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[task.status]}`}
                  >
                    {statusLabels[task.status]}
                  </span>
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    disabled={isUpdating === task.id}
                    className="text-red-600 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Delete task"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                <select
                  value={task.status}
                  onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                  disabled={isUpdating === task.id}
                  className="text-xs border border-gray-300 rounded px-2 py-1 bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </select>
                {isUpdating === task.id && (
                  <div className="text-xs text-gray-500">Updating...</div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
