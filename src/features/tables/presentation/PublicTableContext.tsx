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

const TABLE_CACHE_PREFIX = 'ngochicken:table_cache:';

function loadCachedTable(token: string | null): PublicTableResolution | null {
  if (!token) return null;
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(`${TABLE_CACHE_PREFIX}${token}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PublicTableResolution;
    return parsed?.status === 'valid' ? parsed : null;
  } catch {
    return null;
  }
}

function saveCachedTable(token: string, resolution: PublicTableResolution): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    if (resolution.status === 'valid') {
      window.sessionStorage.setItem(`${TABLE_CACHE_PREFIX}${token}`, JSON.stringify(resolution));
    } else {
      window.sessionStorage.removeItem(`${TABLE_CACHE_PREFIX}${token}`);
    }
  } catch {
    // ignore storage errors
  }
}

export function PublicTableProvider({
  children,
  repository = defaultTableRepository,
  initialResolution,
}: PublicTableProviderProps) {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [resolution, setResolution] = useState<PublicTableResolution>(
    () =>
      initialResolution ??
      loadCachedTable(token) ??
      (token ? { status: 'loading' } : { status: 'idle' }),
  );

  const resolve = useCallback(async () => {
    if (initialResolution) return;
    if (!token) {
      setResolution({ status: 'idle' });
      return;
    }

    const cached = loadCachedTable(token);
    if (cached) {
      setResolution(cached);
    } else {
      setResolution({ status: 'loading' });
    }
    const result = await repository.resolveTableByToken(token);
    saveCachedTable(token, result);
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
