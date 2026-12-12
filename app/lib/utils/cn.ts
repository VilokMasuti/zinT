import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// clsx drops the falsy junk, twMerge lets the last tailwind class win
export function cn(...classes: ClassValue[]) {
  return twMerge(clsx(classes));
}
