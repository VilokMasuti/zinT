"use client";

import Badge from "@/app/components/ui/Badge";
import Button from "@/app/components/ui/Button";
import Card from "@/app/components/ui/Card";
import ErrorBox from "@/app/components/ui/ErrorBox";
import Highlight from "@/app/components/ui/Highlight";
import SearchInput from "@/app/components/ui/SearchInput";
import SkeletonRows from "@/app/components/ui/Skeleton";
import { filterMatch } from "@/app/lib/search/searchMatch";
import { cn } from "@/app/lib/utils/cn";
import { formatDate } from "@/app/lib/utils/formatDate";
import { useAllocation } from "@/app/store/useAllocation";
import { EllipsisVertical, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useRef, type KeyboardEvent } from "react";

type TabId = "members" | "pending" | "other";

export default function ManageTeamCard() {
  const status = useAllocation((state) => state.status);
  const members = useAllocation((state) => state.members);
  const teamQuery = useAllocation((state) => state.teamQuery);
  const setTeamQuery = useAllocation((state) => state.setTeamQuery);
  const activeTab = useAllocation((state) => state.activeTab);
  const setActiveTab = useAllocation((state) => state.setActiveTab);

  // refs so arrow keys can jump focus between tabs
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // only what we SHOW. search never touches the real list
  const visibleMembers = filterMatch(members, teamQuery);

  // short labels for phones, the long ones dont fit
  const tabs: { id: TabId; label: string; short: string; count: number }[] = [
    {
      id: "members",
      label: "Team Members",
      short: "Members",
      count: members.length,
    },
    { id: "pending", label: "Pending Invites", short: "Pending", count: 0 },
    { id: "other", label: "Other Invites", short: "Other", count: 0 },
  ];

  // left/right arrows move between tabs
  function handleTabKey(event: KeyboardEvent, index: number) {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft")
      next = (index - 1 + tabs.length) % tabs.length;
    if (next === index) return;

    setActiveTab(tabs[next].id);
    tabRefs.current[next]?.focus();
  }

  // one empty message for every nothing-to-show case
  let emptyText = "";
  if (activeTab === "pending") emptyText = "No pending invites.";
  if (activeTab === "other") emptyText = "No other invites.";
  if (activeTab === "members" && visibleMembers.length === 0) {
    emptyText = `No members match '${teamQuery.trim()}'`;
  }

  return (
    <Card aria-labelledby="manage-team-title">
      <h2 id="manage-team-title" className="text-base font-semibold uppercase">
        Manage Team
      </h2>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Team lists"
          className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto"
        >
          {tabs.map((tab, index) => {
            const isActive = activeTab === tab.id;
            return (
              <Button
                key={tab.id}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                id={`tab-${tab.id}`}
                role="tab"
                aria-selected={isActive}
                aria-controls="team-panel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(event) => handleTabKey(event, index)}
                variant={isActive ? "primary" : "ghost"}
                className={cn("px-2 sm:px-4", !isActive && "bg-tab")}
              >
                <span className="sm:hidden">{tab.short}</span>
                <span className="hidden sm:inline">{tab.label}</span>
                <span
                  className={cn(
                    "num min-w-5 rounded-full px-1.5 text-[11px] font-semibold",
                    isActive
                      ? "bg-white text-brand"
                      : "bg-tab-badge text-muted",
                  )}
                >
                  {tab.count}
                </span>
              </Button>
            );
          })}
        </div>

        <div className="ml-auto flex w-full items-center gap-2 sm:w-auto">
          <SearchInput
            value={teamQuery}
            onChange={setTeamQuery}
            label="Search team members"
            className="flex-1 sm:w-72 sm:flex-none"
          />

          <Button
            disabled
            aria-label="Invite Members"
            className="shrink-0 px-3"
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">Invite Members</span>
          </Button>
        </div>
      </div>

      <div
        id="team-panel"
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        className="mt-4 overflow-hidden rounded-xl border border-line"
      >
        <div className="table-head hidden h-11 lg:team-grid">
          <span>Name</span>
          <span>Email</span>
          <span>Role</span>
          <span>Added On</span>
          <span className="sr-only">Actions</span>
        </div>

        {status === "loading" && (
          <SkeletonRows
            rows={7}
            columns={4}
            className="px-4 lg:min-h-12 lg:team-grid"
          />
        )}

        {status === "error" && <ErrorBox />}

        {status === "ready" && emptyText !== "" && (
          <p className="px-4 py-8 text-center text-sm text-muted lg:row-line">
            {emptyText}
          </p>
        )}

        {status === "ready" && activeTab === "members" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, ease: "easeIn" }}
          >
            {visibleMembers.map((member, index) => (
              // stacked on phones, 5 column grid from lg
              <div
                key={member.id}
                data-testid="team-row"
                className={cn(
                  "grid gap-0.5 px-4 py-3 text-sm lg:min-h-12 lg:team-grid lg:row-line",
                  index > 0 && "row-line",
                )}
              >
                <Highlight
                  text={member.name}
                  query={teamQuery}
                  className="font-medium text-navy"
                />
                <Highlight
                  text={member.email}
                  query={teamQuery}
                  className="truncate text-brand"
                />
                <span className="flex items-center gap-3 lg:gap-6">
                  <Highlight
                    className="font-medium text-navy"
                    text={member.role}
                    query={teamQuery}
                  />
                  {member.isManager && <Badge>Manager</Badge>}
                </span>
                <span className="num font-medium text-navy">
                  {formatDate(member.addedOn)}
                </span>

                <EllipsisVertical className="hidden size-4 text-navy lg:block" />
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </Card>
  );
}
