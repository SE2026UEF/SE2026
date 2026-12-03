"use client";

import Image from "next/image";
import type { Clan } from "@/lib/coc";
import ClanCapital from "./ClanCapital";
import ClanMembers from "./ClanMembers";
import ClanTopDonators from "./ClanTopDonators";

type Props = {
  clan: Clan;
};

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

export default function ClanOverview({ clan }: Props) {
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

        <article className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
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
        </article>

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

      <div className="grid gap-3 lg:grid-cols-2">
        <ClanTopDonators clan={clan} />
        <ClanCapital clan={clan} />
      </div>

      <ClanMembers clan={clan} />
    </section>
  );
}
