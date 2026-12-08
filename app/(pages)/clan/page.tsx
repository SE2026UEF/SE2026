"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { Clan } from "@/lib/coc";
import ClanOverview from "./components/ClanOverview";
import ViewSwitcher from "../ViewSwitcher";

export default function ClanPage() {
  const [clan, setClan] = useState<Clan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const tagInputRef = useRef<HTMLInputElement>(null);

  const requestClan = useCallback(async (input: string) => {
    const cleaned = input.trim().replace(/^#/, "");
    if (!cleaned) {
      throw new Error("Enter a clan tag.");
    }

    const response = await fetch(`/api/clan/${encodeURIComponent(cleaned)}`);
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error ?? "Clan search failed");
    }

    return data as Clan;
  }, []);

  const fetchClan = useCallback(
    async (input: string) => {
      const cleaned = input.trim().replace(/^#/, "");
      if (!cleaned) return;

      setLoading(true);
      setError(null);
      setClan(null);
      try {
        setClan(await requestClan(cleaned));
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Error connecting to server.",
        );
      } finally {
        setLoading(false);
      }
    },
    [requestClan],
  );

  const didReadInitialTag = useRef(false);
  useEffect(() => {
    if (didReadInitialTag.current) return;
    didReadInitialTag.current = true;

    const initialTag = new URLSearchParams(window.location.search).get("tag");
    if (!initialTag) return;

    if (tagInputRef.current) {
      tagInputRef.current.value = initialTag.startsWith("#")
        ? initialTag
        : `#${initialTag}`;
    }
    void requestClan(initialTag)
      .then(setClan)
      .catch((requestError: unknown) => {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Error connecting to server.",
        );
      });
  }, [requestClan]);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void fetchClan(tagInputRef.current?.value ?? "");
  }

  return (
    <main
      className="min-h-screen bg-slate-950 bg-cover bg-center bg-fixed px-4 py-6 text-slate-100 sm:px-6 sm:py-10"
      style={{
        backgroundImage:
          "linear-gradient(rgba(2, 6, 23, 0.1), rgba(2, 6, 23, 0.96)), url('/images/backgrounds/coc-bg.jpeg')",
      }}
    >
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
              ref={tagInputRef}
              defaultValue=""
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

        {clan && <ClanOverview clan={clan} />}
      </div>
    </main>
  );
}
