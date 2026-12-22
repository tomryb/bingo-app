import { useEffect } from "react";

export function useScreenWakeLock(enabled: boolean) {
  useEffect(() => {
    if (!enabled || !("wakeLock" in navigator)) return;

    let lock: WakeLockSentinel | null = null;
    let disposed = false;

    const acquire = async () => {
      if (disposed || document.visibilityState !== "visible" || lock !== null)
        return;
      try {
        const nextLock = await navigator.wakeLock.request("screen");
        if (disposed) {
          await nextLock.release();
          return;
        }
        lock = nextLock;
        nextLock.addEventListener("release", () => {
          if (lock === nextLock) lock = null;
        });
      } catch (error) {
        console.warn("Could not keep the screen awake", error);
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void acquire();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    void acquire();
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      void lock?.release();
    };
  }, [enabled]);
}
