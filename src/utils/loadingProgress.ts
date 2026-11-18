type Listener = () => void;

export interface LoadingProgressSnapshot {
  activeRequests: number;
  routeTransitionActive: boolean;
  isBusy: boolean;
  revision: number;
}

const listeners = new Set<Listener>();

let activeRequests = 0;
let routeTransitionActive = false;
let requestDebouncedActive = false;
let revision = 0;

let routeTimer: ReturnType<typeof setTimeout> | null = null;
let requestDebounceTimer: ReturnType<typeof setTimeout> | null = null;
let safetyTimer: ReturnType<typeof setTimeout> | null = null;

let cachedSnapshot: LoadingProgressSnapshot = {
  activeRequests: 0,
  routeTransitionActive: false,
  isBusy: false,
  revision: 0,
};

function updateSnapshot() {
  const isBusy = routeTransitionActive || (activeRequests > 0 && requestDebouncedActive);
  cachedSnapshot = {
    activeRequests,
    routeTransitionActive,
    isBusy,
    revision,
  };
}

function notify() {
  updateSnapshot();
  listeners.forEach((listener) => listener());
}

function scheduleSafetyReset() {
  if (safetyTimer) clearTimeout(safetyTimer);
  safetyTimer = setTimeout(() => {
    routeTransitionActive = false;
    activeRequests = 0;
    requestDebouncedActive = false;
    revision += 1;
    notify();
  }, 12000);
}

function clearSafetyResetIfIdle() {
  if (!routeTransitionActive && activeRequests === 0 && safetyTimer) {
    clearTimeout(safetyTimer);
    safetyTimer = null;
  }
}

export function subscribeLoadingProgress(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getLoadingProgressSnapshot(): LoadingProgressSnapshot {
  return cachedSnapshot;
}

/**
 * Activates the top progress bar immediately for a route transition and keeps it
 * alive long enough for exit/enter animations + initial page fetches to start.
 */
export function triggerRouteTransition(graceMs = 380): void {
  if (routeTimer) clearTimeout(routeTimer);
  routeTransitionActive = true;
  if (activeRequests > 0) {
    requestDebouncedActive = true;
  }
  revision += 1;
  notify();
  scheduleSafetyReset();

  routeTimer = setTimeout(() => {
    routeTimer = null;
    routeTransitionActive = false;
    clearSafetyResetIfIdle();
    notify();
  }, graceMs);
}

export function beginApiRequest(): void {
  activeRequests += 1;

  if (routeTransitionActive || requestDebouncedActive) {
    notify();
    scheduleSafetyReset();
    return;
  }

  if (requestDebounceTimer) clearTimeout(requestDebounceTimer);
  requestDebounceTimer = setTimeout(() => {
    requestDebounceTimer = null;
    if (activeRequests > 0) {
      requestDebouncedActive = true;
      revision += 1;
      notify();
      scheduleSafetyReset();
    }
  }, 90);
}

export function endApiRequest(): void {
  activeRequests = Math.max(0, activeRequests - 1);

  if (activeRequests === 0) {
    if (requestDebounceTimer) {
      clearTimeout(requestDebounceTimer);
      requestDebounceTimer = null;
    }
    requestDebouncedActive = false;
    clearSafetyResetIfIdle();
  }

  notify();
}
