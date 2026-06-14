interface DeleteConfirmModalProps {
  open: boolean;
  company: string;
  title: string;
  onConfirm: () => void;
  onCancel: () => void;
  deleting?: boolean;
}

export default function DeleteConfirmModal({
  open,
  company,
  title,
  onConfirm,
  onCancel,
  deleting = false,
}: DeleteConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={onCancel}
    >
      <div
        className="bg-[#1a1d24] border border-[#353849] rounded-xl w-full max-w-sm mx-4 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3 mb-4">
          <span className="text-2xl shrink-0">🗑️</span>
          <div>
            <h2 className="text-base font-semibold text-[#e4e6ed] mb-1">
              Delete role?
            </h2>
            <p className="text-[13px] text-[#9ca3af] leading-snug">
              This will permanently remove{' '}
              <span className="text-[#e4e6ed] font-medium">{title}</span> at{' '}
              <span className="text-[#e4e6ed] font-medium">{company}</span>.
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={deleting}
            className="text-[13px] text-[#9ca3af] hover:text-[#e4e6ed] px-4 py-2 rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className="bg-red-800/30 hover:bg-red-800/50 disabled:opacity-40 text-red-400 font-semibold text-[13px] px-4 py-2 rounded-lg transition-colors cursor-pointer border border-red-800/40"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
