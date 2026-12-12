"use client";

import { useEffect, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { hasChanges, useAllocation } from "@/app/store/useAllocation";

// all the client only junk lives here so page.tsx can stay a server component
export default function PageShell({ children }: { children: ReactNode }) {
  const load = useAllocation((state) => state.load);
  const changed = useAllocation(hasChanges);
  const hasOpenCells = useAllocation(
    (state) => Object.keys(state.drafts).length > 0,
  );

  // load once on open
  useEffect(() => {
    load();
  }, [load]);

  // bonus: yell before they close the tab with unsaved stuff
  useEffect(() => {
    if (!changed && !hasOpenCells) return;

    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed, hasOpenCells]);

  // os says reduce motion? motion listens
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
