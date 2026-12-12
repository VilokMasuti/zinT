"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CircleCheck, Info } from "lucide-react";
import { useAllocation } from "@/app/store/useAllocation";

// bottom message, goes away by itself after 2.5s
// motion cause css cant animate something react already deleted
export default function Toast() {
  const toast = useAllocation((state) => state.toast);
  const closeToast = useAllocation((state) => state.closeToast);

  useEffect(() => {
    if (toast === null) return;
    const timer = setTimeout(closeToast, 2500);
    // new message = fresh timer
    return () => clearTimeout(timer);
  }, [toast, closeToast]);

  const isSuccess = toast === "Changes saved.";

  return (
    // always mounted or screen readers miss the message
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
    >
      <AnimatePresence>
        {toast !== null && (
          <motion.div
            role="status"
            initial={{ opacity: 0, transform: "translateY(12px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)" }}
            exit={{
              opacity: 0,
              transform: "translateY(8px)",
              transition: { duration: 0.15 },
            }}
            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
            className="pointer-events-auto flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-sm text-ink shadow-pop"
          >
            {isSuccess ? (
              <CircleCheck aria-hidden className="size-4 text-success" />
            ) : (
              <Info aria-hidden className="size-4 text-brand" />
            )}
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
