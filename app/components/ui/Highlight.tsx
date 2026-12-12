import { highlightText } from "@/app/lib/search/searchMatch";
import { cn } from "@/app/lib/utils/cn";

type HighlightProps = {
  text: string;
  query: string;
  className?: string; // style the whole text, e.g. "font-semibold" for a name
  markClassName?: string; // style only the matched part
};

// before / match / after, match gets a <mark>
// outer span or flex parents split the name into weird gapped pieces
export default function Highlight({
  text,
  query,
  className,
  markClassName,
}: HighlightProps) {
  const parts = highlightText(text, query);

  return (
    <span className={className}>
      {parts.map((part, index) =>
        part.isMatch ? (
          <mark
            key={index}
            className={cn("rounded-sm bg-mark text-inherit", markClassName)}
          >
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </span>
  );
}
