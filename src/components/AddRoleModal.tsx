import { useState } from 'react';
import type { RoleStatus } from '../types';

const API = 'http://localhost:3001/api/roles';

interface AddRoleModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (role: any) => void;
}

export default function AddRoleModal({ open, onClose, onCreated }: AddRoleModalProps) {
  const [company, setCompany] = useState('');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<RoleStatus>('live');
  const [salary, setSalary] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!company.trim() || !title.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company: company.trim(), title: title.trim(), url: url.trim(), status, salary: salary.trim(), location: location.trim(), notes: notes.trim() }),
      });
      const role = await res.json();
      onCreated(role);
      onClose();
      // reset
      setCompany(''); setTitle(''); setUrl(''); setStatus('live');
      setSalary(''); setLocation(''); setNotes('');
    } catch (err) {
      console.error('Failed to create role', err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="bg-[#1a1d24] border border-[#353849] rounded-xl w-full max-w-lg mx-4 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold text-[#e4e6ed] mb-4">Add Role</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs text-[#9ca3af]">
              Company <span className="text-red-400">*</span>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
                className="bg-[#16181d] border border-[#353849] rounded-md px-2.5 py-1.5 text-[13px] text-[#e4e6ed] outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-[#9ca3af]">
              Title <span className="text-red-400">*</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="bg-[#16181d] border border-[#353849] rounded-md px-2.5 py-1.5 text-[13px] text-[#e4e6ed] outline-none"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-xs text-[#9ca3af]">
            URL
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="bg-[#16181d] border border-[#353849] rounded-md px-2.5 py-1.5 text-[13px] text-[#e4e6ed] outline-none"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs text-[#9ca3af]">
              Status
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as RoleStatus)}
                className="bg-[#16181d] border border-[#353849] rounded-md px-2.5 py-1.5 text-[13px] text-[#e4e6ed] outline-none cursor-pointer"
              >
                <option value="live">Live</option>
                <option value="applied">Applied</option>
                <option value="interviewing">Interviewing</option>
                <option value="researching">Researching</option>
                <option value="closed">Closed</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs text-[#9ca3af]">
              Salary
              <input
                type="text"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className="bg-[#16181d] border border-[#353849] rounded-md px-2.5 py-1.5 text-[13px] text-[#e4e6ed] outline-none"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-xs text-[#9ca3af]">
            Location
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="bg-[#16181d] border border-[#353849] rounded-md px-2.5 py-1.5 text-[13px] text-[#e4e6ed] outline-none"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-[#9ca3af]">
            Notes
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="bg-[#16181d] border border-[#353849] rounded-md px-2.5 py-2 text-[13px] text-[#e4e6ed] outline-none resize-y"
            />
          </label>
          <div className="flex justify-end gap-3 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="text-[13px] text-[#9ca3af] hover:text-[#e4e6ed] px-4 py-2 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !company.trim() || !title.trim()}
              className="bg-[#818cf8] hover:bg-[#6366f1] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-[13px] px-5 py-2 rounded-lg transition-colors cursor-pointer"
            >
              {submitting ? 'Adding...' : 'Add Role'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
