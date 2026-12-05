import { Component, type ErrorInfo, type ReactNode } from 'react';
import { createFoundationError } from './error-messages';
import { vi } from '../i18n/vi';
import { AppError } from '../ui/AppError';

export interface AppErrorBoundaryProps {
  children: ReactNode;
  isDevelopment?: boolean;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    const isDev = this.props.isDevelopment ?? import.meta.env.DEV;
    if (isDev) {
      console.error('[AppErrorBoundary]', error, info.componentStack);
    }
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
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
