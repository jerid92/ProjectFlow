'use client';

import { Task, TaskStatus } from '@/types/database';
import { useState } from 'react';
import { updateTaskStatus, deleteTask } from '@/app/actions/tasks';

interface KanbanBoardProps {
  tasks: Task[];
  projectId: string;
}

const statusConfig = {
  todo: {
    title: 'To Do',
    color: 'bg-gray-50 border-gray-200',
    headerColor: 'bg-gray-100',
    textColor: 'text-gray-800',
    countColor: 'bg-gray-200 text-gray-700'
  },
  in_progress: {
    title: 'In Progress',
    color: 'bg-yellow-50 border-yellow-200',
    headerColor: 'bg-yellow-100',
    textColor: 'text-yellow-800',
    countColor: 'bg-yellow-200 text-yellow-700'
  },
  done: {
    title: 'Done',
    color: 'bg-green-50 border-green-200',
    headerColor: 'bg-green-100',
    textColor: 'text-green-800',
    countColor: 'bg-green-200 text-green-700'
  }
};

export default function KanbanBoard({ tasks, projectId }: KanbanBoardProps) {
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const tasksByStatus = {
    todo: tasks.filter(task => task.status === 'todo'),
    in_progress: tasks.filter(task => task.status === 'in_progress'),
    done: tasks.filter(task => task.status === 'done'),
  };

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

  const TaskCard = ({ task }: { task: Task }) => (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow ${
      isUpdating === task.id ? 'opacity-50' : ''
    }`}>
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-gray-900 text-sm line-clamp-2">
          {task.title}
        </h4>
        <button
          onClick={() => handleDeleteTask(task.id)}
          disabled={isUpdating === task.id}
          className="text-red-400 hover:text-red-600 disabled:opacity-50 disabled:cursor-not-allowed ml-2 flex-shrink-0"
          title="Delete task"
        >
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      {task.description && (
        <p className="text-xs text-gray-600 mb-3 line-clamp-2">
          {task.description}
        </p>
      )}
      
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{new Date(task.created_at).toLocaleDateString()}</span>
        {task.due_date && (
          <span className={`px-2 py-1 rounded ${
            new Date(task.due_date) < new Date() ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
          }`}>
            {new Date(task.due_date).toLocaleDateString()}
          </span>
        )}
      </div>
      
      <div className="mt-3 flex items-center justify-between">
        <select
          value={task.status}
          onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
          disabled={isUpdating === task.id}
          className={`text-xs border-0 rounded px-2 py-1 ${
            statusConfig[task.status].countColor
          } disabled:opacity-50 disabled:cursor-not-allowed`}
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
  );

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

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Object.entries(statusConfig).map(([status, config]) => (
          <div key={status} className={`rounded-lg border-2 border-dashed ${config.color}`}>
            {/* Column Header */}
            <div className={`${config.headerColor} rounded-t-lg px-4 py-3 border-b border-gray-200`}>
              <div className="flex items-center justify-between">
                <h3 className={`font-semibold text-sm ${config.textColor}`}>
                  {config.title}
                </h3>
                <span className={`${config.countColor} px-2 py-1 rounded-full text-xs font-medium`}>
                  {tasksByStatus[status as TaskStatus].length}
                </span>
              </div>
            </div>
            
            {/* Column Content */}
            <div className="p-4 space-y-3 min-h-[200px]">
              {tasksByStatus[status as TaskStatus].length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  <svg className="mx-auto h-8 w-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <p className="text-xs">No tasks</p>
                </div>
              ) : (
                tasksByStatus[status as TaskStatus].map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
