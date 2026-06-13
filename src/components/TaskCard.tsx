import type { Task, TaskStatus } from '../types';

const STATUS_COLORS: Record<TaskStatus, string> = {
  backlog: 'bg-gray-800 text-gray-400 border-gray-700',
  in_progress: 'bg-blue-900/40 text-blue-400 border-blue-800',
  blocked: 'bg-red-900/40 text-red-400 border-red-800',
  in_review: 'bg-yellow-900/40 text-yellow-400 border-yellow-800',
  done: 'bg-green-900/40 text-green-400 border-green-800',
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  backlog: 'Backlog',
  in_progress: 'In Progress',
  blocked: 'Blocked',
  in_review: 'In Review',
  done: 'Done',
};

const STATUS_DOT: Record<TaskStatus, string> = {
  backlog: 'bg-gray-500',
  in_progress: 'bg-blue-400',
  blocked: 'bg-red-400',
  in_review: 'bg-yellow-400',
  done: 'bg-green-400',
};

const TAG_COLORS: Record<string, string> = {
  'job-search': 'bg-purple-900/40 text-purple-300',
  applications: 'bg-purple-900/40 text-purple-300',
  urgent: 'bg-red-900/40 text-red-300',
  networking: 'bg-cyan-900/40 text-cyan-300',
  packing: 'bg-orange-900/40 text-orange-300',
  trip: 'bg-orange-900/40 text-orange-300',
  'interview-prep': 'bg-yellow-900/40 text-yellow-300',
  reading: 'bg-emerald-900/40 text-emerald-300',
  audiobook: 'bg-emerald-900/40 text-emerald-300',
  book: 'bg-emerald-900/40 text-emerald-300',
  dashboard: 'bg-indigo-900/40 text-indigo-300',
  jobs: 'bg-indigo-900/40 text-indigo-300',
  ui: 'bg-indigo-900/40 text-indigo-300',
  tasks: 'bg-indigo-900/40 text-indigo-300',
  channels: 'bg-pink-900/40 text-pink-300',
  automation: 'bg-amber-900/40 text-amber-300',
  bills: 'bg-amber-900/40 text-amber-300',
  calendar: 'bg-sky-900/40 text-sky-300',
  caldav: 'bg-sky-900/40 text-sky-300',
  icloud: 'bg-sky-900/40 text-sky-300',
  security: 'bg-red-900/40 text-red-300',
  'action-tiers': 'bg-red-900/40 text-red-300',
  'self-modification': 'bg-red-900/40 text-red-300',
  gpu: 'bg-lime-900/40 text-lime-300',
  'power-management': 'bg-lime-900/40 text-lime-300',
  vllm: 'bg-lime-900/40 text-lime-300',
  mcp: 'bg-fuchsia-900/40 text-fuchsia-300',
  protocols: 'bg-fuchsia-900/40 text-fuchsia-300',
  'task-management': 'bg-slate-700/40 text-slate-300',
  reminders: 'bg-rose-900/40 text-rose-300',
  'agent-tooling': 'bg-rose-900/40 text-rose-300',
  email: 'bg-teal-900/40 text-teal-300',
  'html-parsing': 'bg-teal-900/40 text-teal-300',
  architecture: 'bg-violet-900/40 text-violet-300',
  modularity: 'bg-violet-900/40 text-violet-300',
  pwa: 'bg-orange-900/40 text-orange-300',
  mobile: 'bg-orange-900/40 text-orange-300',
  'browser-mediator': 'bg-cyan-900/40 text-cyan-300',
  hitl: 'bg-cyan-900/40 text-cyan-300',
};

function tagStyle(tag: string): string {
  return TAG_COLORS[tag] ?? 'bg-gray-800 text-gray-400';
}

interface TaskCardProps {
  task: Task;
}

export default function TaskCard({ task }: TaskCardProps) {
  return (
    <div className="bg-[#1a1d24] border border-[#2a2d38] rounded-lg p-3 hover:bg-[#1e2130] transition-colors">
      {/* Title */}
      <h3 className="text-[13px] font-semibold text-[#e4e6ed] truncate mb-2">
        {task.title}
      </h3>

      {/* Status badge + tags */}
      <div className="flex items-center gap-1.5 flex-wrap mb-2">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide border ${STATUS_COLORS[task.status]}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[task.status]}`} />
          {STATUS_LABELS[task.status]}
        </span>
        {task.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${tagStyle(tag)}`}
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Assignee + days stale */}
      <div className="flex items-center gap-1 text-[11px] text-[#6b7280]">
        {task.assignee && (
          <>
            <span>👤 {task.assignee}</span>
            <span>·</span>
          </>
        )}
        <span>{task.days_stale}d</span>
      </div>

      {/* Blocked reason */}
      {task.blocked_reason && task.status === 'blocked' && (
        <div className="mt-2 text-[11px] text-[#f87171] leading-snug">
          {task.blocked_reason}
        </div>
      )}
    </div>
  );
}
