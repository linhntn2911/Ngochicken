import './ui.css';

export interface AppEmptyProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function AppEmpty({ title, description, actionLabel, onAction }: AppEmptyProps) {
  return (
    <section className="app-state-card" aria-label={title}>
      <h2 className="app-state-title">{title}</h2>
      <p className="app-state-description">{description}</p>
      {actionLabel && onAction ? (
        <div className="app-state-actions">
          <button type="button" className="app-btn app-btn--primary" onClick={onAction}>
            {actionLabel}
          </button>
        </div>
      ) : null}
    </section>
  );
}
