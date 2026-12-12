"use client";

import { motion } from "motion/react";
import { cn } from "@/app/lib/utils/cn";

type SkeletonRowsProps = {
  rows: number;
  columns: number;
  className?: string; // the table's grid + padding, so bars sit under the real columns
};

// grey bars while loading. rows fade one after another so it flows
// widths vary or it looks like a spreadsheet from hell
export default function SkeletonRows({
  rows,
  columns,
  className,
}: SkeletonRowsProps) {
  return (
    <div aria-hidden data-testid="skeleton">
      {Array.from({ length: rows }, (_, row) => (
        <motion.div
          key={row}
          className={cn(
            "grid items-center gap-2 py-4",
            row > 0 && "row-line",
            className,
          )}
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{
            duration: 1.6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: row * 0.1,
          }}
        >
          {Array.from({ length: columns }, (_, col) => (
            <div
              key={col}
              className="h-3 rounded-full bg-line"
              // fake random width 45-90%, same every render
              style={{ width: `${45 + ((row * 37 + col * 23) % 46)}%` }}
            />
          ))}
        </motion.div>
      ))}
    </div>
  );
}
