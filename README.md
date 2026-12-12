# Zintlr – Manage Team & Team Credit Allocation

My submission for the Zintlr frontend intern task.

- **Live:** https://zin-t.vercel.app/
- **Repo:** https://github.com/VilokMasuti/zinT
- **Video walkthrough:** https://videos.recordly.dev/s/b2c7f95f9f0d9fd148b5249ca79d26b2c70e1c7729f744acbe17cac270e2e81f
- **Video (Google Drive backup):** https://drive.google.com/file/d/1NwRbaAIk1ERuka53FFl92g0pfBg9MLvj/view?usp=sharing

Best watched on a laptop; the Drive player can get stuck on phones.

Each section below starts with a short plain-English summary, then goes into the technical detail.

---

## Contents

1. [What this page is for](#what-this-page-is-for)
2. [What I built](#what-i-built)
3. [Setup](#setup)
4. [Tech stack and why Zustand](#tech-stack)
5. [Folder structure](#folder-structure)
6. [How data flows](#how-data-flows)
7. [State design](#state-design)
8. [How search works](#how-search-works)
9. [Allocation logic](#allocation-logic)
10. [Loading, errors and saving](#loading-errors-and-saving)
11. [UI details](#ui-details)
12. [Assumptions and trade-offs](#assumptions-and-trade-offs)
13. [What I'd improve with more time](#what-id-improve-with-more-time)

---

## What this page is for

Please watch the video first. In it I explain how I was thinking about the task, what problem this page solves for a manager, and how I solved it.

In short, a company buys credits (for things like email and phone lookups) and the manager shares them between the team. The page has two parts:

1. **Manage Team**: the list of team members, with tabs and a search box.
2. **Team Credit Allocation**: the table where the manager gives each member a share of each credit type, sees what's used and what's left, and controls who can use the leftovers. This is the main part of the task.

---

## What I built

Everything the brief asks for, mapped to where it lives:

| Brief requirement                                                              | Where                                            |
| ------------------------------------------------------------------------------ | ------------------------------------------------ |
| 3 tabs with count badges, empty states for the other two                       | `components/team/ManageTeamCard.tsx`             |
| Team table with Manager badge and kebab menu                                   | `components/team/ManageTeamCard.tsx`             |
| Team search (name, email, role; case and spaces ignored)                       | `lib/search/searchMatch.ts`                      |
| 6 credit columns, summary rows, member rows, footer rows                       | `components/credits/*`                           |
| Edit mode: USED read-only, LEFT input, Cancel/Save                             | `components/credits/CreditCell.tsx`              |
| Row menu: Reset and Remove                                                     | `components/credits/RowMenu.tsx` + store         |
| Credit search; summary/footer rows always visible; "No members match" row      | `components/credits/CreditAllocationCard.tsx`    |
| Edits survive searching                                                        | `drafts` in the store                            |
| Validation: no going below used, Unallocated never below 0, whole numbers only | `lib/allocation/allocation.ts`                   |
| Unallocated updates live while typing                                          | `getLiveAllocated()` reads the drafts            |
| Unallocated access toggle and "can use" per member                             | `AccessBanner.tsx` + tooltip in `CreditCell.tsx` |
| Main allocation toggle greys out and locks the table                           | `CreditAllocationCard.tsx`                       |
| Page Cancel/Save, payload in console, success toast                            | store `discardAll` / `saveAll` + `Toast.tsx`     |
| Fake API with ~800ms delay, loading skeleton, error handling                   | `lib/api/api.ts`, `Skeleton.tsx`, `ErrorBox.tsx` |
| At least 6 members, numbers that add up                                        | `lib/data/Team.json` (7 members)                 |

---

## Setup

You need Node 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Script          | What it does              |
| --------------- | ------------------------- |
| `npm run dev`   | development server        |
| `npm run build` | production build          |
| `npm run start` | runs the production build |
| `npm run lint`  | ESLint                    |

To see the error state, open http://localhost:3000/?fail=1.

---

## Tech stack

| Tool                               | What I used it for                                                      |
| ---------------------------------- | ----------------------------------------------------------------------- |
| Next.js 16 (App Router) + React 19 | the app                                                                 |
| TypeScript                         | types for members, credits and pools                                    |
| Tailwind CSS v4                    | all the styling. The table is built by hand, with no UI library         |
| Zustand                            | state                                                                   |
| Motion                             | a few small animations (toast, menu, tooltip, toggle, loading skeleton) |
| lucide-react                       | icons                                                                   |
| clsx + tailwind-merge              | a small `cn()` helper so components can take a `className` prop         |

### Why Zustand and not Redux Toolkit

I know Redux Toolkit, but I haven't used it recently, so I've forgotten some of the syntax and would need to brush up on it again. In my internship and my recent projects I've worked with Zustand every day, so I chose the tool I know best and can explain line by line.

Other reasons it fits this task:

- **Less boilerplate.** One file holds all the state and all the actions. No provider, no slices, no reducers, no action types.
- **It's a one-page app.** Redux Toolkit makes sense for a big app with many features sharing state. For one page, Zustand does the same job with much less setup.
- **Only what changed re-renders.** Each component subscribes only to the piece of state it needs, so typing in one cell doesn't redraw the whole table.
- **Edits survive search.** The numbers being typed live in the store, not inside a component, so they stay when search hides a row.

---

## Folder structure

In short: `lib/` does the maths, `store/` remembers things, `components/` draw them.

```
app/
├── page.tsx
├── layout.tsx
├── globals.css
├── types/
│   └── index.ts
├── lib/
│   ├── data/Team.json
│   ├── api/api.ts
│   ├── allocation/allocation.ts
│   ├── search/searchMatch.ts
│   └── utils/
│       ├── cn.ts
│       └── formatDate.ts
├── store/
│   └── useAllocation.ts
└── components/
    ├── layout/
    │   ├── PageShell.tsx
    │   ├── Sidebar.tsx
    │   └── Topbar.tsx
    ├── team/
    │   └── ManageTeamCard.tsx
    ├── credits/
    │   ├── CreditAllocationCard.tsx
    │   ├── SummaryRows.tsx
    │   ├── MemberRow.tsx
    │   ├── CreditCell.tsx
    │   ├── RowMenu.tsx
    │   ├── FooterRows.tsx
    │   ├── StatRow.tsx
    │   ├── AccessBanner.tsx
    │   └── labels.ts
    └── ui/
        ├── Button.tsx  Card.tsx  Badge.tsx  Toggle.tsx
        ├── SearchInput.tsx  Highlight.tsx  Tooltip.tsx
        └── Skeleton.tsx  ErrorBox.tsx  Toast.tsx
```

### The page itself

| File          | What it does                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `page.tsx`    | The page you see. It places the sidebar, the top bar, the two cards and the toast. It's a server component.              |
| `layout.tsx`  | The HTML around the page: the Inter font and the page title.                                                             |
| `globals.css` | The Figma colours as Tailwind theme tokens, three shadow levels, and a few table styles used in more than one component. |

### `types/`: what the data looks like

| File       | What it does                                                                                                                                                                                             |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts` | `CreditType` (the 6 keys), `CREDIT_TYPES` (the same keys as an array, used to loop over columns), `Credit` (allocated and used), `Pool` (purchased and used by former members), `Member` and `TeamData`. |

### `lib/`: the logic, no React

Plain functions: data in, answer out. Nothing on screen and no state, so they're easy to read and easy to test.

| File                       | What it does                                                                                                                                      |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data/Team.json`           | The fake data: 7 members and the 6 credit pools. The numbers add up in every column.                                                              |
| `api/api.ts`               | `fetchTeam()` pretends to be a server. It waits 800ms, returns a deep copy of the JSON, and throws on purpose if the URL has `?fail=1`.           |
| `allocation/allocation.ts` | All the maths: Left, Consumed, Remaining, Unallocated, what a member can use, the check on typed numbers, change detection, and the save payload. |
| `search/searchMatch.ts`    | Cleans the query, decides if a member matches, filters the list, and splits text into parts for highlighting.                                     |
| `utils/cn.ts`              | `cn()` joins class names; when two Tailwind classes clash, the last one wins.                                                                     |
| `utils/formatDate.ts`      | `2026-07-06` → `6 Jul 2026`, in UTC so the day doesn't shift in other time zones.                                                                 |

### `store/`: the memory

| File               | What it does                                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `useAllocation.ts` | The Zustand store: every piece of state and every action that changes it. Explained in [State design](#state-design). |

### `components/`: what you see

Components read from the store and draw. They don't hold business logic; they call the store or `lib/`.

**`layout/`**

| File            | What it does                                                                                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `PageShell.tsx` | Client component. Calls `load()` once when the page opens, adds the "unsaved changes" browser warning, and tells Motion to respect the OS "reduce motion" setting. |
| `Sidebar.tsx`   | The dark strip on the left. Static, just for looks.                                                                                                                |
| `Topbar.tsx`    | The "Profile & Settings" bar. Static, just for looks.                                                                                                              |

**`team/`: part 1**

| File                 | What it does                                                                                                                                                                                                                              |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ManageTeamCard.tsx` | The 3 tabs with counts (arrow keys move between them), the search box, and the member list with the Manager badge and dates. 7 skeleton rows while loading. On phones each member stacks into lines; from 1024px up it's a 5-column grid. |

**`credits/`: part 2, the main task**

| File                       | What it does                                                                                                                                                                  |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CreditAllocationCard.tsx` | The whole card: main switch, search, table, banner and page Cancel/Save. It works out Unallocated per column **once**, from all members, and passes it down.                  |
| `SummaryRows.tsx`          | The top 3 rows: Purchased, Consumed (red), Remaining (green).                                                                                                                 |
| `MemberRow.tsx`            | One member: name, email, crown for the manager, 6 credit cells and the ⋮ menu.                                                                                                |
| `CreditCell.tsx`           | One cell. View mode: the number, a pencil and "Credits Used". Edit mode: USED (read-only) + LEFT (input) with Cancel and Save, checked as you type. Enter saves, Esc cancels. |
| `RowMenu.tsx`              | The ⋮ menu. Opens with focus on the first item, arrow keys move, Esc closes, clicking outside closes.                                                                         |
| `FooterRows.tsx`           | The bottom 2 rows: Used by Former Members (with an info tooltip) and Unallocated (red if it goes negative while typing).                                                      |
| `StatRow.tsx`              | One read-only row of 6 numbers. The top 3 and bottom 2 rows all use it.                                                                                                       |
| `AccessBanner.tsx`         | The banner with the access text, the link and the switch. The link and the switch do the same thing, as in the Figma.                                                         |
| `labels.ts`                | The column names for each credit type.                                                                                                                                        |

**`ui/`: small reusable pieces**

These don't know anything about credits. Each one takes a `className` prop so a single use can be tweaked without changing the component.

| File              | What it does                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------- |
| `Button.tsx`      | Every button, in 4 styles (primary, soft, outline, ghost) and 2 sizes. Slight press animation.       |
| `Card.tsx`        | The white box both sections sit in.                                                                  |
| `Badge.tsx`       | The green "Manager" label.                                                                           |
| `Toggle.tsx`      | The on/off switch (`role="switch"`).                                                                 |
| `SearchInput.tsx` | The search box with a clear (×) button.                                                              |
| `Highlight.tsx`   | Wraps the matching letters in `<mark>`.                                                              |
| `Tooltip.tsx`     | Hover/focus popup. The text is always in the page for screen readers; the bubble is only the visual. |
| `Skeleton.tsx`    | Grey placeholder rows while loading. Rows fade one after another, bar widths vary.                   |
| `ErrorBox.tsx`    | Error message with a Retry button that calls `load()` again.                                         |
| `Toast.tsx`       | The message at the bottom ("Changes saved."), hides itself after 2.5 seconds.                        |

### Why it's split this way

- To change a formula, I only touch `lib/allocation`. To change how something looks, I only touch the component. Neither breaks the other.
- The maths has no React in it, so it's easy to read and easy to unit-test later.
- `page.tsx` stays a server component. Only the parts that need the browser are client components: `PageShell`, the two cards, the toast, and the UI pieces they use. The sidebar and top bar ship as plain HTML.

---

## How data flows

In short: the page loads data into the store, components read from the store, and every click calls a store action.

```
Page opens
  PageShell calls load()
  fetchTeam() waits 800ms and returns Team.json
  the store keeps members + pools, plus a deep copy called `saved`
  status becomes "ready", the skeleton goes away and the rows show up

Click the pencil on a cell
  startEdit()   opens the cell with the member's current Left
  updateDraft() stores each key you type
                → Unallocated updates on every keystroke
  saveCell()    checks the number, then Allocated = Used + Left
                → on screen only, nothing is final yet

Page Save
  saveAll()     console.log(payload), `saved` = current state, toast "Changes saved."

Page Cancel
  discardAll()  copies `saved` back, toast "Changes discarded."
```

---

## State design

In short: one store holds everything. A copy of the last saved state (`saved`) is kept so Cancel can go back to it, and anything being typed lives in `drafts`.

### Store shape

```ts
type AllocationState = {
  status: "loading" | "error" | "ready";
  error: string | null;

  members: Member[]; // what's on screen right now
  pools: Record<CreditType, Pool> | null; // purchased + used by former members
  allocationEnabled: boolean; // main switch
  unallocatedAccess: boolean; // banner switch

  saved: SavedCopy | null; // deep copy from the last page Save
  drafts: Record<string, string>; // open cells: { "j:domain": "10" }
  cellErrors: Record<string, string>; // error per cell after pressing Save

  teamQuery: string; // Manage Team search
  creditQuery: string; // credit table search
  activeTab: "members" | "pending" | "other";
  toast: string | null;
};
```

### Actions

| Action                                                         | What it changes                                                                                                       |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `load`                                                         | `status`, `members`, `pools`, `saved` (or `error`)                                                                    |
| `startEdit(id, type)`                                          | adds a draft with the member's current Left. Blocked when the main switch is off                                      |
| `updateDraft(id, type, text)`                                  | updates the draft, clears that cell's error                                                                           |
| `cancelEdit(id, type)`                                         | removes the draft and error                                                                                           |
| `saveCell(id, type)`                                           | validates; on error sets `cellErrors`, otherwise updates `members` and removes the draft                              |
| `resetMember(id)`                                              | puts one member back to `saved` (and fixes `pools` if they had been removed). Refuses with a toast if there's no room |
| `removeMember(id)`                                             | sets the member's allocation to 0 and moves their used credits to `usedByFormer` in `pools`                           |
| `toggleAllocation` / `toggleAccess`                            | flip the switches                                                                                                     |
| `discardAll`                                                   | copies `saved` back, clears drafts and errors, toast                                                                  |
| `saveAll`                                                      | refuses if a cell is open; otherwise logs the payload, updates `saved`, toast                                         |
| `setTeamQuery`, `setCreditQuery`, `setActiveTab`, `closeToast` | simple setters                                                                                                        |

### Selectors

Components select only what they need, so they re-render only when that piece changes:

```ts
const typedText = useAllocation((state) => state.drafts[cellKey]); // one cell's draft
const pools = useAllocation((state) => state.pools);
```

There's one shared selector, `hasChanges(state)`. It compares `members`, `pools` and the two switches against `saved`. It enables page Cancel/Save and turns on the leave-page warning.

### Why I structured it this way

- **`saved` as a deep copy.** Page Cancel just copies it back. `structuredClone` makes sure the live state and `saved` never share nested objects; otherwise editing one would silently edit the other.
- **`drafts` keyed by `"memberId:creditType"`.** Each open cell has its own entry, so several cells can be open at once, and drafts don't depend on which rows are on screen.
- **Drafts separate from `members`.** What's typed isn't real until it passes validation, so `members` only ever holds valid numbers.
- **Copy → change the copy → `set()`.** No action edits state in place, so React always sees a new object and re-renders correctly.
- **Two separate search queries.** Each card has its own search box in the design, so each filters its own list.

---

## How search works

In short: search decides which rows to show. It never changes the data, and it never loses what you were typing.

### Filtering

```ts
export function cleanSearchQuery(text: string) {
  return text.trim().toLowerCase();
}

// a member matches if the name, email or role contains the query
export function filterMatch(members: Member[], query: string) {
  return members.filter((m) => isSearchMatch(m, query));
}
```

- `"  NEHA  "` and `"neha"` both find Neha. An empty query shows everyone.
- `filterMatch` returns a new array of rows to draw. `members` in the store isn't touched.
- The summary rows and footer rows are drawn outside the filtered list, so they always stay.
- If nothing matches, a "No members match '…'" row shows.
- `highlightText()` splits the text into before / match / after, and `Highlight.tsx` wraps the match in `<mark>`.

### Edits survive searching (the Justin test)

Open Justin's Domain cell, type 10, search for "neha", then clear the search. The 10 is still there.

If the typed value lived in `useState` inside the cell, it would be lost: when search hides Justin's row, React unmounts the cell and its local state is gone. So the value lives in the store instead, and the cell reads it back by its key:

```ts
const cellKey = getDraftKey(member.id, creditType); // "j:domain"
const typedText = useAllocation((state) => state.drafts[cellKey]);
```

When Justin's row comes back, it reads the same draft, and the cell opens in edit mode with the 10.

While Justin is hidden, his draft is still counted in Unallocated, because the totals are worked out from all members, not just the visible ones:

```ts
// CreditAllocationCard.tsx
const visibleMembers = filterMatch(members, creditQuery); // only for drawing rows

for (const type of CREDIT_TYPES) {
  unallocatedByType[type] = getUnallocated(pools[type], members, type, drafts); // ALL members
}
```

The input only takes focus when you click the pencil, not every time it appears. That way a row coming back after a search doesn't pull the cursor out of the search box.

---

## Allocation logic

In short: for each credit type, the company bought some credits. Some are given to members, some were used by people who left, and the rest is Unallocated. Nobody can be given more than what's left.

All of it is in `lib/allocation/allocation.ts`.

### Formulas

| Number                   | Formula                                                   |
| ------------------------ | --------------------------------------------------------- |
| **Left** (one member)    | Allocated − Used                                          |
| **Consumed**             | everyone's Used + Used by Former Members                  |
| **Remaining**            | Purchased − Consumed                                      |
| **Unallocated**          | Purchased − everyone's Allocated − Used by Former Members |
| **Can use** (access on)  | Left + Unallocated                                        |
| **Can use** (access off) | Left                                                      |

### Example with the real data (Lookup/IDs)

|                                    |         |
| ---------------------------------- | ------- |
| Purchased                          | 500     |
| Given to the 7 members (Allocated) | 410     |
| Used by the 7 members              | 220     |
| Used by Former Members             | 40      |
| **Consumed** = 220 + 40            | **260** |
| **Remaining** = 500 − 260          | **240** |
| **Unallocated** = 500 − 410 − 40   | **50**  |

All 6 columns balance the same way:

| Credit type      | Purchased | Consumed | Remaining | Former | Unallocated |
| ---------------- | --------- | -------- | --------- | ------ | ----------- |
| Lookup/IDs       | 500       | 260      | 240       | 40     | 50          |
| Personality      | 300       | 123      | 177       | 25     | 55          |
| Domain Search    | 200       | 87       | 113       | 10     | 30          |
| Local Search     | 200       | 62       | 138       | 0      | 40          |
| Number of Lists  | 50        | 20       | 30        | 3      | 7           |
| No. of Tag Types | 30        | 13       | 17        | 2      | 4           |

### Editing a cell

The input asks for **Left**, not Allocated. On save:

```
new Allocated = Used + typed Left
```

That makes "a member's allocation can't go below what they've already used" true by design. The smallest valid input is 0, which makes Allocated equal to Used.

Example: Harsh has 80 allocated and has used 45, so the box opens with **35**. Type **60** and his allocation becomes 45 + 60 = **105**.

### Unallocated updates live

While a cell is open, the totals use the typed number instead of the saved one:

```ts
export function getLiveAllocated(member, creditType, drafts) {
  const credit = member.credits[creditType];
  const typedText = drafts[getDraftKey(member.id, creditType)];

  if (typedText !== undefined && isWholeNumber(typedText)) {
    return credit.used + Number(typedText); // what it WOULD be
  }
  return credit.allocated;
}
```

So in the Harsh example, Unallocated drops from 50 to **25** on every keystroke, before anything is saved. If you type too much, it goes negative and turns red as a warning, but the cell's Save won't accept it.

### Validation

| Rule                         | How it's checked                                        | Message                            |
| ---------------------------- | ------------------------------------------------------- | ---------------------------------- |
| Whole numbers, 0 or more     | `/^\d+$/` after trimming, so `-5`, `2.5` and `abc` fail | "Enter a whole number, 0 or more." |
| Unallocated can't go below 0 | Used + typed must fit in the room left                  | "Too many. At most N left here."   |
| Can't go below Used          | built in, because Allocated = Used + Left and Left ≥ 0  | n/a                                |

The room is everything not taken by anyone else:

```
room = Purchased − (everyone else's Allocated) − Used by Former Members
valid if: Used + typed ≤ room
most you can type = room − Used
```

For Harsh in Lookup: room = 500 − 330 − 40 = 130, so the most he can have left is 130 − 45 = **85**.

The same `validate()` runs on every keystroke (red border and message under the cell) and again when you press the cell's Save. An empty box is only flagged on Save, so clearing the field to retype doesn't flash an error.

### The access toggle

It changes what each member can **use**, never what they're allocated:

```ts
export function getUsable(credits, unallocated, accessOn) {
  const left = getLeft(credits);
  if (!accessOn) return left;
  return left + Math.max(unallocated, 0);
}
```

| Access switch | One member can use           |
| ------------- | ---------------------------- |
| On            | their own Left + Unallocated |
| Off           | only their own Left          |

Example: Neha has used all 50 of her Lookup credits, so her Left is 0. With the switch on she can still use **50** (the unallocated ones). With it off, **0**. This shows in the tooltip on each cell. The banner text changes to match.

### The main allocation toggle

When it's off, the table fades to 50% and gets the HTML `inert` attribute. Nothing inside can be clicked, focused or reached with Tab. The store's edit actions (start edit, reset, remove) also check `allocationEnabled`, so the lock isn't only visual.

### Row menu

**Remove from allocation**

- Allocated goes to 0 in every column.
- Credits they hadn't used go back to Unallocated.
- Credits they already used can't be un-spent, so they move to Used by Former Members.
- Consumed and Remaining stay the same, so the numbers still add up.

Example with Harsh in Lookup (allocated 80, used 45): Former Members 40 → **85**, Unallocated 50 → **85**, Consumed stays **260**.

**Reset allocation**

- Puts the member back to how they were at the last page Save, including undoing a Remove.
- If someone else has been given those credits in the meantime, resetting would push Unallocated below 0. In that case it refuses with "Can't reset: those credits were already given to someone else." and changes nothing.

---

## Loading, errors and saving

- **Loading:** both cards show skeleton rows with the same number of rows and columns as the real data (7 in the team table, 12 in the credit table), so nothing jumps when the data arrives.
- **Errors:** `?fail=1` makes the fake API throw. Both cards show the message and a Retry button that calls `load()` again.
- **Save:** Save and Cancel are disabled until something changes. Page Save prints this to the console and shows a toast:

```ts
{
  allocationEnabled: true,
  unallocatedAccess: true,
  pools: { lookup: { purchased: 500, usedByFormer: 40 }, ... },
  members: [{ id: "h", name: "Harsh", credits: { lookup: { allocated: 105, used: 45 }, ... } }, ...]
}
```

- **Leaving the page:** if there are unsaved changes or an open cell, the browser asks before closing or refreshing the tab.

---

## UI details

- **Responsive:** no sideways scroll on laptops and desktops (1024px and up). On smaller screens the credit table scrolls sideways inside its card with the Name column pinned, and the team table stacks each member into lines.
- **Keyboard:** Enter saves a cell and Esc cancels it; arrow keys move between tabs and menu items; Esc closes the menu; every control has a visible focus ring.
- **Accessibility basics:** labels on icon buttons, proper roles for tabs, menu, switches and alerts, and the toast is announced to screen readers.
- **Animations:** kept small (button press, switch knob, menu, tooltip, toast, skeleton, fade-in). They're turned down automatically if the OS asks for reduced motion. Typing and editing aren't animated, so they stay fast.

---

## Assumptions and trade-offs

**Clarified by email with Vignesh:**

- Cell Save only stages a change. Page Save makes it final.
- Reset allocation undoes the member's changes since the last page Save.
- Remove from allocation sets the member to 0. Their used credits move to "Used by Former Members" so Consumed and Remaining stay correct. I suggested this in my reply.

**My own calls:**

- **My own data.** The numbers in the design don't add up (for example, 571 used by former members out of 100 purchased), so I made 7 members whose numbers balance in every column.
- **Access off means no one can use the leftover credits**, as the brief says. The banner link keeps the Figma wording ("Change to only Manager Access"), but what it does follows the brief, and the banner text says so.
- **Page Save with a cell still open** asks you to save or cancel that cell first, so nothing is lost by accident.
- **Nothing is saved in the browser.** A refresh starts fresh from the fake API. The leave-page warning protects unsaved work instead of localStorage.
- **No Zustand provider.** The store is only filled in the browser (inside `useEffect`), so nothing is shared between server requests.
- **Change detection uses `JSON.stringify`.** It's one line and safe here, because `saved` is a deep copy of the same objects, so the key order always matches.
- **The table uses CSS grid, not an HTML `<table>`.** That gave me a Name column that stays in place when you scroll sideways, and the same markup for phone and desktop. The downside is that screen readers don't read it as a table.

### Bonus items

| Bonus                                        | Status   |
| -------------------------------------------- | -------- |
| Highlight matching text in search            | Done     |
| Enter saves a cell, Esc cancels              | Done     |
| Responsive, sideways scroll on small screens | Done     |
| Warn before leaving with unsaved changes     | Done     |
| Invite Members modal                         | Not done |
| Unit tests                                   | Not done |

---

## What I'd improve with more time

- **Invite Members modal** with email validation, adding the invited email to Pending Invites.
- **Accessibility.** I covered the basics, but with the time I had I couldn't go deeper. Next I'd give the credit table proper table roles for screen readers and test the page with one.
- **Unit tests** for `lib/allocation`. The functions are pure, so this is quick to add.
- **A real backend** instead of the fake API, with save errors, retries and real data.
