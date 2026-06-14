import { useState } from 'react';
import type { Role, RoleStatus, Metric } from '../types';

const STATUS_STYLES: Record<RoleStatus, string> = {
  live: 'bg-green-900/40 text-green-400 border-green-800',
  applied: 'bg-blue-900/40 text-blue-400 border-blue-800',
  interviewing: 'bg-yellow-900/40 text-yellow-400 border-yellow-800',
  researching: 'bg-gray-800 text-gray-400 border-gray-700',
  closed: 'bg-red-900/40 text-red-400 border-red-800',
};

const STATUS_LABELS: Record<RoleStatus, string> = {
  live: 'Live',
  applied: 'Applied',
  interviewing: 'Interviewing',
  researching: 'Researching',
  closed: 'Closed',
};

const WORKFLOW_STEPS: RoleStatus[] = ['live', 'applied', 'interviewing', 'closed'];

function daysSince(dateStr: string): number {
  const diff = Date.now() - new Date(dateStr).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function StatusBadge({ status }: { status: RoleStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide border ${STATUS_STYLES[status]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${status === 'live' ? 'bg-green-400' : status === 'applied' ? 'bg-blue-400' : status === 'interviewing' ? 'bg-yellow-400' : status === 'closed' ? 'bg-red-400' : 'bg-gray-500'}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}

interface JobCardProps {
  role: Role;
  onUpdate: (patch: Partial<Role>) => void;
  onMetricUpdate: (key: string, value: string) => void;
  onPersist: (role: Role) => void;
  onDelete?: () => void;
}

export default function JobCard({ role, onUpdate, onMetricUpdate, onPersist, onDelete }: JobCardProps) {
  const [expanded, setExpanded] = useState(false);
  const days = daysSince(role.dateAdded);

  function handleStatusStep(step: RoleStatus) {
    onUpdate({ status: step });
    onPersist({ ...role, status: step });
  }

  function handleStatusChange(status: RoleStatus) {
    onUpdate({ status });
    onPersist({ ...role, status });
  }

  function handleNotesChange(notes: string) {
    onUpdate({ notes });
    onPersist({ ...role, notes });
  }

  function handleMetricChange(key: string, value: string) {
    onMetricUpdate(key, value);
    const updatedMetrics = role.metrics.map((m) =>
      m.key === key ? { ...m, value, filled: value.length > 0 } : m,
    );
    onPersist({ ...role, metrics: updatedMetrics });
  }

  function handleSubmittedChange(submitted: boolean) {
    onUpdate({ submitted });
    onPersist({ ...role, submitted });
  }

  const currentStepIdx = WORKFLOW_STEPS.indexOf(role.status);

  return (
    <div
      className={`rounded-xl border cursor-pointer transition-colors duration-150 overflow-hidden ${
        expanded ? 'bg-[#1e2130] border-[#353849]' : 'bg-[#1a1d24] border-[#2a2d38] hover:bg-[#1e2130]'
      }`}
      onClick={() => setExpanded(!expanded)}
    >
      {/* Card header */}
      <div className="flex items-center justify-between p-4 gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-[15px] font-semibold text-[#e4e6ed] truncate flex items-center gap-1.5">
            {role.company}
            {role.url && (
              <a
                href={role.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="text-[#818cf8] hover:text-[#a5b4fc] transition-colors inline-flex items-center"
                title={`Open ${role.company} posting`}
              >
                🔗
              </a>
            )}
          </h3>
          <p className="text-[13px] text-[#9ca3af] mt-0.5 truncate">
            {role.title}
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="text-xs text-[#6b7280]">{days}d</span>
          <StatusBadge status={role.status} />
        </div>
      </div>

      {/* Quick info under header */}
      <div className="px-4 pb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#9ca3af]">
        {role.salary && <span>{role.salary}</span>}
        {role.location && <span>{role.location}</span>}
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div
          className="border-t border-[#2a2d38] px-4 pb-4"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Status workflow steps */}
          <div className="mt-4">
            <h4 className="text-[11px] font-semibold text-[#6b7280] uppercase tracking-wider mb-2.5">
              Status
            </h4>
            <div className="flex items-center gap-1">
              {WORKFLOW_STEPS.map((step, idx) => {
                const isCurrent = step === role.status;
                const isPast = currentStepIdx >= 0 && idx <= currentStepIdx;
                const isClickable = currentStepIdx >= 0 && idx === currentStepIdx + 1;
                return (
                  <div key={step} className="flex items-center gap-1">
                    <button
                      onClick={() => {
                        if (isClickable || (!isCurrent && !isPast)) handleStatusStep(step);
                      }}
                      className={`text-[11px] font-medium px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-[#818cf8]/20 text-[#818cf8] border-[#818cf8]/40'
                          : isPast
                          ? 'bg-[#16181d] text-[#6b7280] border-[#2a2d38]'
                          : isClickable
                          ? 'bg-[#16181d] text-[#9ca3af] border-[#353849] hover:border-[#818cf8] hover:text-[#e4e6ed]'
                          : 'bg-[#16181d] text-[#4b5563] border-[#2a2d38] cursor-default'
                      }`}
                      disabled={!isClickable && isPast}
                    >
                      {STATUS_LABELS[step]}
                    </button>
                    {idx < WORKFLOW_STEPS.length - 1 && (
                      <span className="text-[#353849] text-xs">→</span>
                    )}
                  </div>
                );
              })}
              {role.status === 'researching' && (
                <span className="text-[11px] text-[#9ca3af] ml-2">(researching)</span>
              )}
            </div>
            {/* Also keep select for flexible status changes */}
            <select
              value={role.status}
              onChange={(e) => handleStatusChange(e.target.value as RoleStatus)}
              className="mt-2 bg-[#16181d] border border-[#353849] rounded-md px-2.5 py-1.5 text-[13px] text-[#e4e6ed] outline-none cursor-pointer"
            >
              <option value="live">Live</option>
              <option value="applied">Applied</option>
              <option value="interviewing">Interviewing</option>
              <option value="researching">Researching</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          {/* Metrics */}
          {role.metrics.length > 0 && (
            <div className="mt-4">
              <h4 className="text-[11px] font-semibold text-[#6b7280] uppercase tracking-wider mb-2.5">
                Metrics
              </h4>
              <div className="flex flex-col gap-1.5">
                {role.metrics.map((m: Metric) => (
                  <div key={m.key} className="flex items-center gap-2.5">
                    <span className="text-xs text-[#9ca3af] min-w-[140px] shrink-0">
                      {m.key}
                    </span>
                    <input
                      type="text"
                      value={m.value}
                      onChange={(e) => handleMetricChange(m.key, e.target.value)}
                      placeholder={m.filled ? '' : '—'}
                      className="flex-1 bg-[#16181d] border border-[#353849] rounded-md px-2.5 py-1.5 text-[13px] text-[#e4e6ed] outline-none font-mono placeholder:text-[#4b5563]"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="mt-4">
            <h4 className="text-[11px] font-semibold text-[#6b7280] uppercase tracking-wider mb-2">
              Notes
            </h4>
            <textarea
              value={role.notes}
              onChange={(e) => handleNotesChange(e.target.value)}
              rows={3}
              placeholder="Add notes..."
              className="w-full bg-[#16181d] border border-[#353849] rounded-md px-2.5 py-2 text-[13px] text-[#e4e6ed] outline-none resize-y font-sans placeholder:text-[#4b5563]"
            />
          </div>

          {/* Submitted row */}
          <div className="flex items-center justify-end mt-3.5">
            <label className="flex items-center gap-2 text-[13px] text-[#9ca3af] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={role.submitted}
                onChange={(e) => handleSubmittedChange(e.target.checked)}
                className="accent-[#818cf8] w-4 h-4"
              />
              Submitted
            </label>
          </div>

          {/* Date added */}
          <div className="text-xs text-[#6b7280] mt-3">
            Added {role.dateAdded} &middot; {days} days ago
          </div>

          {/* Delete */}
          {onDelete && (
            <div className="mt-3.5 flex justify-end">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
                className="text-[11px] text-[#6b7280] hover:text-red-400 transition-colors cursor-pointer"
              >
                Delete role
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
