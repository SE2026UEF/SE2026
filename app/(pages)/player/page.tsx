"use client";

import { useEffect, useRef, useState } from "react";
import { getUnitImageUrl, isSuperTroopName, type Village } from "@/lib/coc";
import CategoryHoverCards from "./components/CategoryHoverCards";
import PlayerAchievements from "./components/PlayerAchievements";
import PlayerHistory from "./components/PlayerHistory";
import PlayerProfileCard from "./components/PlayerProfileCard";
import ViewSwitcher, { LAST_PLAYER_TAG_STORAGE_KEY } from "../ViewSwitcher";
import type {
  HeistPoint,
  LeagueHistory,
  WarStarsPoint,
  XpPoint,
} from "../../types";

const DEFAULT_TAG = "#JRCL00VU";

export default function Home() {
  const tagInputRef = useRef<HTMLInputElement>(null);
  const [village, setVillage] = useState<Village | null>(null);
  const [xpHistory, setXpHistory] = useState<XpPoint[] | null>(null);
  const [heistHistory, setHeistHistory] = useState<HeistPoint[] | null>(null);
  const [warStarsHistory, setWarStarsHistory] = useState<WarStarsPoint[] | null>(null);
  const [leagueHistory, setLeagueHistory] = useState<LeagueHistory | null>(null);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [clanNotice, setClanNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function fetchVillage(input: string) {
    const cleaned = input.trim().replace(/^#/, "");
    if (!cleaned) return;

    setLoading(true);
    setError(null);
    setClanNotice(null);
    setVillage(null);
    setXpHistory(null);
    setHeistHistory(null);
    setWarStarsHistory(null);
    setLeagueHistory(null);
    setHistoryError(null);
    try {
      const base = `/api/player/${encodeURIComponent(cleaned)}`;
      const res = await fetch(base);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Search failed");
        return;
      }

      const rememberedTag =
        typeof data.tag === "string" && data.tag
          ? data.tag
          : `#${cleaned}`;
      window.localStorage.setItem(
        LAST_PLAYER_TAG_STORAGE_KEY,
        rememberedTag,
      );
      window.history.replaceState(
        null,
        "",
        `/player?tag=${encodeURIComponent(rememberedTag)}`,
      );
      setVillage(data);

      const [xpRes, heistRes, warStarsRes, leagueRes] = await Promise.all([
        fetch(`${base}/xp-history`),
        fetch(`${base}/heist-history`),
        fetch(`${base}/war-stars-history`),
        fetch(`${base}/league-history`),
      ]);
      const [xpData, heistData, warStarsData, leagueData] = await Promise.all([
        xpRes.json(),
        heistRes.json(),
        warStarsRes.json(),
        leagueRes.json(),
      ]);
      setXpHistory(xpRes.ok ? xpData.history : null);
      setHeistHistory(heistRes.ok ? heistData.history : null);
      setWarStarsHistory(warStarsRes.ok ? warStarsData.history : null);
      setLeagueHistory(leagueRes.ok ? leagueData : null);

      const failedHistoryRequests = [
        !xpRes.ok ? `XP (${xpRes.status})` : null,
        !heistRes.ok ? `Dark Elixir (${heistRes.status})` : null,
        !warStarsRes.ok ? `War Stars (${warStarsRes.status})` : null,
        !leagueRes.ok ? `League (${leagueRes.status})` : null,
      ].filter((message): message is string => Boolean(message));
      setHistoryError(
        failedHistoryRequests.length > 0
          ? `Loading histories failed: ${failedHistoryRequests.join(", ")}. Check database connection.`
          : null,
      );
    } catch {
      setError("Error connecting to server.");
      setHistoryError("Loading histories failed.");
    } finally {
      setLoading(false);
    }
  }

  const didAutoFetch = useRef(false);
  useEffect(() => {
    if (didAutoFetch.current) return;
    didAutoFetch.current = true;

    const requestedTag = new URLSearchParams(window.location.search).get("tag");
    const storedTag = window.localStorage.getItem(
      LAST_PLAYER_TAG_STORAGE_KEY,
    );
    const initialTag = requestedTag || storedTag || DEFAULT_TAG;
    if (tagInputRef.current) {
      tagInputRef.current.value = initialTag.startsWith("#")
        ? initialTag
        : `#${initialTag}`;
    }
    void fetchVillage(initialTag);
  }, []);

  function search(e: React.FormEvent) {
    e.preventDefault();
    void fetchVillage(tagInputRef.current?.value ?? DEFAULT_TAG);
  }

  return (
    <main
      className="min-h-screen bg-slate-950 bg-cover bg-center bg-fixed px-4 py-6 text-slate-100 sm:px-6 sm:py-10"
      style={{
        backgroundImage:
          "linear-gradient(rgba(2, 6, 23, 0.25), rgba(2, 6, 23, 0.75)), url('/images/backgrounds/2coc-bg.jpeg')",
      }}
    >
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-col items-center gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center">
          <h1 className="text-center text-xl font-black tracking-tight text-white sm:text-2xl lg:justify-self-start lg:text-left">
            Clash of Clans <span className="text-amber-500">Tracker</span>
          </h1>

          <ViewSwitcher
            activeView="player"
            clanTag={village ? village.clan?.tag ?? null : undefined}
            playerTag={village?.tag}
            onClanUnavailable={() =>
              setClanNotice("This player is not in a clan.")
            }
          />

          <form
            onSubmit={search}
            className="flex w-full max-w-md gap-2 rounded-xl border border-slate-700 bg-slate-900 p-1.5 lg:w-72 lg:justify-self-end"
          >
            <label htmlFor="tag" className="sr-only">
              Player tag
            </label>
            <input
              id="tag"
              ref={tagInputRef}
              defaultValue={DEFAULT_TAG}
              placeholder="#ABC123"
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-slate-500 sm:w-44"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-amber-400 disabled:cursor-wait disabled:opacity-60"
            >
              {loading ? "Searching…" : "Search"}
            </button>
          </form>
        </header>

        {error && (
          <p
            role="alert"
            className="mb-5 rounded-xl border border-rose-400/30 bg-rose-950/60 px-4 py-3 text-sm text-rose-200"
          >
            {error}
          </p>
        )}

        {clanNotice && (
          <p
            role="alert"
            className="mb-5 rounded-xl border border-amber-400/30 bg-amber-950/60 px-4 py-3 text-sm text-amber-200"
          >
            {clanNotice}
          </p>
        )}

        {loading && !village && (
          <p className="py-12 text-center text-sm text-slate-400">
            Searching player information…
          </p>
        )}

        {village && (
          <>
            <PlayerProfileCard village={village} />

            <CategoryHoverCards
              townHallLevel={village.townHallLevel}
              categories={[
                {
                  id: "heroes",
                  label: "Heroes",
                  barColorClass: "bg-amber-500",
                  textColorClass: "text-amber-400",
                  items: village.heroes.map((h) => ({
                    name: h.name,
                    level: h.level,
                    maxLevel: h.maxLevel,
                    imageUrl: getUnitImageUrl(h.name, "heroes"),
                    equipment: h.equipment,
                  })),
                },
                {
                  id: "troops",
                  label: "Troops",
                  barColorClass: "bg-sky-500",
                  textColorClass: "text-sky-400",
                  items: village.troops
                    .filter((t) => !isSuperTroopName(t.name))
                    .map((t) => ({
                      ...t,
                      imageUrl: getUnitImageUrl(t.name, "troops"),
                    })),
                },
                {
                  id: "spells",
                  label: "Spells",
                  barColorClass: "bg-purple-500",
                  textColorClass: "text-purple-400",
                  items: village.spells.map((s) => ({
                    ...s,
                    imageUrl: getUnitImageUrl(s.name, "spells"),
                  })),
                },
                {
                  id: "equipment",
                  label: "Equipment",
                  barColorClass: "bg-emerald-500",
                  textColorClass: "text-emerald-400",
                  items: village.heroEquipment.map((e) => ({
                    ...e,
                    imageUrl: getUnitImageUrl(e.name, "equipment"),
                  })),
                },
              ]}
            />
            <PlayerHistory
              xpHistory={xpHistory}
              heistHistory={heistHistory}
              warStarsHistory={warStarsHistory}
              leagueHistory={leagueHistory}
              historyError={historyError}
            />
            <PlayerAchievements achievements={village.achievements} />
          </>
        )}
      </div>
    </main>
  );
}