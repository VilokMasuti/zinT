"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EllipsisVertical } from "lucide-react";
import { useAllocation } from "@/app/store/useAllocation";
import { cn } from "@/app/lib/utils/cn";

type RowMenuProps = {
  memberId: string;
  memberName: string;
};

const itemClass =
  "w-full rounded-md px-3 py-2 text-left text-sm outline-none hover:bg-head focus-visible:bg-head";

export default function RowMenu({ memberId, memberName }: RowMenuProps) {
  // open/closed is throwaway ui, no need for the store
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const resetMember = useAllocation((state) => state.resetMember);
  const removeMember = useAllocation((state) => state.removeMember);

  function close() {
    setIsOpen(false);
    buttonRef.current?.focus(); // focus back to the dots
  }

  // click outside = close
  useEffect(() => {
    if (!isOpen) return;

    function handleMouseDown(event: MouseEvent) {
      const clickedInside = wrapperRef.current?.contains(event.target as Node);
      if (!clickedInside) setIsOpen(false);
    }
    document.addEventListener("mousedown", handleMouseDown);
    return () => document.removeEventListener("mousedown", handleMouseDown);
  }, [isOpen]);

  // focus the first item so keyboard folks can go straight in
  useEffect(() => {
    if (isOpen) menuRef.current?.querySelector("button")?.focus();
  }, [isOpen]);

  // arrows move, escape gets you out
  function handleMenuKey(event: KeyboardEvent) {
    const items = Array.from(menuRef.current?.querySelectorAll("button") ?? []);
    const current = items.indexOf(document.activeElement as HTMLButtonElement);

    if (event.key === "Escape") close();
    if (event.key === "ArrowDown") items[(current + 1) % items.length]?.focus();
    if (event.key === "ArrowUp")
      items[(current - 1 + items.length) % items.length]?.focus();
  }

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Actions for ${memberName}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "inline-flex size-10 items-center justify-center rounded-md text-muted transition-colors hover:bg-head hover:text-ink sm:size-8",
          isOpen && "bg-head text-ink",
        )}
      >
        <EllipsisVertical className="size-4" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={menuRef}
            role="menu"
            aria-label={`Actions for ${memberName}`}
            onKeyDown={handleMenuKey}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.1 } }}
            transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
            style={{ transformOrigin: "top right" }} // grows out of the dots
            className="absolute top-full right-0 z-30 mt-1 w-52 rounded-lg border border-line bg-white p-1 shadow-pop"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                resetMember(memberId);
                close();
              }}
              className={itemClass}
            >
              Reset allocation
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                removeMember(memberId);
                close();
              }}
              className={cn(itemClass, "text-danger")}
            >
              Remove from allocation
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
