import React from 'react';

interface EmptyProps { message: string; actionLabel?: string; onAction?: () => void; }

export const EmptyState: React.FC<EmptyProps> = ({ message, actionLabel, onAction }) => (
  <div className="empty-state">
    <p>{message}</p>
    {actionLabel && onAction && (
      <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={onAction}>{actionLabel}</button>
    )}
  </div>
);

export const ErrorBanner: React.FC<{ msg: string | null; onRetry?: () => void }> = ({ msg, onRetry }) => {
  if (!msg) return null;
  return (
    <div className="err-banner">
      <span>⚠ {msg}</span>
      {onRetry && <button className="err-retry" onClick={onRetry}>Retry</button>}
    </div>
  );
};
