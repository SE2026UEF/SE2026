"use client";

import { useState, type FormEvent } from "react";
import type { Clan } from "@/lib/coc";
import ViewSwitcher from "../ViewSwitcher";

export default function ClanPage() {
  const [tag, setTag] = useState("");
  const [clan, setClan] = useState<Clan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function fetchClan(input: string) {
    const cleaned = input.trim().replace(/^#/, "");
    if (!cleaned) return;

    setLoading(true);
    setError(null);
    setClan(null);
    try {
      const response = await fetch(`/api/clan/${encodeURIComponent(cleaned)}`);
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Clan search failed");
        return;
      }
      setClan(data);
    } catch {
      setError("Error connecting to server.");
    } finally {
      setLoading(false);
    }
  }

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void fetchClan(tag);
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-col items-center gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center">
          <h1 className="text-center text-xl font-black tracking-tight text-white sm:text-2xl lg:justify-self-start lg:text-left">
            Clash of Clans <span className="text-amber-500">Tracker</span>
          </h1>
          <ViewSwitcher activeView="clan" />
          <form
            onSubmit={search}
            className="flex w-full max-w-md gap-2 rounded-xl border border-slate-700 bg-slate-900 p-1.5 lg:w-72 lg:justify-self-end"
          >
            <label htmlFor="clan-tag" className="sr-only">
              Clan tag
            </label>
            <input
              id="clan-tag"
              value={tag}
              onChange={(event) => setTag(event.target.value)}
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

        {loading && !clan && (
          <p className="py-12 text-center text-sm text-slate-400">
            Searching clan information…
          </p>
        )}

        {clan && (
          <section
            aria-label={`Clan ${clan.name} information`}
            className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 sm:p-8"
          >
            <h2 className="text-2xl font-black text-white">{clan.name}</h2>
            <p className="mt-1 font-mono text-sm text-slate-400">
              {clan.tag} · Level {clan.level}
            </p>
            {clan.description && (
              <p className="mt-4 whitespace-pre-wrap text-sm text-slate-300">
                {clan.description}
              </p>
            )}
            <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-slate-400">Members</dt>
                <dd className="mt-1 font-bold text-white">{clan.memberCount}/50</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Clan points</dt>
                <dd className="mt-1 font-bold text-white">
                  {clan.points.toLocaleString("fi-FI")}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">War wins</dt>
                <dd className="mt-1 font-bold text-white">{clan.war.wins}</dd>
              </div>
            </dl>
          </section>
        )}
      </div>
    </main>
  );
}
