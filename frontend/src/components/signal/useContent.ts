"use client";

import { useEffect, useState } from "react";

// Render the verified snapshot on the server, then pick up edits from the admin portal.
export function useContent<T>(section: string) {
  const [data, setData] = useState<T>();
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/" + section, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((value) => {
        if (value?.success && !controller.signal.aborted) setData(value);
      })
      .catch(() => {
        /* Keep server-rendered content if the CMS is unavailable. */
      });
    return () => controller.abort();
  }, [section]);
  return data;
}
