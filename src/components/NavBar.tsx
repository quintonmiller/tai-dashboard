type Page = 'jobs' | 'tasks';

interface NavBarProps {
  active: Page;
}

function getHash(page: Page): string {
  return page === 'jobs' ? '#/jobs' : '#/tasks';
}

export default function NavBar({ active }: NavBarProps) {
  return (
    <nav className="flex items-center gap-1 border-b border-[#2a2d38] mb-6">
      <a
        href={getHash('jobs')}
        className={`text-sm font-medium px-4 py-3 border-b-2 transition-colors no-underline ${
          active === 'jobs'
            ? 'border-[#818cf8] text-[#e4e6ed]'
            : 'border-transparent text-[#9ca3af] hover:text-[#e4e6ed]'
        }`}
      >
        Jobs
      </a>
      <a
        href={getHash('tasks')}
        className={`text-sm font-medium px-4 py-3 border-b-2 transition-colors no-underline ${
          active === 'tasks'
            ? 'border-[#818cf8] text-[#e4e6ed]'
            : 'border-transparent text-[#9ca3af] hover:text-[#e4e6ed]'
        }`}
      >
        Tasks
      </a>
    </nav>
  );
}

export type { Page };
