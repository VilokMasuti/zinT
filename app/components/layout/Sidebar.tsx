import {
  Database,
  GraduationCap,
  Home,
  ListChecks,
  Search,
  Brain,
} from "lucide-react";

// just for looks, not part of the task. hidden on phones so the tables can breathe
export default function Sidebar() {
  return (
    // strip goes full height, icons stick while you scroll
    <aside className="hidden w-[76px] shrink-0 bg-navy md:block">
      <div className="sticky top-0 flex h-screen flex-col items-center gap-6 py-5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-brand text-base font-bold text-white">
          Z
        </div>

        <div
          aria-hidden
          className="flex flex-col items-center gap-5 text-navy-icon"
        >
          <Home className="size-5" />
          <Search className="size-5" />
          <Database className="size-5" />
          <span className="h-px w-8 bg-white/15" />
          <Brain className="size-5" />
          <GraduationCap className="size-5" />
          <ListChecks className="size-5" />
        </div>
      </div>
    </aside>
  );
}
