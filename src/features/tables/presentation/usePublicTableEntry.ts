import { useContext } from 'react';
import { PublicTableContext, type PublicTableContextValue } from './PublicTableContext';

export function usePublicTableEntry(): PublicTableContextValue {
  const ctx = useContext(PublicTableContext);
  if (!ctx) {
    return {
      resolution: { status: 'idle' },
      retry: () => {},
    };
  }
  return ctx;
}
