import Highlight from "@/app/components/ui/Highlight";
import { CREDIT_TYPES, type CreditType, type Member } from "@/app/types";
import { Crown } from "lucide-react";
import CreditCell from "./CreditCell";
import RowMenu from "./RowMenu";

type MemberRowProps = {
  member: Member;
  query: string;
  unallocatedByType: Record<CreditType, number>;
};

export default function MemberRow({
  member,
  query,
  unallocatedByType,
}: MemberRowProps) {
  return (
    <div
      data-testid="credit-row"
      className="credit-grid row-line items-start bg-white py-3.5"
    >
      <div className="sticky-name min-w-0 pt-1.5">
        <p className="flex items-center gap-1.5 text-sm">
          <Highlight
            text={member.name}
            query={query}
            className="truncate font-medium text-navy"
          />
          {member.isManager && (
            <Crown
              aria-label="Manager"
              className="size-4 shrink-0 text-brand"
            />
          )}
        </p>
        <Highlight
          text={member.email}
          query={query}
          className="block truncate text-sm text-brand"
        />
      </div>

      {CREDIT_TYPES.map((type) => (
        <CreditCell
          key={type}
          member={member}
          creditType={type}
          unallocated={unallocatedByType[type]}
        />
      ))}

      <div className="pt-1">
        <RowMenu memberId={member.id} memberName={member.name} />
      </div>
    </div>
  );
}
