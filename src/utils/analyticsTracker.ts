import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

export type DeviceType = 'desktop' | 'mobile' | 'tablet';
export type ScreenBucket = 'mobile' | 'tablet' | 'laptop' | 'desktop';

const VISITOR_STORAGE_KEY = 'smps_visitor_id_v1';
const SESSION_STORAGE_KEY = 'smps_session_id_v1';

let initialTrackPromise: Promise<void> | null = null;

function generateSafeId(prefix: string): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${hex}`;
}

function getOrCreateStorageId(storage: Storage | null, key: string, prefix: string): string {
  try {
    if (storage) {
      const existing = storage.getItem(key);
      if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
        return existing;
      }
      const created = generateSafeId(prefix);
      storage.setItem(key, created);
      return created;
    }
  } catch {
    // Private browsing or blocked storage — fall back to ephemeral ID
  }
  return generateSafeId(prefix);
}

function detectDeviceType(): DeviceType {
  if (typeof window === 'undefined') return 'desktop';
  const ua = (navigator.userAgent || '').toLowerCase();
  const width = window.innerWidth || 1280;

  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    return 'tablet';
  }
  if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua) || width < 640) {
    return 'mobile';
  }
  if (width < 1024) {
    return 'tablet';
  }
  return 'desktop';
}

function detectScreenBucket(): ScreenBucket {
  if (typeof window === 'undefined') return 'desktop';
  const width = window.innerWidth || 1280;
  if (width < 640) return 'mobile';
  if (width < 1024) return 'tablet';
  if (width < 1440) return 'laptop';
  return 'desktop';
}

function getSanitizedReferrer(): string {
  if (typeof document === 'undefined' || !document.referrer) {
    return 'direct';
  }
  try {
    const parsed = new URL(document.referrer);
    const host = parsed.hostname.replace(/^www\./i, '').trim().toLowerCase();
    if (!host) return 'direct';
    if (typeof window !== 'undefined' && host === window.location.hostname.replace(/^www\./i, '').toLowerCase()) {
      return 'direct';
    }
    return host.slice(0, 120);
  } catch {
    return 'direct';
  }
}

function getSanitizedPath(): string {
  if (typeof window === 'undefined') return '/';
  const pathname = window.location.pathname || '/';
  const hash = window.location.hash && window.location.hash !== '#analytics' ? window.location.hash : '';
  const combined = `${pathname}${hash}`.trim() || '/';
  return combined.slice(0, 200);
}

function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Records a single anonymous, zero-PII webpage visit to Firestore.
 * Runs silently in the background once per page load so public visitors
 * never experience friction or errors.
 */
export function trackPageView(): Promise<void> {
  if (initialTrackPromise) {
    return initialTrackPromise;
  }
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }

  initialTrackPromise = (async () => {
    // Skip obvious headless crawler/bot agents
    const ua = (navigator.userAgent || '').toLowerCase();
    if (/bot|crawler|spider|headlesschrome|lighthouse/i.test(ua)) {
      return;
    }

    const viewId = generateSafeId('pv');
    const visitorId = getOrCreateStorageId(
      typeof window.localStorage !== 'undefined' ? window.localStorage : null,
      VISITOR_STORAGE_KEY,
      'vis'
    );
    const sessionId = getOrCreateStorageId(
      typeof window.sessionStorage !== 'undefined' ? window.sessionStorage : null,
      SESSION_STORAGE_KEY,
      'ses'
    );

    const payload = {
      visitorId,
      sessionId,
      path: getSanitizedPath(),
      referrer: getSanitizedReferrer(),
      deviceType: detectDeviceType(),
      dateKey: getLocalDateKey(),
      screenBucket: detectScreenBucket(),
      createdAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'page_views', viewId), payload);
    } catch (error) {
      // Public visitors should never see analytics storage failures on the main site.
      console.warn('Page view logging skipped:', error instanceof Error ? error.message : String(error));
    }
  })();

  return initialTrackPromise;
}

export async function waitForInitialPageViewTrack(): Promise<void> {
  if (initialTrackPromise) {
    await initialTrackPromise;
  }
}
