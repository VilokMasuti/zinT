import type { CreditType } from "@/app/types";

// column titles. css does the uppercase
export const CREDIT_LABELS: Record<CreditType, string> = {
  lookup: "Lookup/IDs",
  personality: "Personality",
  domain: "Domain Search",
  local: "Local Search",
  lists: "Number of Lists",
  tags: "No. of Tag Types",
};
