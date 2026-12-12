"use client";

import Button from "@/app/components/ui/Button";
import Card from "@/app/components/ui/Card";
import ErrorBox from "@/app/components/ui/ErrorBox";
import SearchInput from "@/app/components/ui/SearchInput";
import SkeletonRows from "@/app/components/ui/Skeleton";
import Toggle from "@/app/components/ui/Toggle";
import { getUnallocated } from "@/app/lib/allocation/allocation";
import { filterMatch } from "@/app/lib/search/searchMatch";
import { hasChanges, useAllocation } from "@/app/store/useAllocation";
import { CREDIT_TYPES, type CreditType } from "@/app/types";
import { motion } from "motion/react";
import AccessBanner from "./AccessBanner";
import FooterRows from "./FooterRows";
import { CREDIT_LABELS } from "./labels";
import MemberRow from "./MemberRow";
import SummaryRows from "./SummaryRows";

export default function CreditAllocationCard() {
  const status = useAllocation((state) => state.status);
  const members = useAllocation((state) => state.members);
  const pools = useAllocation((state) => state.pools);
  const drafts = useAllocation((state) => state.drafts);
  const creditQuery = useAllocation((state) => state.creditQuery);
  const setCreditQuery = useAllocation((state) => state.setCreditQuery);
  const allocationEnabled = useAllocation((state) => state.allocationEnabled);
  const toggleAllocation = useAllocation((state) => state.toggleAllocation);
  const discardAll = useAllocation((state) => state.discardAll);
  const saveAll = useAllocation((state) => state.saveAll);
  const changed = useAllocation(hasChanges);

  // open cells count too, so save can nag instead of just sitting there disabled
  const hasOpenCells = Object.keys(drafts).length > 0;
  const canAct = changed || hasOpenCells;

  // search only picks what to draw. hidden rows keep their drafts
  const visibleMembers = filterMatch(members, creditQuery);

  // ALL members on purpose, otherwise searching would change the numbers
  const unallocatedByType = {} as Record<CreditType, number>;
  if (pools) {
    for (const type of CREDIT_TYPES) {
      unallocatedByType[type] = getUnallocated(
        pools[type],
        members,
        type,
        drafts,
      );
    }
  }

  return (
    <Card aria-labelledby="credit-title">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Toggle
            checked={allocationEnabled}
            onChange={toggleAllocation}
            label="Team credit allocation"
          />
          <h2 id="credit-title" className="text-base font-semibold">
            Team Credit allocation
          </h2>
          {!allocationEnabled && (
            <span className="text-xs text-muted">
              Allocation is turned off. Turn it on to edit.
            </span>
          )}
        </div>
        <SearchInput
          value={creditQuery}
          onChange={setCreditQuery}
          label="Search credit allocation"
        />
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-line">
        <div className="overflow-x-auto">
          <motion.div
            // inert = switch off, nothing inside is clickable or focusable
            inert={!allocationEnabled}
            animate={{ opacity: allocationEnabled ? 1 : 0.5 }}
            transition={{ duration: 0.5, ease: "circInOut" }}
            className="min-w-212"
          >
            <div className="credit-grid table-head h-14">
              <span className="sticky-name flex items-center">Name</span>
              {CREDIT_TYPES.map((type) => (
                // narrow so long labels wrap to 2 lines like the figma
                <span key={type} className="max-w-24 leading-tight">
                  {CREDIT_LABELS[type]}
                </span>
              ))}
              <span className="sr-only">Actions</span>
            </div>

            {status === "loading" && (
              // 3 summary + 7 members + 2 footer, so nothing jumps when data lands
              <SkeletonRows rows={12} columns={7} className="credit-grid" />
            )}

            {status === "error" && <ErrorBox />}

            {status === "ready" && pools && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, ease: "easeIn" }}
              >
                <SummaryRows pools={pools} members={members} />

                {visibleMembers.length === 0 && (
                  <p className="row-line bg-white px-3 py-6 text-sm text-muted">
                    No members match &apos;{creditQuery.trim()}&apos;
                  </p>
                )}

                {visibleMembers.map((member) => (
                  <MemberRow
                    key={member.id}
                    member={member}
                    query={creditQuery}
                    unallocatedByType={unallocatedByType}
                  />
                ))}

                <FooterRows
                  pools={pools}
                  unallocatedByType={unallocatedByType}
                />
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      {status === "ready" && (
        <>
          <AccessBanner />

          <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
            {canAct && (
              <p className="w-full text-sm text-muted sm:mr-auto sm:w-auto">
                Unsaved changes
              </p>
            )}
            <Button
              variant="soft"
              size="lg"
              disabled={!canAct}
              onClick={discardAll}
              className="flex-1 sm:w-30 sm:flex-none"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="lg"
              disabled={!canAct}
              onClick={saveAll}
              className="flex-1 sm:w-30 sm:flex-none"
            >
              Save
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}
