import { useState, useEffect, useCallback } from 'react';
import type { Role, RoleStatus } from './types';
import JobCard from './components/JobCard';
import AddRoleModal from './components/AddRoleModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import ErrorBanner from './components/ErrorBanner';
import { JobsSkeleton } from './components/LoadingSkeleton';
import EmptyState from './components/EmptyState';
import FilterBar from './components/FilterBar';
import NavBar from './components/NavBar';
import TaskBoard from './components/TaskBoard';
import SystemStatus from './components/SystemStatus';
import type { SortMode } from './components/FilterBar';
import type { Page } from './components/NavBar';

const API = 'http://localhost:3001/api/roles';

function useHash(): [Page, (p: Page) => void] {
  const [page, setPage] = useState<Page>(() => {
    const h = window.location.hash;
    if (h === '#/tasks') return 'tasks';
    if (h === '#/system') return 'system';
    return 'jobs';
  });

  useEffect(() => {
    function onHash() {
      const h = window.location.hash;
      if (h === '#/tasks') setPage('tasks');
      else if (h === '#/system') setPage('system');
      else setPage('jobs');
    }
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((p: Page) => {
    if (p === 'tasks') window.location.hash = '#/tasks';
    else if (p === 'system') window.location.hash = '#/system';
    else window.location.hash = '#/jobs';
  }, []);

  return [page, navigate];
}

function JobsPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [sort, setSort] = useState<SortMode>('newest');
  const [filter, setFilter] = useState<'all' | RoleStatus>('all');
  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [offline, setOffline] = useState(!navigator.onLine);

  function fetchRoles(showLoading = true) {
    if (showLoading) setLoading(true);
    setError(null);
    fetch(API)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: Role[]) => {
        setRoles(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch roles', err);
        setError(err.message);
        setLoading(false);
      });
  }

  useEffect(() => {
    fetchRoles();

    function onOnline() { setOffline(false); fetchRoles(false); }
    function onOffline() { setOffline(true); }
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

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

  async function persistRole(role: Role) {
    try {
      await fetch(`${API}/${role.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(role),
      });
    } catch (err) {
      console.error('Failed to persist role', err);
    }
  }

  async function handleSave() {
    try {
      await Promise.all(roles.map((r) => persistRole(r)));
      setToast('Saved!');
    } catch {
      setToast('Save failed');
    }
    setTimeout(() => setToast(null), 2500);
  }

  function handleAddRole(role: Role) {
    setRoles((prev) => [...prev, role]);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch(`${API}/${deleteTarget.id}`, { method: 'DELETE' });
      setRoles((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setToast('Role deleted');
    } catch (err) {
      console.error('Failed to delete role', err);
      setToast('Delete failed');
    }
    setDeleting(false);
    setDeleteTarget(null);
    setTimeout(() => setToast(null), 2500);
  }

  // Sort & filter
  const filtered = filter === 'all' ? roles : roles.filter((r) => r.status === filter);

  const sorted = [...filtered].sort((a, b) => {
    switch (sort) {
      case 'newest':
        return b.dateAdded.localeCompare(a.dateAdded);
      case 'company-az':
        return a.company.localeCompare(b.company);
      case 'status': {
        const order: RoleStatus[] = ['live', 'applied', 'interviewing', 'researching', 'closed'];
        return order.indexOf(a.status) - order.indexOf(b.status);
      }
      default:
        return 0;
    }
  });

  if (loading) {
    return (
      <div className="mt-4">
        <JobsSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorBanner
        message={`Cannot connect to API server on port 3001: ${error}`}
        hint="Run: npm run api"
        onRetry={() => fetchRoles()}
      />
    );
  }

  return (
    <>
      {/* Header */}
      <header className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[28px] font-bold text-[#e4e6ed] tracking-tight">
              TAI Dashboard
            </h1>
            <p className="text-sm text-[#9ca3af] mt-1">
              {roles.length} roles tracked &middot; {roles.filter((r) => r.status === 'live').length} live
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="bg-[#818cf8] hover:bg-[#6366f1] text-white font-bold text-lg px-4 py-2 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
            title="Add Role"
          >
            +
          </button>
        </div>
      </header>

      {/* Filter & Sort bar */}
      <FilterBar
        sort={sort}
        onSortChange={setSort}
        filter={filter}
        onFilterChange={setFilter}
      />

      {/* Role grid */}
      {sorted.length === 0 ? (
        <EmptyState
          icon="📋"
          title={filter === 'all' ? 'No roles yet' : `No "${filter}" roles`}
          description={filter === 'all' ? 'Add your first role to get started.' : 'Try changing the filter.'}
          action={filter === 'all' ? { label: 'Add Role', onClick: () => setShowModal(true) } : undefined}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sorted.map((role) => (
            <JobCard
              key={role.id}
              role={role}
              onUpdate={(patch) => updateRole(role.id, patch)}
              onMetricUpdate={(key, value) => updateMetric(role.id, key, value)}
              onPersist={persistRole}
              onDelete={() => setDeleteTarget(role)}
            />
          ))}
        </div>
      )}

      {/* Save button */}
      <div className="mt-8 flex justify-center">
        <button
          onClick={handleSave}
          className="bg-[#818cf8] hover:bg-[#6366f1] text-white font-semibold text-sm px-7 py-2.5 rounded-lg transition-colors cursor-pointer"
        >
          Save
        </button>
      </div>

      {/* Add Role modal */}
      <AddRoleModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onCreated={handleAddRole}
      />

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#1e2130] border border-[#353849] text-[#e4e6ed] text-sm px-5 py-3 rounded-lg shadow-lg animate-bounce">
          {toast}
        </div>
      )}

      {/* Offline indicator */}
      {offline && (
        <div className="fixed bottom-6 right-6 bg-yellow-900/30 border border-yellow-800/40 text-yellow-400 text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-yellow-400" />
          Offline — changes saved locally
        </div>
      )}

      {/* Delete confirmation */}
      <DeleteConfirmModal
        open={deleteTarget !== null}
        company={deleteTarget?.company ?? ''}
        title={deleteTarget?.title ?? ''}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        deleting={deleting}
      />
    </>
  );
}

export default function App() {
  const [page] = useHash();

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 pb-16">
      <NavBar active={page} />
      {page === 'tasks' ? <TaskBoard /> : page === 'system' ? <SystemStatus /> : <JobsPage />}
    </div>
  );
}
