import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Clan } from "@/lib/coc";

type Props = {
  clan: Clan;
};

type MemberSortField =
  | "role"
  | "rank"
  | "name"
  | "townHall"
  | "league"
  | "donated"
  | "received";

type SortDirection = "asc" | "desc";

const clanTypeLabels: Record<string, string> = {
  open: "Open",
  inviteOnly: "Invite only",
  closed: "Closed",
};

const warFrequencyLabels: Record<string, string> = {
  always: "Always",
  moreThanOncePerWeek: "More than once per week",
  oncePerWeek: "Once per week",
  lessThanOncePerWeek: "Less than once per week",
  never: "Never",
};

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

export default function ClanOverview({ clan }: Props) {
  const [memberSearch, setMemberSearch] = useState("");
  const [sortField, setSortField] = useState<MemberSortField>("rank");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [capitalOpen, setCapitalOpen] = useState(false);
  useEffect(() => {
    if (!capitalOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setCapitalOpen(false);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [capitalOpen]);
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

      if (comparison !== 0) {
        return sortDirection === "asc" ? comparison : -comparison;
      }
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
      <button
        type="button"
        onClick={() => handleSort(field)}
        aria-label={`Sort by ${label}, ${direction === "desc" ? "descending" : "ascending"}`}
        className="inline-flex items-center gap-1 text-left hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
      >
        {label}
        <span aria-hidden="true" className="text-amber-400">
          {active ? (sortDirection === "desc" ? "↓" : "↑") : "↕"}
        </span>
      </button>
    );
  }

  const requirements = [
    clan.requiredTownHallLevel !== null
      ? `Min TH ${clan.requiredTownHallLevel}`
      : null,
    clan.requiredTrophies > 0
      ? `${formatNumber(clan.requiredTrophies)} trophies`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const warFrequency = clan.war.frequency
    ? warFrequencyLabels[clan.war.frequency] ?? formatEnum(clan.war.frequency)
    : "Unknown";

  return (
    <section
      aria-label={`Clan ${clan.name} information`}
      className="space-y-5"
    >
      <div className="grid gap-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-lg shadow-black/20 sm:p-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(19rem,0.9fr)] lg:items-center">
        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center self-center rounded-2xl border border-slate-700 bg-slate-950 p-2 sm:self-auto">
            {clan.badgeUrl ? (
              <Image
                src={clan.badgeUrl}
                alt={`${clan.name} badge`}
                width={64}
                height={64}
                unoptimized
                className="h-full w-full object-contain"
              />
            ) : (
              <span aria-hidden="true" className="text-4xl">
                🛡️
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h2 className="break-words text-2xl font-black tracking-tight text-white sm:text-3xl">
                {clan.name}
              </h2>
              <span className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-xs text-slate-300">
                {clan.tag}
              </span>
              <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1 text-xs font-bold text-amber-300">
                Level {clan.level}
              </span>
            </div>

            {clan.description && (
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {clan.description}
              </p>
            )}

            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              {clan.war.league && (
                <span className="rounded-lg border border-amber-500/25 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-amber-300">
                  Clan War League · {clan.war.league}
                </span>
              )}
              {clan.capital.league && (
                <span className="rounded-lg border border-sky-500/25 bg-slate-950 px-2.5 py-1 text-xs font-semibold text-sky-300">
                  Clan Capital · {clan.capital.league}
                </span>
              )}
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-slate-800 bg-slate-950/80 p-4 sm:p-5">
          <div className="min-w-0">
            <dt className="text-xs text-slate-500">Location</dt>
            <dd className="mt-0.5 truncate text-sm font-semibold text-slate-100">
              {clan.location ?? "Unknown"}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-slate-500">Language</dt>
            <dd className="mt-0.5 truncate text-sm font-semibold text-slate-100">
              {clan.chatLanguage ?? "Unknown"}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-slate-500">War frequency</dt>
            <dd className="mt-0.5 truncate text-sm font-semibold text-amber-300">
              {warFrequency}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-slate-500">Type</dt>
            <dd className="mt-0.5 truncate text-sm font-semibold text-slate-100">
              {clanTypeLabels[clan.type] ?? formatEnum(clan.type)}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-slate-500">Requirements</dt>
            <dd className="mt-0.5 truncate text-sm font-semibold text-emerald-300">
              {requirements || "None"}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-slate-500">Members</dt>
            <dd className="mt-0.5 text-sm font-semibold text-slate-100">
              {clan.memberCount} / 50
            </dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <h3 className="text-xs font-medium text-slate-400">War statistics</h3>
          <p className="mt-2 text-xl font-black">
            <span className="text-emerald-400">{clan.war.wins} W</span>
            <span className="text-slate-600"> / </span>
            <span className="text-rose-400">{clan.war.losses} L</span>
            <span className="text-slate-600"> / </span>
            <span className="text-slate-300">{clan.war.ties} T</span>
          </p>
          <p className="mt-1 text-xs text-amber-300">
            {clan.war.league ?? "No war league"}
          </p>
        </article>

        <article className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <h3 className="text-xs font-medium text-slate-400">Clan points</h3>
          <p className="mt-2 text-2xl font-black text-white">
            {formatNumber(clan.points)}
          </p>
          <p className="mt-1 text-xs text-slate-400">Clan level {clan.level}</p>
        </article>

        <button
          type="button"
          onClick={() => setCapitalOpen(true)}
          aria-haspopup="dialog"
          className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 text-left transition hover:border-purple-500/50 hover:bg-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
        >
          <h3 className="text-xs font-medium text-slate-400">Clan Capital</h3>
          <p className="mt-2 text-2xl font-black text-purple-400">
            {formatNumber(clan.capital.points)}
          </p>
          <p className="mt-1 text-xs text-sky-300">
            {clan.capital.hallLevel !== null
              ? `Capital Hall ${clan.capital.hallLevel} · `
              : ""}
            {clan.capital.league ?? "No capital league"}
          </p>
        </button>

        <article className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <h3 className="text-xs font-medium text-slate-400">Member count</h3>
          <p className="mt-2 text-2xl font-black text-white">
            {clan.memberCount} / 50
          </p>
          <p className="mt-1 text-xs text-emerald-300">
            {clan.chatLanguage ?? "Language unknown"}
          </p>
        </article>
      </div>

      {capitalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCapitalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="clan-capital-dialog-title"
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-4 shadow-2xl shadow-black/50 sm:p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="clan-capital-dialog-title"
                  className="text-lg font-black text-white"
                >
                  Clan Capital Districts ({clan.capital.districts.length} districts)
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  District hall levels
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {clan.capital.hallLevel !== null && (
                  <span className="rounded-lg border border-purple-500/30 bg-purple-500/10 px-2.5 py-1.5 text-xs font-bold text-purple-300">
                    Capital Hall {clan.capital.hallLevel}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setCapitalOpen(false)}
                  aria-label="Close Clan Capital"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 text-slate-300 transition hover:border-slate-500 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-400"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {clan.capital.districts.length > 0 ? (
              <div className="mt-5 space-y-4">
                {clan.capital.districts.map((district) => {
                  const isMaxLevel = district.hallLevel >= district.maxHallLevel;
                  const progress =
                    district.maxHallLevel > 0
                      ? Math.min(
                          100,
                          (district.hallLevel / district.maxHallLevel) * 100,
                        )
                      : 0;

                  return (
                    <div key={district.id}>
                      <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                        <span className="font-semibold text-slate-100">
                          {district.name}
                        </span>
                        <span
                          className={`shrink-0 font-bold ${
                            isMaxLevel ? "text-amber-400" : "text-sky-400"
                          }`}
                        >
                          {district.hallLevel}/{district.maxHallLevel}
                        </span>
                      </div>
                      <div
                        className="h-2.5 overflow-hidden rounded-full bg-slate-950"
                        role="progressbar"
                        aria-label={`${district.name} level`}
                        aria-valuemin={0}
                        aria-valuemax={district.maxHallLevel}
                        aria-valuenow={district.hallLevel}
                      >
                        <div
                          className={`h-full rounded-full ${
                            isMaxLevel
                              ? "bg-gradient-to-r from-yellow-300 to-orange-500"
                              : "bg-gradient-to-r from-sky-300 to blue-500"
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-5 rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-400">
                District data is unavailable.
              </p>
            )}
          </div>
        </div>
      )}

      <section
        aria-labelledby="clan-members-heading"
        className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/80"
      >
        <div className="flex flex-col gap-3 border-b border-slate-800 p-4 sm:flex-row sm:items-end sm:justify-between sm:p-5">
          <div>
            <h3
              id="clan-members-heading"
              className="text-lg font-bold text-white"
            >
              Clan members
              <span className="ml-2 text-sm font-medium text-slate-400">
                ({clan.members.length})
              </span>
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Select a player to open their profile.
            </p>
          </div>
          <div>
            <label className="sr-only" htmlFor="clan-member-search">
              Search by player name
            </label>
            <input
              id="clan-member-search"
              type="search"
              value={memberSearch}
              onChange={(event) => setMemberSearch(event.target.value)}
              placeholder="Search by player name..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500 focus:border-amber-500 sm:w-64"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-950/80 text-xs text-slate-400">
              <tr>
                <th scope="col" aria-sort={sortField === "rank" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 font-semibold">
                  {sortHeader("rank", "#")}
                </th>
                <th scope="col" aria-sort={sortField === "name" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 font-semibold">
                  {sortHeader("name", "Player")}
                </th>
                <th scope="col" aria-sort={sortField === "role" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 font-semibold">
                  {sortHeader("role", "Role")}
                </th>
                <th scope="col" aria-sort={sortField === "townHall" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 font-semibold">
                  {sortHeader("townHall", "TH")}
                </th>
                <th scope="col" aria-sort={sortField === "league" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 font-semibold">
                  {sortHeader("league", "League")}
                </th>
                <th scope="col" aria-sort={sortField === "donated" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 text-right font-semibold">
                  {sortHeader("donated", "Troops donated")}
                </th>
                <th scope="col" aria-sort={sortField === "received" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"} className="px-4 py-3 text-right font-semibold">
                  {sortHeader("received", "Troops received")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {visibleMembers.map((member) => (
                <tr
                  key={member.tag}
                  className="transition-colors hover:bg-slate-800/50"
                >
                  <td className="px-4 py-3 text-slate-400">
                    {member.clanRank}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/player?tag=${encodeURIComponent(member.tag)}`}
                      aria-label={`View ${member.name}'s player profile`}
                      className="group inline-flex flex-col rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                    >
                      <span className="font-semibold text-white group-hover:text-amber-300">
                        {member.name}
                      </span>
                      <span className="font-mono text-xs text-slate-500 group-hover:text-amber-400">
                        {member.tag}
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-md border px-2 py-1 text-xs font-semibold ${
                        roleStyles[member.role] ??
                        "border-slate-700 bg-slate-800 text-slate-300"
                      }`}
                    >
                      {formatRole(member.role)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-200">
                    {member.townHallLevel}
                  </td>
                  <td className="px-4 py-3 text-slate-200">
                    {member.league ?? "Unranked"}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-emerald-400">
                    {formatNumber(member.donations)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-amber-400">
                    {formatNumber(member.donationsReceived)}
                  </td>
                </tr>
              ))}
              {visibleMembers.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-8 text-center text-sm text-slate-400"
                  >
                    No members match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </section>
  );
}
