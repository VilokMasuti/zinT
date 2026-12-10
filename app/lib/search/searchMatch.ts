
import type { Member } from '@/app/types';

export type TextPart = {
  text: string;
  isMatch: boolean;
};
export function cleanSearchQuery(text: string): string {

  return text.trim().toLowerCase()
};



export function isSearchMatch(member: Member, query: string): boolean {

  const cleaned = cleanSearchQuery(query)
  if (cleaned === '') return true

  const name = member.name.toLowerCase()
  const email = member.email.toLowerCase();
  const role = member.role.toLowerCase();

  return name.includes(cleaned) || email.includes(cleaned) || role.includes(cleaned);
}


export function filterMatch(members: Member[], query: string): Member[] {

  return members.filter((m) => isSearchMatch(m, query))
}


export function highlightText(text: string, query: string): TextPart[] {
  const cleaned = cleanSearchQuery(query);
  if (cleaned === "") return [{ text: text, isMatch: false }];
  const start = text.toLowerCase().indexOf(cleaned)

  if (start === -1) return [{ text: text, isMatch: false }]
  const end = start + cleaned.length;
  return [
    { text: text.slice(0, start), isMatch: false },
    { text: text.slice(start, end), isMatch: true },
    { text: text.slice(end), isMatch: false },
  ]

}
