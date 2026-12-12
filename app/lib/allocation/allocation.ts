import type { Credit, CreditType, Member, Pool } from "@/app/types";

// the 5 formulas. everything on screen comes from these, dont get creative
// left  = allocated − used
// consumed =  members' used + usedByFormer
// remaining = purchased − consumed
// unallocated = purchased − members' allocated − usedByFormer
// usable = left + unallocated   (switch ON)   or   left   (switch OFF)

export type Drafts = Record<string, string>;

export type SavedCopy = {
  members: Member[];
  pools: Record<CreditType, Pool>;
  allocationEnabled: boolean;
  unallocatedAccess: boolean;
};

// "h:lookup". drafts live under this so they survive search hiding the row
export function getDraftKey(memberId: string, creditType: CreditType): string {
  return `${memberId}:${creditType}`;
}

// digits only. no -5, no 2.5, no abc
export function isWholeNumber(text: string): boolean {
  return /^\d+$/.test(text.trim());
}

// whats left from their own share
export function getLeft(credit: Credit): number {
  return credit.allocated - credit.used;
}

// allocated, but counts what they are typing right now. this is why unallocated moves live
export function getLiveAllocated(
  member: Member,
  creditType: CreditType,
  drafts: Drafts,
): number {
  const credit = member.credits[creditType];

  const typedText = drafts[getDraftKey(member.id, creditType)];

  if (typedText !== undefined && isWholeNumber(typedText)) {
    return credit.used + Number(typedText);
  }

  return credit.allocated;
}

// whats still up for grabs. goes negative while typing too much, thats the red number
export function getUnallocated(
  pool: Pool,
  members: Member[],
  creditType: CreditType,
  drafts: Drafts,
): number {
  let totalGiven = 0;

  for (const member of members) {
    totalGiven = totalGiven + getLiveAllocated(member, creditType, drafts);
  }

  return pool.purchased - totalGiven - pool.usedByFormer;
}

// members used + former members used
export function getConsumed(
  pool: Pool,
  members: Member[],
  creditType: CreditType,
): number {
  let totalUsed = 0;
  for (const member of members) {
    totalUsed = totalUsed + member.credits[creditType].used;
  }
  return totalUsed + pool.usedByFormer;
}

// purchased minus consumed. easy
export function getRemaining(
  pool: Pool,
  members: Member[],
  creditType: CreditType,
): number {
  return pool.purchased - getConsumed(pool, members, creditType);
}

// what they can actually spend. access off = only their own share, no freeloading
export function getUsable(
  credits: Credit,
  unallocated: number,
  accessOn: boolean,
): number {
  const left = getLeft(credits);
  if (!accessOn) return left;
  const additional = Math.max(unallocated, 0);
  return left + additional;
}

// null = fine, string = the error we show
export function validate(
  typedText: string,
  member: Member,
  creditType: CreditType,
  pool: Pool,
  members: Member[],
) {
  if (!isWholeNumber(typedText)) {
    return "Enter a whole number, 0 or more.";
  }

  let othersAllocated = 0;

  for (const others of members) {
    if (others.id !== member.id) {
      othersAllocated = othersAllocated + others.credits[creditType].allocated;
    }
  }

  // room = whats left after everyone else took their cut
  const room = pool.purchased - othersAllocated - pool.usedByFormer;
  const used = member.credits[creditType].used;
  const newAllocated = used + Number(typedText);

  if (newAllocated > room)
    return `Too many. At most ${Math.max(room - used, 0)} left here.`;
  return null;
}

// lazy deep compare. fine here, both sides come from the same clone so key order matches
export function hasUnsavedChanges(current: SavedCopy, saved: SavedCopy) {
  return JSON.stringify(current) !== JSON.stringify(saved);
}

// what we would send to a real server. only what it needs
export function buildSavePayload(current: SavedCopy) {
  return {
    allocationEnabled: current.allocationEnabled,
    unallocatedAccess: current.unallocatedAccess,
    pools: current.pools,
    members: current.members.map((member) => ({
      id: member.id,
      name: member.name,
      credits: member.credits,
    })),
  };
}
