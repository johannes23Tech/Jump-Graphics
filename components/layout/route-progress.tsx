"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Thin mustard-gold progress bar shown while a client-side route transition
 * is in flight. Purely presentational and does not block navigation.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const previousPathRef = useRef<string | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const clearTimers = () => {
      for (const timer of timersRef.current) {
        window.clearTimeout(timer);
      }
      timersRef.current = [];
    };

    const setBar = (scale: number, active: boolean) => {
      bar.dataset.active = active ? "true" : "false";
      bar.style.transform = `scaleX(${scale})`;
    };

    const finish = () => {
      if (!activeRef.current) return;
      activeRef.current = false;
      clearTimers();
      setBar(1, true);
      timersRef.current.push(
        window.setTimeout(() => {
          setBar(0, false);
        }, 280),
      );
    };

    const start = () => {
      if (activeRef.current) return;
      activeRef.current = true;
      clearTimers();
      setBar(0.08, true);
      timersRef.current.push(
        window.setTimeout(() => {
          if (activeRef.current) setBar(0.55, true);
        }, 150),
      );
      timersRef.current.push(
        window.setTimeout(() => {
          if (activeRef.current) setBar(0.82, true);
        }, 500),
      );
      // Safety net so a cancelled navigation never leaves the bar stuck.
      timersRef.current.push(
        window.setTimeout(() => {
          if (activeRef.current) {
            activeRef.current = false;
            setBar(1, true);
            timersRef.current.push(
              window.setTimeout(() => setBar(0, false), 260),
            );
          }
        }, 8000),
      );
    };

    if (previousPathRef.current !== null && previousPathRef.current !== pathname) {
      finish();
    }
    previousPathRef.current = pathname;

    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target as Element | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;

      const current = window.location.pathname + window.location.search;
      const next = url.pathname + url.search;
      if (current === next) return;

      start();
    };

    document.addEventListener("click", handleClick, true);
    window.addEventListener("popstate", start);

    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("popstate", start);
    };
  }, [pathname]);

  useEffect(() => {
    return () => {
      for (const timer of timersRef.current) {
        window.clearTimeout(timer);
      }
    };
  }, []);

  return <div ref={barRef} className="route-progress" aria-hidden="true" />;
}
