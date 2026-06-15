import { useState, useEffect } from 'react';

interface StatusAgent {
  name: string;
  version: string;
  status: string;
  uptime_hours: number;
}

interface StatusSystem {
  hostname: string;
  cpu_percent: number;
  memory_used_gb: number;
  disk_free_gb: number;
}

interface StatusService {
  name: string;
  status: string;
  port: number | null;
}

interface StatusActivity {
  time: string;
  event: string;
}

interface StatusData {
  agent: StatusAgent;
  system: StatusSystem;
  services: StatusService[];
  recent_activity: StatusActivity[];
  updated_at: string;
  last_refreshed: number;
}

const API = 'http://localhost:3001/api/status';

function statusDotColor(status: string): string {
  switch (status) {
    case 'running':
      return '#22c55e';
    case 'pending':
      return '#eab308';
    default:
      return '#6b7280';
  }
}

function serviceBg(status: string): string {
  switch (status) {
    case 'running':
      return 'rgba(34, 197, 94, 0.06)';
    case 'pending':
      return 'rgba(234, 179, 8, 0.06)';
    default:
      return 'rgba(107, 114, 128, 0.04)';
  }
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString();
}

export default function SystemStatus() {
  const [data, setData] = useState<StatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [ageSec, setAgeSec] = useState(0);

  function loadStatus() {
    fetch(API)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json: StatusData) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch status', err);
        setError(err.message);
        setLoading(false);
      });
  }

  function handleRefresh() {
    setRefreshing(true);
    fetch(API + '/refresh')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json: StatusData) => {
        setData(json);
        setRefreshing(false);
      })
      .catch((err) => {
        console.error('Failed to refresh status', err);
        setRefreshing(false);
      });
  }

  // Initial load
  useEffect(() => {
    loadStatus();
  }, []);

  // Track age of last refresh
  useEffect(() => {
    if (!data?.last_refreshed) return;
    function tick() {
      setAgeSec(Math.floor((Date.now() - data!.last_refreshed) / 1000));
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [data?.last_refreshed]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#818cf8] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-[#9ca3af]">Loading system status...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="text-center py-16 text-[#6b7280] text-sm">
        Failed to load system status: {error || 'Unknown error'}
      </div>
    );
  }

  const { agent, system, services, recent_activity, updated_at } = data;

  return (
    <>
      {/* Page header */}
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-bold text-[#e4e6ed] tracking-tight">
            System Status
          </h1>
          <p className="text-sm text-[#9ca3af] mt-1">
            {data.last_refreshed
              ? `Last refreshed: ${ageSec}s ago`
              : `Last checked: ${formatTime(updated_at)}`}
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="bg-[#818cf8] hover:bg-[#6366f1] disabled:opacity-50 text-white font-semibold text-sm px-4 py-2 rounded-lg transition-colors cursor-pointer"
        >
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </header>

      {/* Agent card */}
      <div className="bg-[#1a1d24] border border-[#2a2d38] rounded-lg p-5 mb-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-[#818cf8]/20 flex items-center justify-center text-[#818cf8] font-bold text-lg">
            {agent.name.charAt(0)}
          </div>
          <div>
            <div className="text-[#e4e6ed] font-semibold text-base">
              {agent.name}{' '}
              <span className="text-[#9ca3af] font-normal text-sm">v{agent.version}</span>
            </div>
            <div className="text-sm text-[#9ca3af]">
              Uptime: {agent.uptime_hours.toFixed(1)} hours
            </div>
          </div>
        </div>
        <span
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full"
          style={{
            backgroundColor:
              agent.status === 'running'
                ? 'rgba(34, 197, 94, 0.15)'
                : 'rgba(107, 114, 128, 0.15)',
            color: agent.status === 'running' ? '#22c55e' : '#6b7280',
          }}
        >
          <span
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor: agent.status === 'running' ? '#22c55e' : '#6b7280',
            }}
          />
          {agent.status}
        </span>
      </div>

      {/* System stats row */}
      <div className="grid grid-cols-3 gap-4 mb-5">
        <div className="bg-[#1a1d24] border border-[#2a2d38] rounded-lg p-4">
          <div className="text-xs text-[#9ca3af] uppercase tracking-wider mb-2">CPU</div>
          <div className="text-2xl font-bold text-[#e4e6ed]">
            {system.cpu_percent.toFixed(1)}%
          </div>
          <div className="mt-2 w-full h-1.5 bg-[#16181d] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.min(system.cpu_percent, 100)}%`,
                backgroundColor: system.cpu_percent > 80 ? '#ef4444' : '#818cf8',
              }}
            />
          </div>
        </div>
        <div className="bg-[#1a1d24] border border-[#2a2d38] rounded-lg p-4">
          <div className="text-xs text-[#9ca3af] uppercase tracking-wider mb-2">Memory</div>
          <div className="text-2xl font-bold text-[#e4e6ed]">
            {system.memory_used_gb.toFixed(1)} GB
          </div>
          <div className="mt-1 text-xs text-[#6b7280]">used</div>
        </div>
        <div className="bg-[#1a1d24] border border-[#2a2d38] rounded-lg p-4">
          <div className="text-xs text-[#9ca3af] uppercase tracking-wider mb-2">Disk</div>
          <div className="text-2xl font-bold text-[#e4e6ed]">
            {system.disk_free_gb.toFixed(0)} GB
          </div>
          <div className="mt-1 text-xs text-[#6b7280]">free</div>
        </div>
      </div>

      {/* Services grid */}
      <h2 className="text-base font-semibold text-[#e4e6ed] mb-3">Services</h2>
      <div className="grid grid-cols-2 gap-3 mb-5">
        {services.map((svc) => (
          <div
            key={svc.name}
            className="rounded-lg border border-[#2a2d38] p-4 flex items-center justify-between transition-colors"
            style={{ backgroundColor: serviceBg(svc.status) }}
          >
            <div>
              <div className="text-sm font-medium text-[#e4e6ed]">{svc.name}</div>
              <div className="text-xs text-[#6b7280] mt-0.5">
                {svc.port ? `:${svc.port}` : 'no port'}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: statusDotColor(svc.status) }}
              />
              <span className="text-xs text-[#9ca3af] capitalize">{svc.status}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent activity feed */}
      <h2 className="text-base font-semibold text-[#e4e6ed] mb-3">Recent Activity</h2>
      <div className="bg-[#1a1d24] border border-[#2a2d38] rounded-lg p-1 max-h-64 overflow-y-auto">
        {recent_activity.length === 0 ? (
          <div className="text-center py-8 text-[#6b7280] text-sm">No recent activity.</div>
        ) : (
          recent_activity
            .slice()
            .sort((a, b) => b.time.localeCompare(a.time))
            .map((entry, i) => (
              <div
                key={i}
                className="flex items-start gap-3 px-4 py-2.5 border-b border-[#2a2d38] last:border-b-0"
              >
                <span className="text-xs text-[#6b7280] whitespace-nowrap min-w-[140px]">
                  {formatTime(entry.time)}
                </span>
                <span className="text-sm text-[#e4e6ed]">{entry.event}</span>
              </div>
            ))
        )}
      </div>
    </>
  );
}
