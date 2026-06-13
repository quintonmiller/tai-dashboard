import { useState } from 'react';
import type { Role } from './types';
import jobsData from '../data/jobs.json';
import JobCard from './components/JobCard';

const initialRoles = jobsData.roles as Role[];

export default function App() {
  const [roles, setRoles] = useState<Role[]>(initialRoles);
  const [toast, setToast] = useState<string | null>(null);

  function updateRole(id: string, patch: Partial<Role>) {
    setRoles((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  function updateMetric(id: string, key: string, value: string) {
    setRoles((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              metrics: r.metrics.map((m) =>
                m.key === key ? { ...m, value, filled: value.length > 0 } : m,
              ),
            }
          : r,
      ),
    );
  }

  function handleSave() {
    console.log('Saving roles:', roles);
    setToast('Saved! (console only — MVP)');
    setTimeout(() => setToast(null), 2500);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-16">
      {/* Header */}
      <header className="mb-8">
        <h1 className="text-[28px] font-bold text-[#e4e6ed] tracking-tight">
          TAI Dashboard
        </h1>
        <p className="text-sm text-[#9ca3af] mt-1">
          {roles.length} roles tracked &middot; {roles.filter((r) => r.status === 'live').length} live
        </p>
      </header>

      {/* Role grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {roles.map((role) => (
          <JobCard
            key={role.id}
            role={role}
            onUpdate={(patch) => updateRole(role.id, patch)}
            onMetricUpdate={(key, value) => updateMetric(role.id, key, value)}
          />
        ))}
      </div>

      {/* Save button */}
      <div className="mt-8 flex justify-center">
        <button
          onClick={handleSave}
          className="bg-[#818cf8] hover:bg-[#6366f1] text-white font-semibold text-sm px-7 py-2.5 rounded-lg transition-colors cursor-pointer"
        >
          Save
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#1e2130] border border-[#353849] text-[#e4e6ed] text-sm px-5 py-3 rounded-lg shadow-lg animate-bounce">
          {toast}
        </div>
      )}
    </div>
  );
}
