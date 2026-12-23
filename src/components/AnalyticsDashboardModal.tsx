import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  browserPopupRedirectResolver,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  type Timestamp,
} from 'firebase/firestore';
import {
  BarChart3,
  Calendar,
  Clock,
  ExternalLink,
  Eye,
  Globe,
  Lock,
  LogOut,
  Monitor,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  Tablet,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  FIREBASE_PROJECT_ID,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import {
  waitForInitialPageViewTrack,
  type DeviceType,
  type ScreenBucket,
} from '../utils/analyticsTracker';

interface AnalyticsDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface PageViewRecord {
  id: string;
  visitorId: string;
  sessionId: string;
  path: string;
  referrer: string;
  deviceType: DeviceType;
  dateKey: string;
  screenBucket: ScreenBucket;
  createdAt: Date | null;
}

type RangeDays = 7 | 14 | 30;

function formatLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatShortDateLabel(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatVisitTimestamp(date: Date | null, fallbackDateKey: string): string {
  if (!date) return fallbackDateKey;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function buildRecentDateKeys(days: number): string[] {
  const keys: string[] = [];
  const today = new Date();
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    keys.push(formatLocalDateKey(d));
  }
  return keys;
}

export function AnalyticsDashboardModal({ isOpen, onClose }: AnalyticsDashboardModalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authErrorCode, setAuthErrorCode] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [totalAllTimeViews, setTotalAllTimeViews] = useState<number>(0);
  const [records, setRecords] = useState<PageViewRecord[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [rangeDays, setRangeDays] = useState<RangeDays>(14);
  const [hoveredDateKey, setHoveredDateKey] = useState<string | null>(null);

  const isEmbeddedIframe = useMemo(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  }, []);

  const currentHostname =
    typeof window !== 'undefined' ? window.location.hostname : '';

  const standaloneAnalyticsUrl = useMemo(() => {
    if (typeof window === 'undefined') return '#analytics';
    return `${window.location.origin}${window.location.pathname}${window.location.search}#analytics`;
  }, []);

  const isOwner = Boolean(
    user && user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });

    void getRedirectResult(auth, browserPopupRedirectResolver)
      .then((result) => {
        if (result?.user) {
          setUser(result.user);
          setAuthError(null);
          setAuthErrorCode(null);
        }
      })
      .catch((error: unknown) => {
        const code = (error as { code?: string })?.code || '';
        if (code && code !== 'auth/no-auth-event') {
          console.error('Redirect sign-in error:', error);
          setAuthErrorCode(code);
          setAuthError(
            `Google sign-in redirect did not complete (${code}). Please try signing in again.`
          );
        }
      });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const loadAnalytics = useCallback(async () => {
    if (!isOwner) return;
    setIsLoadingData(true);
    setLoadError(null);

    try {
      await waitForInitialPageViewTrack();
      const viewsCollection = collection(db, 'page_views');
      const [recentSnapshot, countResult] = await Promise.all([
        getDocs(query(viewsCollection, orderBy('createdAt', 'desc'), limit(500))),
        getCountFromServer(viewsCollection).catch(() => null),
      ]);

      const parsed: PageViewRecord[] = recentSnapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const rawTs = data.createdAt as Timestamp | undefined;
        return {
          id: docSnap.id,
          visitorId: typeof data.visitorId === 'string' ? data.visitorId : 'unknown',
          sessionId: typeof data.sessionId === 'string' ? data.sessionId : 'unknown',
          path: typeof data.path === 'string' ? data.path : '/',
          referrer: typeof data.referrer === 'string' ? data.referrer : 'direct',
          deviceType:
            data.deviceType === 'mobile' || data.deviceType === 'tablet'
              ? data.deviceType
              : 'desktop',
          dateKey: typeof data.dateKey === 'string' ? data.dateKey : '',
          screenBucket:
            data.screenBucket === 'mobile' ||
            data.screenBucket === 'tablet' ||
            data.screenBucket === 'laptop'
              ? data.screenBucket
              : 'desktop',
          createdAt: rawTs && typeof rawTs.toDate === 'function' ? rawTs.toDate() : null,
        };
      });

      setTotalAllTimeViews(countResult ? countResult.data().count : parsed.length);
      setRecords(parsed);
      setLastUpdated(new Date());
    } catch (error) {
      const errMessage = error instanceof Error ? error.message : String(error);
      try {
        handleFirestoreError(error, OperationType.LIST, 'page_views');
      } catch {
        setLoadError(
          `Unable to load visitor analytics (${errMessage}). Verify your connection and owner permissions, then try refreshing.`
        );
      }
    } finally {
      setIsLoadingData(false);
    }
  }, [isOwner]);

  useEffect(() => {
    if (isOpen && isOwner) {
      void loadAnalytics();
    }
  }, [isOpen, isOwner, loadAnalytics]);

  const formatAuthError = (error: unknown): { code: string; message: string } => {
    const errObj = error as { code?: string; message?: string };
    const code = errObj?.code || 'unknown';
    const rawMsg = errObj?.message || '';

    if (code === 'auth/unauthorized-domain') {
      return {
        code,
        message: `This domain (${currentHostname || 'current domain'}) is not yet on Firebase's Authorized Domains list. Add "${currentHostname}" in Firebase Console -> Authentication -> Settings -> Authorized domains to enable sign-in here.`,
      };
    }
    if (code === 'auth/popup-blocked') {
      return {
        code,
        message:
          'Your browser blocked the Google sign-in popup. Allow popups for this site, or open this page in a full browser tab / use redirect sign-in below.',
      };
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return {
        code,
        message:
          'The sign-in popup closed before finishing. If you are on a phone or preview pane, open the page in a full browser tab and try again.',
      };
    }
    if (code === 'auth/operation-not-supported-in-this-environment' || code === 'auth/web-storage-unsupported') {
      return {
        code,
        message:
          'This embedded browser view restricts sign-in storage or popups. Open Analytics in a full browser tab below to sign in.',
      };
    }
    if (code === 'auth/network-request-failed') {
      return {
        code,
        message: 'Network error while contacting Google Sign-In. Check your internet connection and retry.',
      };
    }
    return {
      code,
      message: `Google sign-in failed (${code})${rawMsg ? `: ${rawMsg}` : ''}`,
    };
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthErrorCode(null);
    setIsSigningIn(true);
    try {
      const credential = await signInWithPopup(
        auth,
        googleProvider,
        browserPopupRedirectResolver
      );
      setUser(credential.user);
      setIsAuthReady(true);
    } catch (error) {
      console.error('Google popup sign-in failed:', error);
      const formatted = formatAuthError(error);
      setAuthErrorCode(formatted.code);
      setAuthError(formatted.message);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleRedirectSignIn = async () => {
    setAuthError(null);
    setAuthErrorCode(null);
    setIsSigningIn(true);
    try {
      try {
        window.sessionStorage.setItem('smps_reopen_analytics', '1');
      } catch {
        // Ignore storage access restrictions
      }
      await signInWithRedirect(auth, googleProvider, browserPopupRedirectResolver);
    } catch (error) {
      console.error('Google redirect sign-in failed:', error);
      const formatted = formatAuthError(error);
      setAuthErrorCode(formatted.code);
      setAuthError(formatted.message);
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    setAuthErrorCode(null);
    setRecords([]);
    setTotalAllTimeViews(0);
    await signOut(auth);
  };

  const metrics = useMemo(() => {
    const todayKey = formatLocalDateKey(new Date());
    const last7Keys = new Set(buildRecentDateKeys(7));
    const uniqueVisitors = new Set<string>();
    const uniqueSessions = new Set<string>();
    const countsByDate = new Map<string, number>();
    const deviceCounts: Record<DeviceType, number> = {
      desktop: 0,
      mobile: 0,
      tablet: 0,
    };
    const referrerCounts = new Map<string, number>();

    let todayViews = 0;
    let last7DaysViews = 0;

    for (const rec of records) {
      uniqueVisitors.add(rec.visitorId);
      uniqueSessions.add(rec.sessionId);

      const dateKey = rec.createdAt ? formatLocalDateKey(rec.createdAt) : rec.dateKey;
      if (dateKey) {
        countsByDate.set(dateKey, (countsByDate.get(dateKey) || 0) + 1);
        if (dateKey === todayKey) todayViews += 1;
        if (last7Keys.has(dateKey)) last7DaysViews += 1;
      }

      deviceCounts[rec.deviceType] += 1;
      const refLabel = rec.referrer || 'direct';
      referrerCounts.set(refLabel, (referrerCounts.get(refLabel) || 0) + 1);
    }

    const chartKeys = buildRecentDateKeys(rangeDays);
    const dailySeries = chartKeys.map((dateKey) => ({
      dateKey,
      label: formatShortDateLabel(dateKey),
      count: countsByDate.get(dateKey) || 0,
      isToday: dateKey === todayKey,
    }));
    const maxDailyCount = Math.max(1, ...dailySeries.map((d) => d.count));

    const totalSample = Math.max(1, records.length);
    const deviceBreakdown = (['mobile', 'desktop', 'tablet'] as DeviceType[]).map((type) => ({
      type,
      count: deviceCounts[type],
      percent: Math.round((deviceCounts[type] / totalSample) * 100),
    }));

    const topReferrers = Array.from(referrerCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([source, count]) => ({
        source: source === 'direct' ? 'Direct / Bookmark' : source,
        count,
        percent: Math.round((count / totalSample) * 100),
      }));

    return {
      todayViews,
      last7DaysViews,
      uniqueVisitorsCount: uniqueVisitors.size,
      uniqueSessionsCount: uniqueSessions.size,
      dailySeries,
      maxDailyCount,
      deviceBreakdown,
      topReferrers,
    };
  }, [records, rangeDays]);

  if (!isOpen) return null;

  const activePoint =
    metrics.dailySeries.find((d) => d.dateKey === hoveredDateKey) ||
    metrics.dailySeries[metrics.dailySeries.length - 1];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#020712]/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="analytics-dashboard-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden bg-gradient-to-b from-[#0A1830] to-[#050E1E] border border-sky-300/20 shadow-[0_28px_90px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-[#22D3EE] via-[#DFC38C] to-[#3B82F6]"
        />

        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-sky-300/15 bg-[#071327]/90">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400/20 via-sky-500/15 to-[#DFC38C]/20 border border-cyan-300/30 flex items-center justify-center text-cyan-300 shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              <BarChart3 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="analytics-dashboard-title"
                className="font-serif text-lg sm:text-xl font-bold text-white truncate"
              >
                Website Traffic Analytics
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Private owner dashboard for SouthernMaineProcessServe.com
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isOwner && (
              <>
                <button
                  type="button"
                  onClick={() => void loadAnalytics()}
                  disabled={isLoadingData}
                  className="gloss-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${isLoadingData ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="gloss-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer"
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close analytics dashboard"
              className="gloss-btn-secondary inline-flex items-center justify-center w-9 h-9 rounded-xl cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {!isAuthReady ? (
            <div className="py-16 flex flex-col items-center justify-center text-slate-300 gap-3">
              <RefreshCw className="w-6 h-6 animate-spin text-cyan-300" aria-hidden="true" />
              <p className="text-sm">Checking owner session...</p>
            </div>
          ) : !user ? (
            <div className="max-w-md mx-auto py-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#DFC38C]/20 to-cyan-400/15 border border-[#DFC38C]/35 text-[#DFC38C] flex items-center justify-center mx-auto mb-4 shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
                <Lock className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-bold text-white">
                Owner Sign-In Required
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Page visits are automatically tracked in the background for every visitor. Sign in
                with the verified site owner Google account ({ADMIN_EMAIL}) to inspect traffic
                counts, daily trends, devices, and referral sources.
              </p>

              {authError && (
                <div className="mt-4 rounded-xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-xs text-rose-100 text-left space-y-2">
                  <p className="leading-relaxed">{authError}</p>
                  {authErrorCode === 'auth/unauthorized-domain' && (
                    <a
                      href={`https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/settings`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 font-semibold underline underline-offset-2"
                    >
                      <span>Open Firebase Authorized Domains Settings</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}

              <div className="mt-6 flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleGoogleSignIn()}
                  disabled={isSigningIn}
                  className="gloss-btn-gold inline-flex items-center justify-center gap-2.5 rounded-xl px-6 py-3 text-sm font-bold disabled:opacity-60 cursor-pointer w-full sm:w-auto"
                >
                  <BarChart3 className="w-4 h-4" aria-hidden="true" />
                  <span>{isSigningIn ? 'Signing in...' : 'Sign in with Google'}</span>
                </button>

                {isEmbeddedIframe && (
                  <a
                    href={standaloneAnalyticsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gloss-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold w-full sm:w-auto"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                    <span>Open in Full Browser Tab to Sign In</span>
                  </a>
                )}

                {!isEmbeddedIframe &&
                  (authErrorCode === 'auth/popup-blocked' ||
                    authErrorCode === 'auth/popup-closed-by-user' ||
                    authErrorCode === 'auth/operation-not-supported-in-this-environment') && (
                    <button
                      type="button"
                      onClick={() => void handleRedirectSignIn()}
                      disabled={isSigningIn}
                      className="gloss-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold cursor-pointer"
                    >
                      <span>Use Full-Page Google Sign-In Instead</span>
                    </button>
                  )}
              </div>

              {isEmbeddedIframe && (
                <p className="mt-4 text-[11px] text-slate-400 leading-relaxed">
                  Tip: Mobile and embedded preview windows sometimes block Google sign-in popups.
                  Tap &ldquo;Open in Full Browser Tab to Sign In&rdquo; above for reliable login.
                </p>
              )}
            </div>
          ) : !isOwner ? (
            <div className="max-w-md mx-auto py-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-amber-300 flex items-center justify-center mx-auto mb-4">
                <ShieldAlert className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-bold text-white">
                Restricted to Site Owner
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                You are currently signed in as{' '}
                <span className="font-semibold text-white">{user.email}</span>. Analytics data is
                locked to the verified owner account ({ADMIN_EMAIL}).
              </p>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="mt-6 gloss-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign Out &amp; Switch Account</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {loadError && (
                <div className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-sm text-rose-100 flex items-center justify-between gap-3">
                  <span>{loadError}</span>
                  <button
                    type="button"
                    onClick={() => void loadAnalytics()}
                    className="gloss-btn-secondary rounded-lg px-3 py-1.5 text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* KPI Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="rounded-xl bg-[#07152B] border border-cyan-300/20 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>All-Time Views</span>
                    <Eye className="w-4 h-4 text-cyan-300" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-2xl sm:text-3xl font-bold text-white tabular-nums">
                    {totalAllTimeViews.toLocaleString()}
                  </p>
                  <p className="mt-1 text-[11px] text-cyan-200/80">Total recorded page loads</p>
                </div>

                <div className="rounded-xl bg-[#07152B] border border-[#DFC38C]/25 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Today&apos;s Views</span>
                    <Calendar className="w-4 h-4 text-[#DFC38C]" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#F3DFA8] tabular-nums">
                    {metrics.todayViews.toLocaleString()}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">Since midnight local time</p>
                </div>

                <div className="rounded-xl bg-[#07152B] border border-sky-300/20 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Last 7 Days</span>
                    <TrendingUp className="w-4 h-4 text-sky-300" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-2xl sm:text-3xl font-bold text-white tabular-nums">
                    {metrics.last7DaysViews.toLocaleString()}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">Rolling 7-day visits</p>
                </div>

                <div className="rounded-xl bg-[#07152B] border border-emerald-300/20 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Unique Visitors</span>
                    <Users className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-2xl sm:text-3xl font-bold text-white tabular-nums">
                    {metrics.uniqueVisitorsCount.toLocaleString()}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
                    {metrics.uniqueSessionsCount.toLocaleString()} sessions (last 500 views)
                  </p>
                </div>
              </div>

              {/* Daily Traffic Bar Chart */}
              <div className="rounded-2xl bg-[#07152B] border border-sky-300/18 p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <h3 className="text-sm font-semibold text-white">Daily Page Views</h3>
                    <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                      {activePoint
                        ? `${activePoint.label}${activePoint.isToday ? ' (Today)' : ''}: ${activePoint.count} ${activePoint.count === 1 ? 'visit' : 'visits'}`
                        : 'Select a day bar to inspect'}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1.5 bg-[#040D1C] p-1 rounded-xl border border-sky-300/15 self-start sm:self-auto">
                    {([7, 14, 30] as RangeDays[]).map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => {
                          setRangeDays(days);
                          setHoveredDateKey(null);
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          rangeDays === days
                            ? 'gloss-btn-primary'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {days}D
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className={`h-44 flex items-end pt-4 pb-2 border-b border-sky-300/15 ${
                    rangeDays === 30 ? 'gap-0.5 sm:gap-1.5' : 'gap-1.5 sm:gap-2'
                  }`}
                >
                  {metrics.dailySeries.map((point) => {
                    const heightPercent =
                      point.count === 0
                        ? 4
                        : Math.max(12, Math.round((point.count / metrics.maxDailyCount) * 100));
                    const isFocused = activePoint?.dateKey === point.dateKey;

                    return (
                      <button
                        key={point.dateKey}
                        type="button"
                        onMouseEnter={() => setHoveredDateKey(point.dateKey)}
                        onFocus={() => setHoveredDateKey(point.dateKey)}
                        onClick={() => setHoveredDateKey(point.dateKey)}
                        aria-label={`${point.label}: ${point.count} views`}
                        className="group flex-1 h-full flex flex-col justify-end items-center gap-1.5 focus:outline-none"
                      >
                        <span
                          className={`text-[10px] tabular-nums transition-opacity ${
                            isFocused || rangeDays <= 14
                              ? 'opacity-100 text-slate-300 font-medium'
                              : 'opacity-0 group-hover:opacity-100 text-slate-300'
                          }`}
                        >
                          {point.count > 0 ? point.count : ''}
                        </span>
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className={`w-full rounded-t-md transition-all duration-200 ${
                            point.isToday
                              ? 'bg-gradient-to-t from-[#B89045] via-[#DFC38C] to-[#FFF1C9] shadow-[0_0_16px_rgba(223,195,140,0.4)]'
                              : point.count > 0
                                ? 'bg-gradient-to-t from-sky-700 via-cyan-500 to-cyan-300 group-hover:brightness-115 shadow-[0_0_12px_rgba(34,211,238,0.2)]'
                                : 'bg-slate-800/70'
                          } ${isFocused ? 'ring-1 ring-white/50' : ''}`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                  <span>{metrics.dailySeries[0]?.label}</span>
                  <span>
                    {metrics.dailySeries[Math.floor(metrics.dailySeries.length / 2)]?.label}
                  </span>
                  <span className="text-[#DFC38C] font-medium">Today</span>
                </div>
              </div>

              {/* Device Breakdown + Top Referrers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Devices */}
                <div className="rounded-2xl bg-[#07152B] border border-sky-300/18 p-4 sm:p-5">
                  <h3 className="text-sm font-semibold text-white mb-4">Visitor Devices</h3>
                  <div className="space-y-3.5">
                    {metrics.deviceBreakdown.map((item) => {
                      const Icon =
                        item.type === 'mobile'
                          ? Smartphone
                          : item.type === 'tablet'
                            ? Tablet
                            : Monitor;
                      const label =
                        item.type === 'mobile'
                          ? 'Mobile Phones'
                          : item.type === 'tablet'
                            ? 'Tablets'
                            : 'Desktop & Laptop';
                      return (
                        <div key={item.type}>
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="inline-flex items-center gap-2 text-slate-200 font-medium">
                              <Icon className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                              {label}
                            </span>
                            <span className="text-slate-300 tabular-nums">
                              {item.count} ({item.percent}%)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-900 overflow-hidden border border-sky-300/10">
                            <div
                              style={{ width: `${item.percent}%` }}
                              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-all duration-300"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Top Traffic Sources */}
                <div className="rounded-2xl bg-[#07152B] border border-sky-300/18 p-4 sm:p-5">
                  <h3 className="text-sm font-semibold text-white mb-4">Top Traffic Sources</h3>
                  {metrics.topReferrers.length === 0 ? (
                    <p className="text-xs text-slate-400">No visits recorded yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {metrics.topReferrers.map((ref) => (
                        <div key={ref.source}>
                          <div className="flex items-center justify-between gap-2 text-xs mb-1">
                            <span className="inline-flex items-center gap-2 text-slate-200 font-medium truncate">
                              <Globe
                                className="w-3.5 h-3.5 text-[#DFC38C] shrink-0"
                                aria-hidden="true"
                              />
                              <span className="truncate">{ref.source}</span>
                            </span>
                            <span className="text-slate-300 tabular-nums shrink-0">
                              {ref.count} ({ref.percent}%)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-900 overflow-hidden border border-sky-300/10">
                            <div
                              style={{ width: `${ref.percent}%` }}
                              className="h-full rounded-full bg-gradient-to-r from-[#B89045] to-[#DFC38C] transition-all duration-300"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Visits Log */}
              <div className="rounded-2xl bg-[#07152B] border border-sky-300/18 overflow-hidden">
                <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-sky-300/15">
                  <h3 className="text-sm font-semibold text-white">Recent Visits</h3>
                  {lastUpdated && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 tabular-nums">
                      <Clock className="w-3 h-3 text-cyan-300" aria-hidden="true" />
                      Updated {lastUpdated.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </span>
                  )}
                </div>

                {records.length === 0 ? (
                  <p className="p-5 text-xs text-slate-400">
                    {isLoadingData ? 'Loading recent visits...' : 'No page visits recorded yet.'}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#050E1E] text-slate-400 border-b border-sky-300/10">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold">Date &amp; Time</th>
                          <th className="px-4 py-2.5 font-semibold">Device</th>
                          <th className="px-4 py-2.5 font-semibold">Source</th>
                          <th className="px-4 py-2.5 font-semibold">Landing Path</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-sky-300/10 text-slate-200">
                        {records.slice(0, 25).map((visit) => (
                          <tr key={visit.id} className="hover:bg-sky-400/5 transition-colors">
                            <td className="px-4 py-2.5 whitespace-nowrap tabular-nums text-slate-300">
                              {formatVisitTimestamp(visit.createdAt, visit.dateKey)}
                            </td>
                            <td className="px-4 py-2.5 whitespace-nowrap capitalize">
                              {visit.deviceType}
                            </td>
                            <td className="px-4 py-2.5 max-w-[180px] truncate text-sky-200">
                              {visit.referrer === 'direct' ? 'Direct / Bookmark' : visit.referrer}
                            </td>
                            <td className="px-4 py-2.5 max-w-[220px] truncate text-slate-400 font-mono text-[11px]">
                              {visit.path}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
