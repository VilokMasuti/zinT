// the 6 credit types

export type CreditType =
  "lookup" | "personality" | "domain" | "local" | "lists" | "tags";

// array version so we can .map the columns
export const CREDIT_TYPES: CreditType[] = [
  "lookup",
  "personality",
  "domain",
  "local",
  "lists",
  "tags",
];

// One member's share of one credit type
export type Credit = {
  allocated: number; // what the manager gave them
  used: number; // what they already spent
};

// the teams total for one credit type

export type Pool = {
  purchased: number;
  usedByFormer: number; // spent by people who left
};

export type Member = {
  id: string;
  name: string;
  email: string;
  role: string;
  isManager: boolean;
  addedOn: string;

  credits: Record<CreditType, Credit>;
};

// The whole Team.json file
export type TeamData = {
  pools: Record<CreditType, Pool>;
  members: Member[];
};
