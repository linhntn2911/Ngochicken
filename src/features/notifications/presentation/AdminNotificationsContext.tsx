import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { firestoreOrderRepository } from '../../orders/data/firestore-order-repository';
import type { Order } from '../../orders/domain/order-entities';
import type { AdminOrderRepository } from '../../orders/domain/order-repository';
import {
  clearCustomOrderSound,
  getBrowserNotificationPermission,
  getCustomOrderSoundName,
  playNewOrderChime,
  requestBrowserNotificationPermission,
  saveCustomOrderSound,
  showBrowserOrderNotification,
  unlockOrderAudio,
} from '../data/order-sound';
import {
  detectNewIncomingOrders,
  toOrderAlertItem,
  type OrderAlertItem,
} from '../domain/order-alert';

const SOUND_PREF_KEY = 'ngochicken:admin_sound_enabled';
const PHONE_ALERTS_PREF_KEY = 'ngochicken:admin_phone_alerts_enabled';
const READ_ORDER_IDS_KEY = 'ngochicken:admin_read_order_ids';
const ANNOUNCED_ORDER_IDS_KEY = 'ngochicken:admin_announced_order_ids';

function loadStoredIdSet(key: string): Set<string> {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return new Set();
    const raw = window.localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function saveStoredIdSet(key: string, ids: ReadonlySet<string>): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const trimmed = Array.from(ids).slice(-200);
    window.localStorage.setItem(key, JSON.stringify(trimmed));
  } catch {
    // ignore
  }
}

function loadBoolPref(key: string, defaultValue: boolean): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return defaultValue;
    const saved = window.localStorage.getItem(key);
    return saved === null ? defaultValue : saved === 'true';
  } catch {
    return defaultValue;
  }
}

export interface AdminNotificationsContextValue {
  alerts: OrderAlertItem[];
  unreadCount: number;
  soundEnabled: boolean;
  phoneAlertsEnabled: boolean;
  permission: NotificationPermission | 'unsupported';
  customSoundName: string | null;
  soundError: string | null;
  latestToast: OrderAlertItem | null;
  toggleSound: () => void;
  togglePhoneAlerts: () => void;
  enablePhoneAlerts: () => Promise<void>;
  markAllRead: () => void;
  markOneRead: (orderId: string) => void;
  dismissToast: () => void;
  uploadCustomSound: (file: File | undefined) => Promise<void>;
  resetCustomSound: () => void;
}

const AdminNotificationsContext = createContext<AdminNotificationsContextValue | null>(null);

export interface AdminNotificationsProviderProps {
  children: ReactNode;
  repository?: Pick<AdminOrderRepository, 'subscribeRecentOrders'>;
}

export function AdminNotificationsProvider({
  children,
  repository = firestoreOrderRepository,
}: AdminNotificationsProviderProps) {
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadBoolPref(SOUND_PREF_KEY, true));
  const [phoneAlertsEnabled, setPhoneAlertsEnabled] = useState<boolean>(() =>
    loadBoolPref(PHONE_ALERTS_PREF_KEY, true),
  );
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(
    getBrowserNotificationPermission,
  );
  const [alerts, setAlerts] = useState<OrderAlertItem[]>([]);
  const [latestToast, setLatestToast] = useState<OrderAlertItem | null>(null);
  const [customSoundName, setCustomSoundName] = useState<string | null>(getCustomOrderSoundName);
  const [soundError, setSoundError] = useState<string | null>(null);

  const initializedRef = useRef(false);
  const mountedAtRef = useRef(Date.now());
  const knownIdsRef = useRef<Set<string>>(new Set());
  const readIdsRef = useRef<Set<string>>(loadStoredIdSet(READ_ORDER_IDS_KEY));
  const announcedIdsRef = useRef<Set<string>>(loadStoredIdSet(ANNOUNCED_ORDER_IDS_KEY));
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;
  const phoneAlertsEnabledRef = useRef(phoneAlertsEnabled);
  phoneAlertsEnabledRef.current = phoneAlertsEnabled;

  useEffect(() => {
    try {
      const unsub = repository.subscribeRecentOrders(
        (orders: Order[]) => {
          if (!initializedRef.current) {
            initializedRef.current = true;
            knownIdsRef.current = new Set(orders.map((o) => o.id));
            for (const o of orders) {
              announcedIdsRef.current.add(o.id);
            }
            saveStoredIdSet(ANNOUNCED_ORDER_IDS_KEY, announcedIdsRef.current);
            const initialNew = orders
              .filter((o) => o.status === 'new')
              .map((o) => ({
                ...toOrderAlertItem(o),
                read: readIdsRef.current.has(o.id),
              }));
            if (initialNew.length > 0) {
              setAlerts(initialNew);
            }
            return;
          }

          const incoming = detectNewIncomingOrders(knownIdsRef.current, orders);
          for (const order of orders) {
            knownIdsRef.current.add(order.id);
          }

          if (incoming.length > 0) {
            const incomingAlerts = incoming.map((o) => ({
              ...toOrderAlertItem(o),
              read: readIdsRef.current.has(o.id),
            }));
            setAlerts((prev) => [...incomingAlerts, ...prev]);
            setLatestToast(incomingAlerts[0]);

            const freshIncoming = incoming.filter((o) => {
              if (announcedIdsRef.current.has(o.id)) return false;
              const createdMs = o.createdAt ? Date.parse(o.createdAt) : NaN;
              if (!Number.isNaN(createdMs) && createdMs < mountedAtRef.current - 30_000) {
                return false;
              }
              return true;
            });

            if (freshIncoming.length > 0) {
              for (const o of freshIncoming) {
                announcedIdsRef.current.add(o.id);
              }
              saveStoredIdSet(ANNOUNCED_ORDER_IDS_KEY, announcedIdsRef.current);

              if (soundEnabledRef.current) {
                playNewOrderChime();
              }
              if (phoneAlertsEnabledRef.current) {
                for (const order of freshIncoming) {
                  showBrowserOrderNotification(order);
                }
              }
            }
          }
        },
        () => {},
        80,
      );
      return () => unsub();
    } catch {
      return undefined;
    }
  }, [repository]);

  const unreadCount = alerts.filter((a) => !a.read).length;

  function toggleSound() {
    unlockOrderAudio();
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage?.setItem(SOUND_PREF_KEY, String(next));
      } catch {
        // ignore
      }
      if (next) {
        playNewOrderChime();
      }
      return next;
    });
  }

  function togglePhoneAlerts() {
    setPhoneAlertsEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage?.setItem(PHONE_ALERTS_PREF_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  async function enablePhoneAlerts() {
    unlockOrderAudio();
    const result = await requestBrowserNotificationPermission();
    setPermission(result);
    if (result === 'granted') {
      setPhoneAlertsEnabled(true);
      try {
        window.localStorage?.setItem(PHONE_ALERTS_PREF_KEY, 'true');
      } catch {
        // ignore
      }
    }
  }

  function markAllRead() {
    setAlerts((prev) => {
      for (const item of prev) {
        readIdsRef.current.add(item.orderId);
      }
      saveStoredIdSet(READ_ORDER_IDS_KEY, readIdsRef.current);
      return prev.map((a) => ({ ...a, read: true }));
    });
    setLatestToast(null);
  }

  function markOneRead(orderId: string) {
    readIdsRef.current.add(orderId);
    saveStoredIdSet(READ_ORDER_IDS_KEY, readIdsRef.current);
    setAlerts((prev) => prev.map((a) => (a.orderId === orderId ? { ...a, read: true } : a)));
  }

  function dismissToast() {
    setLatestToast(null);
  }

  async function uploadCustomSound(file: File | undefined) {
    if (!file) return;
    setSoundError(null);
    try {
      const savedName = await saveCustomOrderSound(file);
      setCustomSoundName(savedName);
      playNewOrderChime();
    } catch (err) {
      setSoundError(err instanceof Error ? err.message : 'Không thể lưu tệp âm thanh.');
    }
  }

  function resetCustomSound() {
    clearCustomOrderSound();
    setCustomSoundName(null);
    setSoundError(null);
    playNewOrderChime();
  }

  return (
    <AdminNotificationsContext.Provider
      value={{
        alerts,
        unreadCount,
        soundEnabled,
        phoneAlertsEnabled,
        permission,
        customSoundName,
        soundError,
        latestToast,
        toggleSound,
        togglePhoneAlerts,
        enablePhoneAlerts,
        markAllRead,
        markOneRead,
        dismissToast,
        uploadCustomSound,
        resetCustomSound,
      }}
    >
      {children}
    </AdminNotificationsContext.Provider>
  );
}

export function useAdminNotifications(): AdminNotificationsContextValue {
  const ctx = useContext(AdminNotificationsContext);
  if (!ctx) {
    throw new Error('useAdminNotifications must be used inside AdminNotificationsProvider');
  }
  return ctx;
}
