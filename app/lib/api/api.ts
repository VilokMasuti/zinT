import team from "@/app/lib/data/Team.json";
import type { TeamData } from "@/app/types";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// fake sever call

export async function fetchTeam(): Promise<TeamData> {
  try {
    await wait(800);
    if (
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("fail") === "1"
    ) {
      throw new Error("Couldn't load your team. Try again.");
    }

    return structuredClone(team);
  } catch (error) {
    console.log(error);
    throw error;
  }
}
