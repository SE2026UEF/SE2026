"use client";

import Link from "next/link";
import { useState } from "react";
import type { Clan } from "@/lib/coc";

type Props = {
  clan: Clan;
};

type MemberSortField = "role" | "rank" | "name" | "townHall" | "league" | "donated" | "received";
type SortDirection = "asc" | "desc";

function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

function formatEnum(value: string) {
  return value.replace(/([a-z])([A-Z])/g, "$1 $2");
}

function formatRole(role: string) {
  const labels: Record<string, string> = {
    leader: "Leader",
    coLeader: "Co-Leader",
    admin: "Elder",
    member: "Member",
  };
  return labels[role] ?? formatEnum(role);
}

const roleStyles: Record<string, string> = {
  leader: "border-rose-500/40 bg-rose-500/10 text-rose-300",
  coLeader: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  admin: "border-sky-500/40 bg-sky-500/10 text-sky-300",
  member: "border-slate-700 bg-slate-800 text-slate-300",
};

const roleOrder: Record<string, number> = {
  member: 1,
  admin: 2,
  coLeader: 3,
  leader: 4,
};

export default function ClanMembers({ clan }: Props) {
  const [memberSearch, setMemberSearch] = useState("");
  const [sortField, setSortField] = useState<MemberSortField>("rank");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const searchTerm = memberSearch.trim().toLowerCase();
  const visibleMembers = clan.members
    .filter((member) => !searchTerm || member.name.toLowerCase().includes(searchTerm))
    .sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case "role":
          comparison = (roleOrder[a.role] ?? 0) - (roleOrder[b.role] ?? 0);
          break;
        case "rank":
          comparison = a.clanRank - b.clanRank;
          break;
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "townHall":
          comparison = a.townHallLevel - b.townHallLevel;
          break;
        case "league":
          comparison = (a.league ?? "").localeCompare(b.league ?? "");
          break;
        case "donated":
          comparison = a.donations - b.donations;
          break;
        case "received":
          comparison = a.donationsReceived - b.donationsReceived;
          break;
      }

      if (comparison !== 0) return sortDirection === "asc" ? comparison : -comparison;
      return a.clanRank - b.clanRank;
    });

  function handleSort(field: MemberSortField) {
    if (sortField === field) {
      setSortDirection((direction) => (direction === "asc" ? "desc" : "asc"));
      return;
    }
    setSortField(field);
    setSortDirection("desc");
  }

  function sortHeader(field: MemberSortField, label: string) {
    const active = sortField === field;
    const direction = active ? sortDirection : "desc";
    return (
      <button type="button" onClick={() => handleSort(field)} aria-label={`Sort by ${label}, ${direction === "desc" ? "descending" : "ascending"}`} className="inline-flex items-center gap-1 text-left hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400">
        {label}
        <span aria-hidden="true" className="text-amber-400">
          {active ? (sortDirection === "desc" ? "↓" : "↑") : "↕"}
        </span>
      </button>
    );
  }

  return (
    <section aria-labelledby="clan-members-heading" className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80">
      <div className="flex flex-col gap-3 border-b border-slate-800 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
        <div>
          <h3 id="clan-members-heading" className="text-lg font-bold text-white">
            Clan members
            <span className="ml-2 text-sm font-medium text-slate-400">({clan.members.length})</span>
          </h3>
          <p className="mt-1 text-xs text-slate-400">Select a player to open their profile.</p>
        </div>
        <div>
          <label className="sr-only" htmlFor="clan-member-search">Search by player name</label>
          <input id="clan-member-search" type="search" value={memberSearch} onChange={(event) => setMemberSearch(event.target.value)} placeholder="Search by player name..." className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-amber-500 sm:w-64" />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-950/80 text-xs text-slate-400">
            <tr>
              <th scope="col" aria-sort={sortField === "rank" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 font-semibold">{sortHeader("rank", "#")}</th>
              <th scope="col" aria-sort={sortField === "name" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 font-semibold">{sortHeader("name", "Player")}</th>
              <th scope="col" aria-sort={sortField === "role" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 font-semibold">{sortHeader("role", "Role")}</th>
              <th scope="col" aria-sort={sortField === "townHall" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 font-semibold">{sortHeader("townHall", "TH")}</th>
              <th scope="col" aria-sort={sortField === "league" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 font-semibold">{sortHeader("league", "League")}</th>
              <th scope="col" aria-sort={sortField === "donated" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 text-right font-semibold">{sortHeader("donated", "Troops donated")}</th>
              <th scope="col" aria-sort={sortField === "received" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 text-right font-semibold">{sortHeader("received", "Troops received")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {visibleMembers.map((member) => (
              <tr key={member.tag} className="transition-colors hover:bg-slate-800/50">
                <td className="px-4 py-3 text-slate-400">{member.clanRank}</td>
                <td className="px-4 py-3">
                  <Link href={`/player?tag=${encodeURIComponent(member.tag)}`} aria-label={`View ${member.name}'s player profile`} className="group inline-flex flex-col rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400">
                    <span className="font-semibold text-white group-hover:text-amber-300">{member.name}</span>
                    <span className="font-mono text-xs text-slate-500 group-hover:text-amber-400">{member.tag}</span>
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-md border px-2 py-1 text-xs font-semibold ${roleStyles[member.role] ?? "border-slate-700 bg-slate-800 text-slate-300"}`}>
                    {formatRole(member.role)}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-200">{member.townHallLevel}</td>
                <td className="px-4 py-3 text-slate-200">{member.league ?? "Unranked"}</td>
                <td className="px-4 py-3 text-right font-semibold text-emerald-400">{formatNumber(member.donations)}</td>
                <td className="px-4 py-3 text-right font-semibold text-amber-400">{formatNumber(member.donationsReceived)}</td>
              </tr>
            ))}
            {visibleMembers.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-sm text-slate-400">
                  No members match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
