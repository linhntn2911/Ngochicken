import { formatVnd } from '../../menu/domain/menu-entities';
import type { Order } from '../../orders/domain/order-entities';

const CUSTOM_SOUND_DATA_KEY = 'ngochicken:admin_custom_sound_data';
const CUSTOM_SOUND_NAME_KEY = 'ngochicken:admin_custom_sound_name';
const MAX_CUSTOM_AUDIO_BYTES = 2 * 1024 * 1024; // 2 MB

let sharedAudioCtx: AudioContext | null = null;
let sharedVoiceAudio: HTMLAudioElement | null = null;

function getSharedVoiceAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedVoiceAudio) {
    sharedVoiceAudio = new Audio(DEFAULT_VOICE_SOUND_URL);
    sharedVoiceAudio.preload = 'auto';
  }
  return sharedVoiceAudio;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function unlockOrderAudio(): void {
  getAudioContext();
  const voice = getSharedVoiceAudio();
  if (voice && voice.readyState === 0) {
    try {
      voice.load();
    } catch {
      // ignore preload errors
    }
  }
}

export function getCustomOrderSoundName(): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(CUSTOM_SOUND_NAME_KEY);
  } catch {
    return null;
  }
}

export function clearCustomOrderSound(): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(CUSTOM_SOUND_DATA_KEY);
    window.localStorage.removeItem(CUSTOM_SOUND_NAME_KEY);
  } catch {
    // ignore
  }
}

export async function saveCustomOrderSound(file: File): Promise<string> {
  if (!file.type.startsWith('audio/')) {
    throw new Error('Vui lòng chọn tệp âm thanh hợp lệ (.mp3, .wav, .ogg, .m4a).');
  }
  if (file.size > MAX_CUSTOM_AUDIO_BYTES) {
    throw new Error('Tệp âm thanh tối đa 2 MB để đảm bảo phát nhanh.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Không thể đọc tệp âm thanh.'));
    reader.readAsDataURL(file);
  });

  try {
    window.localStorage?.setItem(CUSTOM_SOUND_DATA_KEY, dataUrl);
    window.localStorage?.setItem(CUSTOM_SOUND_NAME_KEY, file.name);
  } catch {
    throw new Error('Trình duyệt không đủ bộ nhớ lưu âm thanh này. Hãy chọn file nhỏ hơn.');
  }

  return file.name;
}

function playBuiltInChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [880, 1174.66, 1318.51]; // A5 -> D6 -> E6
  notes.forEach((freq, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + index * 0.14);
    gain.gain.setValueAtTime(0.001, now + index * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.22, now + index * 0.14 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.14 + 0.32);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + index * 0.14);
    osc.stop(now + index * 0.14 + 0.34);
  });
}

const DEFAULT_VOICE_SOUND_URL = '/sounds/ngochicken-new-order.mp3?v=2';

export function playNewOrderChime(): void {
  try {
    const customDataUrl =
      typeof window !== 'undefined' ? window.localStorage?.getItem(CUSTOM_SOUND_DATA_KEY) : null;

    if (customDataUrl && typeof Audio !== 'undefined') {
      const audio = new Audio(customDataUrl);
      void Promise.resolve(audio.play()).catch(() => {
        playBuiltInChime();
      });
    } else if (typeof Audio !== 'undefined') {
      playBuiltInChime();
      const voice = getSharedVoiceAudio() ?? new Audio(DEFAULT_VOICE_SOUND_URL);
      window.setTimeout(() => {
        voice.muted = false;
        voice.currentTime = 0;
        void Promise.resolve(voice.play()).catch(() => {
          // ignore autoplay restriction if audio not unlocked yet
        });
      }, 280);
    } else {
      playBuiltInChime();
    }

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([180, 90, 180]);
    }
  } catch {
    // Ignore audio errors on restricted environments
  }
}

export function getBrowserNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  try {
    if ('serviceWorker' in navigator) {
      await navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function showBrowserOrderNotification(order: Order): void {
  if (
    typeof window === 'undefined' ||
    typeof Notification === 'undefined' ||
    Notification.permission !== 'granted'
  ) {
    return;
  }

  const title = `Ngô Chicken · Có đơn mới (${order.tableName})`;
  const options: NotificationOptions = {
    body: `Mã ${order.orderCode} · ${order.itemCount} món · ${formatVnd(order.totalAmountVnd)}`,
    tag: `order-${order.id}`,
  };

  if ('serviceWorker' in navigator) {
    void navigator.serviceWorker
      .getRegistration()
      .then((reg) => {
        if (reg && typeof reg.showNotification === 'function') {
          return reg.showNotification(title, options);
        }
        new Notification(title, options);
        return undefined;
      })
      .catch(() => {
        try {
          new Notification(title, options);
        } catch {
          // ignore
        }
      });
    return;
  }

  try {
    new Notification(title, options);
  } catch {
    // Ignore when Notification constructor is restricted
  }
}
