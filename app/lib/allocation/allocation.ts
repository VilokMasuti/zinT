
import type { Credit, CreditType, Member, Pool } from '@/app/types';


// The 5 formulas
// left  = allocated − used
// consumed =  members' used + usedByFormer
// remaining = purchased − consumed
// unallocated = purchased − members' allocated − usedByFormer
// usable = left + unallocated   (switch ON)   or   left   (switch OFF)


export type Drafts = Record<string, string>

export type SavedCopy = {
  members: Member[];
  pools: Record<CreditType, Pool>
  allocationEnabled: boolean;
  unallocatedAccess: boolean;
}


export function getDraftKey(memberId: string, creditType: CreditType): string {
  return `${memberId}:${creditType}`;
}



export function isWholeNumber(text: string): boolean {
  return /^\d+$/.test(text.trim());
}




// endResult - tells how many credits a member has left from their own share.
export function getLeft(credit: Credit): number {
  return credit.allocated - credit.used;
}






//endResult -  tells live how many credits a member has left from their own share, including any typed-in drafts.
export function getLiveAllocated(member: Member, creditType: CreditType, drafts: Drafts): number {

  const credit = member.credits[creditType];

  const typedText = drafts[getDraftKey(member.id, creditType)]

  if (typedText !== undefined && isWholeNumber(typedText)) {
    return credit.used + Number(typedText);
  }

  return credit.allocated

}




//endResult -  tells total credits left manily unallocated, but also including any typed-in drafts.

export function getUnallocated(pool: Pool, members: Member[], creditType: CreditType, drafts: Drafts): number {

  let totalGiven = 0;

  for (const member of members) {
    totalGiven = totalGiven + getLiveAllocated(member, creditType, drafts)
  }

  return pool.purchased - totalGiven - pool.usedByFormer;


}


//endResult - tells  how many credits consumed  by members and by former members.  This is used to calculate remaining credits in the pool.
export function getConsumed(pool: Pool, members: Member[], creditType: CreditType): number {
  let totalUsed = 0;
  for (const member of members) {
    totalUsed = totalUsed + member.credits[creditType].used
  }
  return totalUsed + pool.usedByFormer;
}


//endResult  - tells how many credits are left in the pool after subtracting what has been consumed by members and former members.
export function getRemaining(pool: Pool, members: Member[], creditType: CreditType): number {
  return pool.purchased - getConsumed(pool, members, creditType);
}



//endResult - tells how many credits a member can use, including any unallocated credits in the pool if the switch is ON.
export function getUsable(credits: Credit, unallocated: number, accessOn: boolean): number {
  const left = getLeft(credits);
  if (!accessOn) return left;
  const additional = Math.max(unallocated, 0);
  return left + additional;
}



//endResult - validates a typed-in number for a member's allocation of a credit type.  Returns null if valid, or an error message if invalid.
export function validate(
  typedText: string,
  member: Member,
  creditType: CreditType,
  pool: Pool,
  members: Member[]
) {

  if (!isWholeNumber(typedText)) {
    return "enter a whole number, 0 or more";
  }

  let othersAllocated = 0;

  for (const others of members) {
    if (others.id !== member.id) {
      othersAllocated = othersAllocated + others.credits[creditType].allocated;
    }
  }

  const room = pool.purchased - othersAllocated - pool.usedByFormer;
  const used = member.credits[creditType].used;
  const newAllocated = used + Number(typedText);

  if (newAllocated > room) return `Too many. At most ${Math.max(room - used, 0)} left here.`;
  return null
}



//endResult - tells if the current allocation has changed from the saved allocation.
export function hasUnsavedChanges(current: SavedCopy, saved: SavedCopy) {
  return JSON.stringify(current) !== JSON.stringify(saved);
}




// endResult - builds a payload to send to the server for saving the current allocation.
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
