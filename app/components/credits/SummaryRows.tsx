import {
  CREDIT_TYPES,
  type CreditType,
  type Member,
  type Pool,
} from "@/app/types";
import { getConsumed, getRemaining } from "@/app/lib/allocation/allocation";
import StatRow from "./StatRow";

type SummaryRowsProps = {
  pools: Record<CreditType, Pool>;
  members: Member[]; // ALL members, never the searched ones
};

// top 3 rows, search leaves them alone
export default function SummaryRows({ pools, members }: SummaryRowsProps) {
  const purchased = {} as Record<CreditType, number>;
  const consumed = {} as Record<CreditType, number>;
  const remaining = {} as Record<CreditType, number>;

  for (const type of CREDIT_TYPES) {
    purchased[type] = pools[type].purchased;
    consumed[type] = getConsumed(pools[type], members, type);
    remaining[type] = getRemaining(pools[type], members, type);
  }

  return (
    <>
      <StatRow
        label="Credits Purchased"
        values={purchased}
        valueClassName="font-semibold"
      />
      <StatRow
        label="Credits Consumed"
        values={consumed}
        valueClassName="font-semibold text-danger"
      />
      <StatRow
        label="Credits Remaining"
        values={remaining}
        valueClassName="font-semibold text-success"
      />
    </>
  );
}
