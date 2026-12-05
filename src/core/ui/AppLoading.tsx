import { vi } from '../i18n/vi';
import './ui.css';

export interface AppLoadingProps {
  label?: string;
  size?: 'sm' | 'md';
}

export function AppLoading({ label = vi.states.loadingDefault, size = 'md' }: AppLoadingProps) {
  return (
    <div
      className={`app-state-card app-loading${size === 'sm' ? ' app-loading--sm' : ''}`}
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="app-loading__dot" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
