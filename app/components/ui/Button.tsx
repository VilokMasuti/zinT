"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import { cn } from "@/app/lib/utils/cn";

type Variant = "primary" | "soft" | "outline" | "ghost";
type Size = "md" | "lg";

// normal button props + motion ones
type ButtonProps = HTMLMotionProps<"button"> & {
  variant?: Variant;
  size?: Size;
};

const variants: Record<Variant, string> = {
  primary: "bg-brand text-white shadow-xs hover:not-disabled:bg-brand-hover",
  soft: "bg-brand-soft text-ink hover:not-disabled:bg-brand-soft-hover",
  outline:
    "border border-line bg-white text-ink shadow-xs hover:not-disabled:bg-page",
  ghost: "text-muted hover:not-disabled:bg-head hover:not-disabled:text-ink",
};

const sizes: Record<Size, string> = {
  md: "h-9 px-4",
  lg: "h-10 px-6",
};

// one button for everything. className tweaks a single use
export default function Button({
  variant = "outline",
  size = "md",
  type = "button",
  className,
  ...rest
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      // tiny squish on press so it feels clicked
      whileTap={rest.disabled ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    />
  );
}
