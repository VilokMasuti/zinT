import type { ComponentProps } from "react";
import { cn } from "@/app/lib/utils/cn";

// white box both sections sit in
export default function Card({
  className,
  ...rest
}: ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "rounded-xl border border-line bg-white p-4 shadow-card sm:p-6",
        className,
      )}
      {...rest}
    />
  );
}
