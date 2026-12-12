import type { ComponentProps } from "react";
import { cn } from "@/app/lib/utils/cn";

// little pill, the green manager thing
export default function Badge({ className, ...rest }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success",
        className,
      )}
      {...rest}
    />
  );
}
