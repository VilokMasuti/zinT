
import { create } from "zustand";
import { buildSavePayload, getDraftKey, hasUnsavedChanges, SavedCopy, validate } from '../lib/allocation/allocation';
import { fetchTeam } from "../lib/api/api";
import { CREDIT_TYPES, type CreditType, type Member, type Pool } from "../types";




type Status = "loading" | "error" | "ready";
type Tab = "members" | "pending" | "other";

type AllocationState = {
  // data - what the store remembers
  status: Status;
  error: string | null;
  members: Member[];
  pools: Record<CreditType, Pool> | null;
  allocationEnabled: boolean;
  unallocatedAccess: boolean;
  saved: SavedCopy | null;
  drafts: Record<string, string>
  cellErrors: Record<string, string>;
  teamQuery: string;
  creditQuery: string;
  activeTab: Tab;
  toast: string | null;

  //functions - what the fuck this store can do with help of our  functions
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

}

export const useAllocation = create<AllocationState>()((set, get) => ({

  // this how page will look starting values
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



  // Now functions will take over and do the work Each function has its own responsibility baby lets goo


  // fetch the fake data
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



  // now this function is It's all about opening, making changes, or canceling the changes. in cell  That's it, nothing else. Typical editing  things



  startEdit: (memberId, creditType) => {
    set((state) => {
      if (!state.allocationEnabled) return state; // table is locked

      const member = state.members.find((m) => m.id === memberId)

      if (!member) return state;

      const credit = member.credits[creditType]
      const left = credit.allocated - credit.used
      const key = getDraftKey(memberId, creditType)

      return {
        drafts: { ...state.drafts, [key]: String(left) },
      }

    })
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
      const newDrafts = { ...state.drafts }

      delete newDrafts[key]
      const newErrors = { ...state.cellErrors };
      delete newErrors[key]
      return { drafts: newDrafts, cellErrors: newErrors };
    })
  },




  // cell save: check the number. If its fine new allocated = used + left.
  // this only changes the screen. the page save makes it final.

  saveCell: (memberId, creditType) => {
    set((state) => {
      if (!state.pools) return state

      const key = getDraftKey(memberId, creditType);

      const typedText = state.drafts[key];
      if (typedText === undefined) return state;

      const member = state.members.find((m) => m.id === memberId);
      if (!member) return state;


      // Check the number. and validations

      const errorMessage = validate(typedText, member, creditType, state.pools[creditType], state.members)

      if (errorMessage !== null) {
        return {
          cellErrors: { ...state.cellErrors, [key]: errorMessage },
        }
      }

      // Copy the members, then change the copy

      const newMembers = structuredClone(state.members)

      for (const m of newMembers) {
        if (m.id === memberId) {
          const credit = m.credits[creditType];

          credit.allocated = credit.used + Number(typedText);
        }
      }

      // Close the cell
      const newDrafts = { ...state.drafts };
      delete newDrafts[key];

      return { members: newMembers, drafts: newDrafts };
    })
  },


  // row menu reset allocation- put this member back to the last page Save


  resetMember: (memberId) => {
    const state = get();
    if (!state.allocationEnabled || !state.saved) return;

    const savedMember = state.saved.members.find((m) => m.id === memberId)
    if (!savedMember) return

    // swap only the slected memebr others remain untouched

    const updateMembers = state.members.map((m) => {
      if (m.id === memberId) {
        return structuredClone(savedMember)
      } else {
        return m
      }


    })

    // close any open input boxes or red errors on Harsh's row

    const updatedDrafts = { ...state.drafts };
    const updatedErrors = { ...state.cellErrors };

    for (const creditType of CREDIT_TYPES) {
      const cellKey = getDraftKey(memberId, creditType);
      delete updatedDrafts[cellKey];
      delete updatedErrors[cellKey];
    }
    set({
      members: updateMembers,
      drafts: updatedDrafts,
      cellErrors: updatedErrors,
    });

  },

  // row menu remove from allocation  allocated becomes 0 in every column.
  // credits they already used cant come back so they move to used by former members.



  removeMember: (memberId) => {
    const state = get();
    if (!state.allocationEnabled) return;

    // only the slected memebr and set all 6 of his credits to 0

    const updatedMembers = state.members.map((m) => {
      if (m.id === memberId) {
        const zeroedMember = structuredClone(m);
        for (const creditType of CREDIT_TYPES) {
          zeroedMember.credits[creditType].allocated = 0;
          zeroedMember.credits[creditType].used = 0;
        }
        return zeroedMember;
      } else {
        return m
      }
    })

    // close any open input boxes or red errors on Harsh's row

    const updatedDrafts = { ...state.drafts };
    const updatedErrors = { ...state.cellErrors };

    for (const creditType of CREDIT_TYPES) {
      const cellKey = getDraftKey(memberId, creditType);
      delete updatedDrafts[cellKey];
      delete updatedErrors[cellKey];

    }
    set({
      members: updatedMembers,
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

  // page Cancel: revert everything back to the last saved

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

      }
    })
  },


  // page save: log final data, update saved snapshot, and show toast

  saveAll: () => {
    set((state) => {
      if (!state.pools) return state;
      // Block page save if any cell is still open in edit mode

      if (Object.keys(state.drafts).length > 0) {
        return { toast: "Save or cancel the open cells first." };
      }

      const currentSnapshot = {
        members: state.members,
        pools: state.pools,
        allocationEnabled: state.allocationEnabled,
        unallocatedAccess: state.unallocatedAccess,
      }
      console.log("Saved allocation:", buildSavePayload(currentSnapshot));

      return {
        saved: structuredClone(currentSnapshot),
        toast: "Changes saved.",
      };
    })
  },


  setTeamQuery: (searchText) => set({ teamQuery: searchText }),
  setCreditQuery: (searchText) => set({ creditQuery: searchText }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  closeToast: () => set({ toast: null }),



}));


// Returns true when anything on screen differs from the last Page Save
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
