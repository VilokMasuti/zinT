"use client";

import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Info } from "lucide-react";
import { cn } from "@/app/lib/utils/cn";

type TooltipProps = {
  id: string; // the trigger points at this with aria-describedby={id}
  text: string;
  children: ReactNode; // the trigger; it must contain something focusable
  side?: "top" | "bottom";
  align?: "left" | "right"; // "right" = grows leftwards, for the last columns
  className?: string;
};

// hover waits 200ms so it doesnt flash when you just pass by. keyboard focus shows it right away
export default function Tooltip({
  id,
  text,
  children,
  side = "bottom",
  align = "left",
  className,
}: TooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function show(delay: number) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setIsOpen(true), delay);
  }
  function hide() {
    clearTimeout(timer.current);
    setIsOpen(false);
  }

  return (
    <span
      className={cn("relative inline-flex", className)}
      onMouseEnter={() => show(200)}
      onMouseLeave={hide}
      onFocus={() => show(0)}
      onBlur={hide}
    >
      {children}
      <span
        id={id}
        // screen readers read this one, the bubble is just for eyes
        className="sr-only"
      >
        {text}
      </span>
      <AnimatePresence>
        {isOpen && (
          <motion.span
            aria-hidden
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
            className={cn(
              "pointer-events-none absolute z-30 w-56 rounded-lg border border-line bg-white px-3 py-2",
              "text-left text-xs leading-relaxed font-normal whitespace-normal text-ink normal-case shadow-pop",
              side === "bottom" ? "top-full mt-2" : "bottom-full mb-2",
              align === "left"
                ? "left-0 origin-top-left"
                : "right-0 origin-top-right",
            )}
          >
            {text}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

type InfoTooltipProps = {
  id: string;
  text: string;
  label: string; // name of the ⓘ button
  side?: "top" | "bottom";
};

// the i icon version. p-2 -m-2 = bigger tap area, layout doesnt move
export function InfoTooltip({ id, text, label, side }: InfoTooltipProps) {
  return (
    <Tooltip id={id} text={text} side={side}>
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        className="-m-2 inline-flex p-2 align-middle text-faint transition-colors hover:text-muted"
      >
        <Info className="size-3.5" />
      </button>
    </Tooltip>
  );
}
