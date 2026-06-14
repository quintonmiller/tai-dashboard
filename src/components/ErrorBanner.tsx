interface ErrorBannerProps {
  message?: string;
  hint?: string;
  onRetry?: () => void;
  retrying?: boolean;
}

export default function ErrorBanner({
  message = 'Cannot connect to API server on port 3001.',
  hint = 'Run: npm run api',
  onRetry,
  retrying = false,
}: ErrorBannerProps) {
  return (
    <div className="bg-red-900/20 border border-red-800/40 rounded-lg p-5 my-4">
      <div className="flex items-start gap-3">
        <span className="text-lg shrink-0 mt-0.5">⚠️</span>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-red-400 mb-1">
            Connection Error
          </h3>
          <p className="text-[13px] text-[#9ca3af] leading-snug">{message}</p>
          {hint && (
            <code className="inline-block mt-2 bg-[#16181d] border border-[#2a2d38] rounded px-2.5 py-1 text-[12px] text-[#a5b4fc] font-mono">
              {hint}
            </code>
          )}
        </div>
        {onRetry && (
          <button
            onClick={onRetry}
            disabled={retrying}
            className="shrink-0 bg-red-800/30 hover:bg-red-800/50 disabled:opacity-40 text-red-300 font-medium text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer border border-red-800/40"
          >
            {retrying ? 'Retrying...' : 'Retry'}
          </button>
        )}
      </div>
    </div>
  );
}
