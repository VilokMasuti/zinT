import { Search, X } from "lucide-react";
import { cn } from "@/app/lib/utils/cn";

type SearchInputProps = {
  value: string;
  onChange: (text: string) => void;
  label: string; // hidden label for screen readers
  className?: string; // width etc. of the wrapper
};

export default function SearchInput({
  value,
  onChange,
  label,
  className,
}: SearchInputProps) {
  return (
    <div className={cn("relative w-full sm:w-72", className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint"
      />
      <input
        type="search"
        aria-label={label}
        placeholder="Search by name, email or role"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "h-9 w-full rounded-md border border-line bg-white pr-9 pl-9 text-sm shadow-xs transition-colors",
          "placeholder:text-faint hover:border-line-strong",
          "focus-visible:border-brand focus-visible:outline-1 focus-visible:outline-offset-0",
          // kill the browsers own x, we have ours
          "[&::-webkit-search-cancel-button]:appearance-none",
        )}
      />
      {value !== "" && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="absolute top-1/2 right-1.5 flex size-6 -translate-y-1/2 items-center justify-center rounded text-faint hover:bg-head hover:text-ink"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
