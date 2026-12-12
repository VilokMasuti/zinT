import { useId } from "react";
import { CREDIT_TYPES, type CreditType, type Pool } from "@/app/types";
import { InfoTooltip } from "@/app/components/ui/Tooltip";
import StatRow from "./StatRow";

type FooterRowsProps = {
  pools: Record<CreditType, Pool>;
  unallocatedByType: Record<CreditType, number>;
};

// bottom 2 rows, search leaves them alone
export default function FooterRows({
  pools,
  unallocatedByType,
}: FooterRowsProps) {
  const tipId = useId();

  const usedByFormer = {} as Record<CreditType, number>;
  for (const type of CREDIT_TYPES) {
    usedByFormer[type] = pools[type].usedByFormer;
  }

  return (
    <>
      <StatRow
        label={
          // inline so the i icon hugs the last word when it wraps
          <span>
            Used by Former Members{" "}
            <InfoTooltip
              id={tipId}
              side="top"
              label="About used by former members"
              text="Credits used by people who are no longer in the team. They're spent, so they still count against what was purchased."
            />
          </span>
        }
        values={usedByFormer}
        valueClassName="text-muted"
      />
      <StatRow
        label="Unallocated"
        values={unallocatedByType}
        redWhenNegative
        className="border-t-0"
      />
    </>
  );
}
