"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Persisted action statuses (MongoDB via /api/actions/:kind).
 * Optimistic local updates; if the DB is offline everything still works
 * in-memory for the session.
 */
export function useActions(kind: "incident" | "task") {
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [persisted, setPersisted] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`/api/actions/${kind}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        if (alive && d.ok) {
          setStatuses(d.statuses ?? {});
          setPersisted(true);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [kind]);

  const setStatus = useCallback(
    (refId: string, status: string) => {
      setStatuses((s) => ({ ...s, [refId]: status }));
      // fire-and-forget persist; UI is already updated optimistically
      fetch(`/api/actions/${kind}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ refId, status }),
      }).catch(() => {});
    },
    [kind]
  );

  return { statuses, setStatus, persisted };
}
