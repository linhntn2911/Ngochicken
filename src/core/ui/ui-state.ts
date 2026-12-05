import type { ReactNode } from 'react';
import type { FoundationError } from '../errors/error-messages';

export type SharedUiState =
  | { status: 'loading'; label: string }
  | {
      status: 'empty';
      title: string;
      description: string;
      actionLabel?: string;
      onAction?: () => void;
    }
  | {
      status: 'error';
      error: FoundationError;
      onRetry?: () => void;
    }
  | { status: 'ready'; children: ReactNode };
