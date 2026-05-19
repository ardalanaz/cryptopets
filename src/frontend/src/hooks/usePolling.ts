import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

const DEFAULT_INTERVAL_MS = 5000;

export interface UsePollingOptions {
  queryKeys: string[][];
  intervalMs?: number;
  enabled?: boolean;
}

export function usePolling({
  queryKeys,
  intervalMs = DEFAULT_INTERVAL_MS,
  enabled = true,
}: UsePollingOptions): void {
  const qc = useQueryClient();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!enabled) return;

    intervalRef.current = setInterval(() => {
      for (const key of queryKeys) {
        qc.invalidateQueries({ queryKey: key });
      }
    }, intervalMs);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [enabled, intervalMs, qc, queryKeys]);
}

/** Convenience: poll the core game data keys every 5 seconds */
export function useGamePolling(enabled = true): void {
  usePolling({
    queryKeys: [["myPet"], ["ecosystemStats"], ["transactionLogs"], ["wallet"]],
    intervalMs: DEFAULT_INTERVAL_MS,
    enabled,
  });
}
