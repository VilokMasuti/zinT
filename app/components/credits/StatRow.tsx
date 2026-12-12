import type { ReactNode } from "react";
import { CREDIT_TYPES, type CreditType } from "@/app/types";
import { cn } from "@/app/lib/utils/cn";

type StatRowProps = {
  label: ReactNode; // text, or text + an info icon
  values: Record<CreditType, number>; // one number per credit column
  valueClassName?: string; // colour / weight of the numbers
  redWhenNegative?: boolean; // Unallocated turns red below 0
  className?: string;
};

// read only row, label + 6 numbers. top 3 and bottom 2 all use this
export default function StatRow({
  label,
  values,
  valueClassName,
  redWhenNegative = false,
  className,
}: StatRowProps) {
  return (
    <div
      className={cn(
        "credit-grid row-line min-h-13 bg-white py-2 text-sm",
        className,
      )}
    >
      <span className="sticky-name flex items-center">{label}</span>
      {CREDIT_TYPES.map((type) => (
        <span
          key={type}
          className={cn(
            "num",
            valueClassName,
            redWhenNegative && values[type] < 0 && "font-semibold text-danger",
          )}
        >
          {values[type]}
        </span>
      ))}
    </div>
  );
}
