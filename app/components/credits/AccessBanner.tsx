"use client";

import { Info } from "lucide-react";
import { useAllocation } from "@/app/store/useAllocation";
import Toggle from "@/app/components/ui/Toggle";

// can members dip into the unallocated pool once theirs runs out?
// link and toggle do the same thing, figma wanted both
export default function AccessBanner() {
  const accessOn = useAllocation((state) => state.unallocatedAccess);
  const toggleAccess = useAllocation((state) => state.toggleAccess);

  let text =
    "No one can use unallocated credits. Each member is limited to their own allocation.";
  let linkText = "Change to whole team access";
  if (accessOn) {
    text =
      "Unallocated credits can be used by anyone in the team after they exhaust their allocated credits.";
    linkText = "Change to only Manager Access";
  }

  return (
    <div className="mt-4 flex items-start gap-3 rounded-lg bg-brand-soft px-4 py-3 sm:items-center">
      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-white sm:mt-0">
        <Info className="size-3" />
      </span>
      <p className="flex-1 text-sm" data-testid="access-text">
        {text}{" "}
        <button
          type="button"
          onClick={toggleAccess}
          className="inline text-left font-medium text-brand-hover underline underline-offset-2 hover:text-navy"
        >
          {linkText}
        </button>
      </p>
      <Toggle
        checked={accessOn}
        onChange={toggleAccess}
        label="Let anyone use unallocated credits"
      />
    </div>
  );
}
