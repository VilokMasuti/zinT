"use client";

import { useAllocation } from "@/app/store/useAllocation";
import Button from "./Button";

// api blew up. try ?fail=1 to see it
export default function ErrorBox() {
  const error = useAllocation((state) => state.error);
  const load = useAllocation((state) => state.load);

  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 px-4 py-10 text-center"
    >
      <p className="text-sm text-ink">{error ?? "Couldn't load your team."}</p>
      <Button onClick={load}>Retry</Button>
    </div>
  );
}
