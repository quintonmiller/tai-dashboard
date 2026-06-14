interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export default function EmptyState({ icon = '📭', title, description, action }: EmptyStateProps) {
  return (
    <div className="text-center py-16">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-[15px] font-semibold text-[#9ca3af] mb-1.5">{title}</h3>
      {description && (
        <p className="text-[13px] text-[#6b7280] max-w-sm mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className="mt-4 bg-[#818cf8] hover:bg-[#6366f1] text-white font-semibold text-xs px-5 py-2 rounded-lg transition-colors cursor-pointer"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
