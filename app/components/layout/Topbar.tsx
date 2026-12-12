import { Bell, ChevronDown, Wallet } from "lucide-react";

// just for looks, not part of the task
export default function Topbar() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-line bg-white px-4 sm:px-6">
      <h1 className="text-base font-semibold text-ink">
        Profile &amp; Settings
      </h1>

      <div aria-hidden className="flex items-center gap-4 text-muted">
        <Wallet className="size-5" />
        <span className="relative">
          <Bell className="size-5" />
          <span className="absolute -top-0.5 right-0 size-2 rounded-full bg-danger ring-2 ring-white" />
        </span>
        <span className="h-6 w-px bg-line" />
        <span className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-full bg-brand-soft text-[10px] font-semibold text-brand-hover">
            AM
          </span>
          <span className="hidden text-sm font-semibold text-ink sm:inline">
            Aarav Mehta
          </span>
          <ChevronDown className="size-4" />
        </span>
      </div>
    </header>
  );
}
