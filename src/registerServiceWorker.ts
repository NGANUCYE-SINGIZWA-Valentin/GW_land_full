/**
 * Service Worker registration utility for GW Land PWA.
 * Only activated in production environments to avoid intercepting
 * dynamic Vite HMR streams and dev server asset pipelines.
 */
export function registerServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  const isDev =
    import.meta.env.DEV ||
    window.location.hostname === 'localhost' ||
    window.location.hostname.includes('ais-dev');

  if (isDev) {
    // In dev / preview: actively unregister any stale service workers that hijack Vite requests
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => {
        for (const registration of registrations) {
          registration.unregister().then(() => {
            console.log('[PWA] Unregistered dev service worker:', registration.scope);
          });
        }
      })
      .catch(() => {});

    // Clean any development caches
    if ('caches' in window) {
      caches.keys().then((keys) => {
        for (const key of keys) {
          if (key.startsWith('gw-')) {
            caches.delete(key);
          }
        }
      }).catch(() => {});
    }
    return;
  }

  // Production registration
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        console.log('[PWA] ServiceWorker registered with scope:', registration.scope);
      })
      .catch((error) => {
        console.warn('[PWA] ServiceWorker registration skipped:', error);
      });
  });
}
