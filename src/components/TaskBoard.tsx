import { useState, useEffect } from 'react';
import type { Task, TaskStatus } from '../types';
import TaskCard from './TaskCard';

const COLUMNS: { key: TaskStatus; label: string }[] = [
  { key: 'backlog', label: 'Backlog' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'blocked', label: 'Blocked' },
  { key: 'done', label: 'Done' },
];

const COLUMN_BORDERS: Record<TaskStatus, string> = {
  backlog: 'border-gray-700',
  in_progress: 'border-blue-800',
  blocked: 'border-red-800',
  in_review: 'border-yellow-800',
  done: 'border-green-800',
};

const API = 'http://localhost:3001/api/tasks';

export default function TaskBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(API)
      .then((res) => res.json())
      .then((data: Task[]) => {
        setTasks(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch tasks', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#818cf8] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-[#9ca3af]">Loading tasks...</span>
        </div>
      </div>
    );
  }

  const grouped = tasks.reduce<Record<TaskStatus, Task[]>>(
    (acc, t) => {
      const key = t.status as TaskStatus;
      if (acc[key]) {
        acc[key].push(t);
      }
      return acc;
    },
    { backlog: [], in_progress: [], blocked: [], in_review: [], done: [] },
  );

  return (
    <div className="grid grid-cols-4 gap-4">
      {COLUMNS.map((col) => {
        const items = grouped[col.key] || [];
        return (
          <div
            key={col.key}
            className={`bg-[#16181d] border rounded-lg p-3 ${COLUMN_BORDERS[col.key]} border-opacity-40`}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-semibold text-[#9ca3af] uppercase tracking-wider">
                {col.label}
              </h2>
              <span className="text-[11px] text-[#6b7280] bg-[#1a1d24] px-2 py-0.5 rounded-full">
                {items.length}
              </span>
            </div>
            {items.length === 0 ? (
              <div className="text-center py-8 text-[11px] text-[#4b5563]">
                No tasks
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {items.map((task) => (
                  <TaskCard key={task.id} task={task} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
