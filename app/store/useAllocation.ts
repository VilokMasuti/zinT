import { create } from "zustand";
import {
  buildSavePayload,
  getDraftKey,
  hasUnsavedChanges,
  SavedCopy,
  validate,
} from "../lib/allocation/allocation";
import { fetchTeam } from "../lib/api/api";
import {
  CREDIT_TYPES,
  type CreditType,
  type Member,
  type Pool,
} from "../types";

type Status = "loading" | "error" | "ready";
type Tab = "members" | "pending" | "other";

type AllocationState = {
  // stuff the store remembers
  status: Status;
  error: string | null;
  members: Member[];
  pools: Record<CreditType, Pool> | null;
  allocationEnabled: boolean;
  unallocatedAccess: boolean;
  saved: SavedCopy | null;
  drafts: Record<string, string>;
  cellErrors: Record<string, string>;
  teamQuery: string;
  creditQuery: string;
  activeTab: Tab;
  toast: string | null;

  // what the fuck this store can actually do
  load: () => Promise<void>;

  startEdit: (memberId: string, creditType: CreditType) => void;

  updateDraft: (memberId: string, creditType: CreditType, text: string) => void;

  cancelEdit: (memberID: string, creditType: CreditType) => void;

  saveCell: (memberId: string, creditType: CreditType) => void;

  resetMember: (memberId: string) => void;

  removeMember: (memberId: string) => void;

  toggleAllocation: () => void;

  toggleAccess: () => void;

  discardAll: () => void;

  saveAll: () => void;

  setTeamQuery: (text: string) => void;

  setCreditQuery: (text: string) => void;

  setActiveTab: (tab: Tab) => void;

  closeToast: () => void;
};

export const useAllocation = create<AllocationState>()((set, get) => ({
  // starting values before the fake api answers
  status: "loading",
  error: null,
  members: [],
  pools: null,
  allocationEnabled: true,
  unallocatedAccess: true,
  saved: null,
  drafts: {},
  cellErrors: {},
  teamQuery: "",
  creditQuery: "",
  activeTab: "members",
  toast: null,

  // actions. one job each, no god functions here baby

  // grab the fake team. saved = deep copy so cancel has something to go back to
  load: async () => {
    set({ status: "loading", error: null });
    try {
      const data = await fetchTeam();
      set({
        status: "ready",
        members: data.members,
        pools: data.pools,
        saved: structuredClone({
          members: data.members,
          pools: data.pools,
          allocationEnabled: true,
          unallocatedAccess: true,
        }),
      });
    } catch (error) {
      set({
        status: "error",
        error: error instanceof Error ? error.message : "Something went wrong",
      });
    }
  },

  // cell editing stuff: open, type, cancel. thats it

  startEdit: (memberId, creditType) => {
    set((state) => {
      if (!state.allocationEnabled) return state; // switch is off, hands off the table

      const member = state.members.find((m) => m.id === memberId);

      if (!member) return state;

      const credit = member.credits[creditType];
      // box shows LEFT not allocated, managers think in 'how much more can he burn'
      const left = credit.allocated - credit.used;
      const key = getDraftKey(memberId, creditType);

      return {
        drafts: { ...state.drafts, [key]: String(left) },
      };
    });
  },

  updateDraft: (memberId, creditType, text) => {
    set((state) => {
      if (!state.allocationEnabled) return state;

      const key = getDraftKey(memberId, creditType);
      const newErrors = { ...state.cellErrors };
      delete newErrors[key];

      return {
        drafts: { ...state.drafts, [key]: text },
        cellErrors: newErrors,
      };
    });
  },

  cancelEdit: (memberId, creditType) => {
    set((state) => {
      const key = getDraftKey(memberId, creditType);
      const newDrafts = { ...state.drafts };

      delete newDrafts[key];
      const newErrors = { ...state.cellErrors };
      delete newErrors[key];
      return { drafts: newDrafts, cellErrors: newErrors };
    });
  },

  // cell save. allocated = used + left
  // only changes the screen tho, page save is the real save

  saveCell: (memberId, creditType) => {
    set((state) => {
      if (!state.pools) return state;

      const key = getDraftKey(memberId, creditType);

      const typedText = state.drafts[key];
      if (typedText === undefined) return state;

      const member = state.members.find((m) => m.id === memberId);
      if (!member) return state;

      // same check the cell runs while typing

      const errorMessage = validate(
        typedText,
        member,
        creditType,
        state.pools[creditType],
        state.members,
      );

      if (errorMessage !== null) {
        return {
          cellErrors: { ...state.cellErrors, [key]: errorMessage },
        };
      }

      // copy first. touch state directly and zustand gets moody

      const newMembers = structuredClone(state.members);

      for (const m of newMembers) {
        if (m.id === memberId) {
          const credit = m.credits[creditType];

          credit.allocated = credit.used + Number(typedText);
        }
      }

      // done, close the box
      const newDrafts = { ...state.drafts };
      delete newDrafts[key];

      return { members: newMembers, drafts: newDrafts };
    });
  },

  // reset = put this guy back to how he was at the last page save

  resetMember: (memberId) => {
    const state = get();
    if (!state.allocationEnabled || !state.saved) return;

    const savedMember = state.saved.members.find((m) => m.id === memberId);
    const member = state.members.find((m) => m.id === memberId);
    if (!savedMember || !member || !state.pools) return;

    // if remove shoved his used credits into former members, pull them back out
    const updatedPools = structuredClone(state.pools);

    for (const creditType of CREDIT_TYPES) {
      const pool = updatedPools[creditType];
      pool.usedByFormer -=
        savedMember.credits[creditType].used - member.credits[creditType].used;

      // someone already grabbed those credits? nope. no negative unallocated on my watch
      let othersAllocated = 0;
      for (const m of state.members) {
        if (m.id !== memberId)
          othersAllocated += m.credits[creditType].allocated;
      }
      const unallocatedAfter =
        pool.purchased -
        othersAllocated -
        savedMember.credits[creditType].allocated -
        pool.usedByFormer;
      if (unallocatedAfter < 0) {
        set({
          toast:
            "Can't reset: those credits were already given to someone else.",
        });
        return;
      }
    }

    // swap just this one member, leave everyone else alone

    const updateMembers = state.members.map((m) => {
      if (m.id === memberId) {
        return structuredClone(savedMember);
      } else {
        return m;
      }
    });

    // kill any open boxes or red errors on this row

    const updatedDrafts = { ...state.drafts };
    const updatedErrors = { ...state.cellErrors };

    for (const creditType of CREDIT_TYPES) {
      const cellKey = getDraftKey(memberId, creditType);
      delete updatedDrafts[cellKey];
      delete updatedErrors[cellKey];
    }
    set({
      members: updateMembers,
      pools: updatedPools,
      drafts: updatedDrafts,
      cellErrors: updatedErrors,
    });
  },

  // remove = allocated goes to 0 everywhere
  // used credits are already burned, cant unspend them, so they go to former members

  removeMember: (memberId) => {
    const state = get();
    if (!state.allocationEnabled || !state.pools) return;

    const updatedPools = structuredClone(state.pools);

    // zero out all 6 columns for this member

    const updatedMembers = state.members.map((m) => {
      if (m.id === memberId) {
        const zeroedMember = structuredClone(m);
        for (const creditType of CREDIT_TYPES) {
          // skip this and consumed drops and the maths starts lying
          updatedPools[creditType].usedByFormer += m.credits[creditType].used;
          zeroedMember.credits[creditType].allocated = 0;
          zeroedMember.credits[creditType].used = 0;
        }
        return zeroedMember;
      } else {
        return m;
      }
    });

    // kill any open boxes or red errors on this row

    const updatedDrafts = { ...state.drafts };
    const updatedErrors = { ...state.cellErrors };

    for (const creditType of CREDIT_TYPES) {
      const cellKey = getDraftKey(memberId, creditType);
      delete updatedDrafts[cellKey];
      delete updatedErrors[cellKey];
    }
    set({
      members: updatedMembers,
      pools: updatedPools,
      drafts: updatedDrafts,
      cellErrors: updatedErrors,
    });
  },

  toggleAllocation: () => {
    set((state) => ({ allocationEnabled: !state.allocationEnabled }));
  },

  toggleAccess: () => {
    set((state) => ({ unallocatedAccess: !state.unallocatedAccess }));
  },

  // page cancel. the oops button, back to the last save

  discardAll: () => {
    set((state) => {
      if (!state.saved) return state;
      const savedCopy = structuredClone(state.saved);
      return {
        members: savedCopy.members,
        pools: savedCopy.pools,
        allocationEnabled: savedCopy.allocationEnabled,
        unallocatedAccess: savedCopy.unallocatedAccess,
        drafts: {},
        cellErrors: {},
        toast: "Changes discarded.",
      };
    });
  },

  // page save. no real backend so console.log is our server lol

  saveAll: () => {
    set((state) => {
      if (!state.pools) return state;
      // half typed cells? finish them first

      if (Object.keys(state.drafts).length > 0) {
        return { toast: "Save or cancel the open cells first." };
      }

      const currentSnapshot = {
        members: state.members,
        pools: state.pools,
        allocationEnabled: state.allocationEnabled,
        unallocatedAccess: state.unallocatedAccess,
      };
      console.log("Saved allocation:", buildSavePayload(currentSnapshot));

      return {
        saved: structuredClone(currentSnapshot),
        toast: "Changes saved.",
      };
    });
  },

  setTeamQuery: (searchText) => set({ teamQuery: searchText }),
  setCreditQuery: (searchText) => set({ creditQuery: searchText }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  closeToast: () => set({ toast: null }),
}));

// anything different from the last page save? drives the buttons and the leave warning
export function hasChanges(state: AllocationState) {
  if (!state.pools || !state.saved) return false;

  const currentSnapshot = {
    members: state.members,
    pools: state.pools,
    allocationEnabled: state.allocationEnabled,
    unallocatedAccess: state.unallocatedAccess,
  };

  return hasUnsavedChanges(currentSnapshot, state.saved);
}
