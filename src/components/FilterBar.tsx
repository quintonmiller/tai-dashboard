import type { RoleStatus } from '../types';

export type SortMode = 'newest' | 'company-az' | 'status';

const ALL_STATUSES: ('all' | RoleStatus)[] = ['all', 'live', 'applied', 'interviewing', 'researching', 'closed'];

const STATUS_LABELS: Record<string, string> = {
  all: 'All',
  live: 'Live',
  applied: 'Applied',
  interviewing: 'Interviewing',
  researching: 'Researching',
  closed: 'Closed',
};

interface FilterBarProps {
  sort: SortMode;
  onSortChange: (s: SortMode) => void;
  filter: 'all' | RoleStatus;
  onFilterChange: (f: 'all' | RoleStatus) => void;
}

export default function FilterBar({ sort, onSortChange, filter, onFilterChange }: FilterBarProps) {
  return (
    <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
      {/* Filter chips */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {ALL_STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => onFilterChange(s)}
            className={`text-[12px] font-medium px-3 py-1.5 rounded-md border transition-colors cursor-pointer ${
              filter === s
                ? 'bg-[#818cf8] text-white border-[#818cf8]'
                : 'bg-[#16181d] text-[#9ca3af] border-[#2a2d38] hover:border-[#353849] hover:text-[#e4e6ed]'
            }`}
          >
            {STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {/* Sort dropdown */}
      <select
        value={sort}
        onChange={(e) => onSortChange(e.target.value as SortMode)}
        className="bg-[#16181d] border border-[#2a2d38] rounded-md px-2.5 py-1.5 text-[12px] text-[#e4e6ed] outline-none cursor-pointer"
      >
        <option value="newest">Newest first</option>
        <option value="company-az">Company A–Z</option>
        <option value="status">Status</option>
      </select>
    </div>
  );
}
