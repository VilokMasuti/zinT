"use client";

import { motion } from "motion/react";
import { cn } from "@/app/lib/utils/cn";

type ToggleProps = {
  checked: boolean;
  onChange: () => void;
  label: string; // read out by screen readers, e.g. "Team credit allocation"
  className?: string;
};

// on/off switch. knob slides on a soft spring
export default function Toggle({
  checked,
  onChange,
  label,
  className,
}: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "inline-flex h-5 w-9 shrink-0 items-center rounded-full px-0.5 transition-colors",
        checked ? "bg-brand" : "bg-track",
        className,
      )}
    >
      <motion.span
        className="size-4 rounded-full bg-white shadow-xs"
        initial={false}
        animate={{ x: checked ? 16 : 0 }}
        transition={{ type: "spring", duration: 0.3, bounce: 0.15 }}
      />
    </button>
  );
}
