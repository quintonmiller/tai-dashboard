import { useState, useEffect } from 'react';
import type { Task, TaskStatus } from '../types';
import TaskCard from './TaskCard';
import ErrorBanner from './ErrorBanner';
import { TaskBoardSkeleton } from './LoadingSkeleton';
import EmptyState from './EmptyState';

const COLUMNS: { key: TaskStatus; label: string }[] = [
  { key: 'backlog', label: 'Backlog' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'blocked', label: 'Blocked' },
  { key: 'in_review', label: 'In Review' },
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
  const [error, setError] = useState<string | null>(null);

  function fetchTasks() {
    setLoading(true);
    setError(null);
    fetch(API)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: Task[]) => {
        setTasks(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch tasks', err);
        setError(err.message);
        setLoading(false);
      });
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  if (loading) {
    return <TaskBoardSkeleton />;
  }

  if (error) {
    return (
      <ErrorBanner
        message={`Cannot connect to API: ${error}`}
        hint="Run: npm run api"
        onRetry={fetchTasks}
      />
    );
  }

  const hasAny = tasks.length > 0;

  if (!hasAny) {
    return (
      <EmptyState
        icon="📋"
        title="No tasks yet"
        description="Tasks from the TAI agent will appear here."
      />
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
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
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
