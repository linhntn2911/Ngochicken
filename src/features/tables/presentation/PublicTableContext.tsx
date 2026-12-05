import { createContext, useCallback, useEffect, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { defaultTableRepository } from '../data/firestore-table-repository';
import type { PublicTableResolution } from '../domain/table-layout';
import type { TableRepository } from '../domain/table-repository';

export interface PublicTableContextValue {
  resolution: PublicTableResolution;
  retry: () => void;
}

export const PublicTableContext = createContext<PublicTableContextValue | null>(null);

export interface PublicTableProviderProps {
  children: ReactNode;
  repository?: TableRepository;
  initialResolution?: PublicTableResolution;
}

export function PublicTableProvider({
  children,
  repository = defaultTableRepository,
  initialResolution,
}: PublicTableProviderProps) {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [resolution, setResolution] = useState<PublicTableResolution>(
    initialResolution ?? (token ? { status: 'loading' } : { status: 'idle' }),
  );

  const resolve = useCallback(async () => {
    if (initialResolution) return;
    if (!token) {
      setResolution({ status: 'idle' });
      return;
    }

    setResolution({ status: 'loading' });
    const result = await repository.resolveTableByToken(token);
    setResolution(result);
  }, [initialResolution, repository, token]);

  useEffect(() => {
    void resolve();
  }, [resolve]);

  return (
    <PublicTableContext.Provider value={{ resolution, retry: () => void resolve() }}>
      {children}
    </PublicTableContext.Provider>
  );
}
