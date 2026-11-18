import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import {
  getLoadingProgressSnapshot,
  subscribeLoadingProgress,
  triggerRouteTransition,
} from '@/utils/loadingProgress';

/**
 * Top-of-screen loading progress bar that responds immediately to route
 * transitions and stays active while initial or filtered API fetches complete.
 */
export const TopProgressBar: React.FC = () => {
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const snapshot = useSyncExternalStore(
    subscribeLoadingProgress,
    getLoadingProgressSnapshot,
    getLoadingProgressSnapshot
  );

  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);

  const isFirstMountRef = useRef(true);
  const prevPathRef = useRef(location.pathname);
  const prevSearchRef = useRef(location.search);
  const lastRevisionRef = useRef(snapshot.revision);

  const trickleTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (trickleTimerRef.current) {
      clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (completeTimerRef.current) {
      clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };

  // Trigger immediately on route pathname or search param changes
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }

    const pathChanged = prevPathRef.current !== location.pathname;
    const searchChanged = prevSearchRef.current !== location.search;

    if (pathChanged) {
      prevPathRef.current = location.pathname;
      prevSearchRef.current = location.search;
      triggerRouteTransition(380);
    } else if (searchChanged) {
      prevSearchRef.current = location.search;
      triggerRouteTransition(240);
    }
  }, [location.pathname, location.search]);

  // Pre-emptively activate on internal link clicks for sub-frame responsiveness
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }

      try {
        const url = new URL(anchor.href, window.location.origin);
        if (url.origin !== window.location.origin) return;
        if (url.pathname !== window.location.pathname || url.search !== window.location.search) {
          triggerRouteTransition(url.pathname !== window.location.pathname ? 380 : 240);
        }
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener('click', handleDocumentClick, true);
    return () => document.removeEventListener('click', handleDocumentClick, true);
  }, []);

  // Drive progress percentage and completion lifecycle from snapshot.isBusy & revision
  useEffect(() => {
    if (snapshot.isBusy) {
      const isNewCycle = lastRevisionRef.current !== snapshot.revision;
      lastRevisionRef.current = snapshot.revision;

      clearTimers();
      setFadingOut(false);
      setVisible(true);
      setProgress((prev) => (isNewCycle || prev === 0 || prev >= 100 ? 18 : prev));

      trickleTimerRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 92) return 92;
          const step =
            prev < 35 ? 9 : prev < 55 ? 5 : prev < 75 ? 2.5 : prev < 85 ? 1.2 : 0.5;
          return Math.min(92, Number((prev + step).toFixed(1)));
        });
      }, 150);
    } else if (visible) {
      if (trickleTimerRef.current) {
        clearInterval(trickleTimerRef.current);
        trickleTimerRef.current = null;
      }

      setProgress(100);

      completeTimerRef.current = setTimeout(() => {
        setFadingOut(true);
        hideTimerRef.current = setTimeout(() => {
          setVisible(false);
          setFadingOut(false);
          setProgress(0);
        }, reduceMotion ? 60 : 220);
      }, reduceMotion ? 60 : 180);
    }

    return () => {
      if (trickleTimerRef.current) {
        clearInterval(trickleTimerRef.current);
        trickleTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshot.isBusy, snapshot.revision, reduceMotion]);

  useEffect(() => () => clearTimers(), []);

  if (!visible) return null;

  return (
    <div
      role="progressbar"
      aria-label="Page loading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      className={`fixed top-0 left-0 right-0 z-[9999] h-[3px] pointer-events-none overflow-hidden transition-opacity ${
        reduceMotion ? 'duration-75' : 'duration-200'
      } ${fadingOut ? 'opacity-0' : 'opacity-100'}`}
    >
      <div
        className={`relative w-full h-full bg-gradient-to-r from-[#1B395F] via-[#54B5BB] to-[#2DD4BF] dark:from-[#38BDF8] dark:via-[#54B5BB] dark:to-[#2DD4BF] shadow-[0_0_10px_rgba(84,181,187,0.65)] will-change-transform ${
          reduceMotion ? 'transition-none' : 'transition-transform duration-200 ease-out'
        }`}
        style={{
          transform: `translate3d(${progress - 100}%, 0, 0)`,
        }}
      >
        {!reduceMotion && (
          <span
            aria-hidden="true"
            className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-r from-transparent via-white/75 to-white opacity-80"
          />
        )}
      </div>
    </div>
  );
};

export default TopProgressBar;
