import { create } from "zustand";
import { fetchTeam } from "../lib/api/api";
import type { CreditType, Member, Pool } from "../types";

type Status = "loading" | "error" | "ready";

type AllocationState = {
  status: Status;
  error: string | null;
  members: Member[];
  pools: Record<CreditType, Pool> | null;

  load: () => Promise<void>;
};

export const useAllocation = create<AllocationState>()((set) => ({
  status: "loading",
  error: null,
  members: [],
  pools: null,

  load: async () => {
    set({ status: "loading", error: null });
    try {
      const data = await fetchTeam();
      set({
        status: "ready",
        members: data.members,
        pools: data.pools,
      });
    } catch (error) {
      set({
        status: "error",
        error: error instanceof Error ? error.message : "Something went wrong",
      });
    }
  },
}));
