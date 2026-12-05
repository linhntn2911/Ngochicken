import type { FoundationError } from '../errors/error-messages';
import { vi } from '../i18n/vi';
import './ui.css';

export interface AppErrorProps {
  error: FoundationError;
  title?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function AppError({
  error,
  title = vi.states.errorDefaultTitle,
  onRetry,
  retryLabel = vi.states.retry,
}: AppErrorProps) {
  return (
    <section className="app-state-card app-state-card--error" role="alert">
      <h2 className="app-state-title">{title}</h2>
      <p className="app-state-description">{error.userMessage}</p>
      {error.correlationId ? (
        <p className="app-state-meta">Mã hỗ trợ: {error.correlationId}</p>
      ) : null}
      {error.retryable && onRetry ? (
        <div className="app-state-actions">
          <button type="button" className="app-btn app-btn--primary" onClick={onRetry}>
            {retryLabel}
          </button>
        </div>
      ) : null}
    </section>
  );
}
