import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createFoundationError } from './error-messages';
import { vi } from '../i18n/vi';
import { AppError } from '../ui/AppError';

const CHUNK_LOAD_ERROR_PATTERN =
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading chunk|Load failed/i;

function isChunkLoadError(error: Error | null | undefined): boolean {
  return CHUNK_LOAD_ERROR_PATTERN.test(error?.message ?? '');
}

export interface AppErrorBoundaryProps {
  children: ReactNode;
  isDevelopment?: boolean;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { hasError: false, isChunkError: false };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { hasError: true, isChunkError: isChunkLoadError(error) };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    const isDev = this.props.isDevelopment ?? import.meta.env.DEV;
    if (isDev) {
      console.error('[AppErrorBoundary]', error, info.componentStack);
    }
    if (isChunkLoadError(error) && typeof window !== 'undefined') {
      try {
        const lastReload = Number(window.sessionStorage?.getItem('ngochicken:chunk_reload') ?? '0');
        if (!lastReload || Date.now() - lastReload > 10_000) {
          window.sessionStorage?.setItem('ngochicken:chunk_reload', String(Date.now()));
          window.location.reload();
        }
      } catch {
        // ignore storage/reload errors
      }
    }
  }

  private handleReset = (): void => {
    if (this.state.isChunkError && typeof window !== 'undefined') {
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, isChunkError: false });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <AppError
          title={vi.states.boundaryTitle}
          error={createFoundationError('UI_RENDER_ERROR', vi.states.boundaryMessage, {
            retryable: true,
          })}
          onRetry={this.handleReset}
        />
      );
    }

    return this.props.children;
  }
}
