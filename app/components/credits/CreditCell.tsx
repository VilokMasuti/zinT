"use client";

import { useEffect, useId, useRef } from "react";
import { motion } from "motion/react";
import { Check, Pencil } from "lucide-react";
import { CREDIT_TYPES, type CreditType, type Member } from "@/app/types";
import { useAllocation } from "@/app/store/useAllocation";
import {
  getDraftKey,
  getLeft,
  getUsable,
  validate,
} from "@/app/lib/allocation/allocation";
import { cn } from "@/app/lib/utils/cn";
import Tooltip from "@/app/components/ui/Tooltip";
import { CREDIT_LABELS } from "./labels";

type CreditCellProps = {
  member: Member;
  creditType: CreditType;
  unallocated: number; // worked out once in the card
};

export default function CreditCell({
  member,
  creditType,
  unallocated,
}: CreditCellProps) {
  const cellKey = getDraftKey(member.id, creditType);
  const tipId = useId();

  // typed text lives in the store, not useState. thats how the justin test passes
  const typedText = useAllocation((state) => state.drafts[cellKey]);
  const savedError = useAllocation((state) => state.cellErrors[cellKey]);
  const accessOn = useAllocation((state) => state.unallocatedAccess);
  const pool = useAllocation((state) => state.pools?.[creditType]);
  const members = useAllocation((state) => state.members);
  const startEdit = useAllocation((state) => state.startEdit);
  const updateDraft = useAllocation((state) => state.updateDraft);
  const cancelEdit = useAllocation((state) => state.cancelEdit);
  const saveCell = useAllocation((state) => state.saveCell);

  const credit = member.credits[creditType];
  const isEditing = typedText !== undefined;
  const label = `${member.name} ${CREDIT_LABELS[creditType]}`;

  // autoFocus was a trap: row comes back after a search, input remounts, steals the cursor
  // from the search box. so only focus right after the pencil click (view -> edit)
  const inputRef = useRef<HTMLInputElement>(null);
  const wasEditing = useRef(isEditing);

  useEffect(() => {
    if (isEditing && !wasEditing.current) inputRef.current?.focus();
    wasEditing.current = isEditing;
  }, [isEditing]);

  // edit mode: used + left
  if (isEditing) {
    // check while typing so they see it before hitting save. empty box only complains on save
    let liveError: string | null = null;
    if (pool && typedText.trim() !== "") {
      liveError = validate(typedText, member, creditType, pool, members);
    }
    const errorText = savedError ?? liveError;
    const errorId = `${cellKey}-error`;

    return (
      <div className="w-full max-w-36">
        <div
          className={cn(
            "flex h-11 items-center gap-1 rounded-md border bg-white px-2 shadow-xs",
            errorText ? "border-danger" : "border-brand/60",
          )}
        >
          <div className="w-8 shrink-0">
            <span className="block text-[10px] leading-none text-faint uppercase">
              Used
            </span>
            <span className="num text-sm text-faint">{credit.used}</span>
          </div>
          <span aria-hidden className="text-sm">
            +
          </span>
          <label className="min-w-0 flex-1">
            <span className="block text-[10px] leading-none text-faint uppercase">
              Left
            </span>
            <input
              ref={inputRef}
              inputMode="numeric"
              aria-label={`${label} credits left`}
              aria-invalid={errorText !== null}
              aria-describedby={errorText ? errorId : undefined}
              value={typedText}
              // select the old number so typing just replaces it
              onFocus={(event) => event.currentTarget.select()}
              onChange={(event) =>
                updateDraft(member.id, creditType, event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") saveCell(member.id, creditType);
                if (event.key === "Escape") cancelEdit(member.id, creditType);
              }}
              className={cn(
                "num w-full border-b bg-transparent text-sm outline-none",
                errorText ? "border-danger" : "border-line focus:border-brand",
              )}
            />
          </label>
        </div>

        <div className="mt-0.5 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => cancelEdit(member.id, creditType)}
            className="py-1 text-muted hover:text-ink"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => saveCell(member.id, creditType)}
            className="flex items-center gap-1 py-1 font-medium text-brand hover:text-brand-hover"
          >
            <Check className="size-3.5" /> Save
          </button>
        </div>

        {errorText && (
          <motion.p
            id={errorId}
            role="alert"
            initial={{ opacity: 0, y: -2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
            className="text-xs leading-snug text-danger"
          >
            {errorText}
          </motion.p>
        )}
      </div>
    );
  }

  // view mode: number, pencil, credits used
  const left = getLeft(credit);
  const usable = getUsable(credit, unallocated, accessOn);

  let tipText = `Credits left: ${left}. Can use ${left}, because unallocated credits are locked.`;
  if (accessOn) {
    tipText = `Credits left: ${left}. Can use ${usable} (own ${left} + ${usable - left} unallocated).`;
  }

  // right side columns open the tip leftwards or it falls off the table
  const isRightHalf = CREDIT_TYPES.indexOf(creditType) >= 3;

  return (
    // tip sits under the whole cell so it doesnt cover credits used
    <Tooltip
      id={tipId}
      text={tipText}
      align={isRightHalf ? "right" : "left"}
      className="flex-col items-start"
    >
      <div className="flex h-10 w-24 items-center rounded-md border border-line bg-white shadow-xs">
        <span className="num flex-1 px-3 text-sm">{credit.allocated}</span>
        <span className="h-full w-px bg-line" />
        <button
          type="button"
          aria-label={`Edit ${label}`}
          aria-describedby={tipId}
          onClick={() => startEdit(member.id, creditType)}
          className="mx-0.5 inline-flex size-8 items-center justify-center rounded text-muted transition-colors hover:bg-head hover:text-ink"
        >
          <Pencil className="size-3.5" />
        </button>
      </div>

      <p className="mt-1.5 text-xs whitespace-nowrap">
        Credits Used: <b className="num font-semibold">{credit.used}</b>
      </p>
    </Tooltip>
  );
}
