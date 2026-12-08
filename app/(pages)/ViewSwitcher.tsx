import Link from "next/link";
import { useSyncExternalStore } from "react";

type Props = {
  activeView: "player" | "clan";
  clanTag?: string | null;
  playerTag?: string | null;
  onClanUnavailable?: () => void;
};

export const LAST_PLAYER_TAG_STORAGE_KEY = "lastPlayerTag";

function subscribeToPlayerTag(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getStoredPlayerTag() {
  return window.localStorage.getItem(LAST_PLAYER_TAG_STORAGE_KEY);
}

function getServerPlayerTag() {
  return null;
}

export default function ViewSwitcher({
  activeView,
  clanTag,
  playerTag,
  onClanUnavailable,
}: Props) {
  const storedPlayerTag = useSyncExternalStore(
    subscribeToPlayerTag,
    getStoredPlayerTag,
    getServerPlayerTag,
  );

  const rememberedPlayerTag = playerTag ?? storedPlayerTag;

  return (
    <nav
      aria-label="Choose player or clan"
      className="flex w-full max-w-xs rounded-xl border border-slate-700 bg-slate-900 p-1 lg:w-auto lg:justify-self-center"
    >
      {([
        {
          id: "player",
          href: rememberedPlayerTag
            ? `/player?tag=${encodeURIComponent(rememberedPlayerTag)}`
            : "/player",
          label: "Player",
        },
        { id: "clan", href: "/clan", label: "Clan" },
      ] as const).map((view) => (
        <Link
          key={view.id}
          href={
            view.id === "clan" && clanTag
              ? `/clan?tag=${encodeURIComponent(clanTag)}`
              : view.href
          }
          onClick={
            view.id === "clan" &&
            activeView === "player" &&
            clanTag === null &&
            onClanUnavailable
              ? (event) => {
                  event.preventDefault();
                  onClanUnavailable();
                }
              : undefined
          }
          aria-current={activeView === view.id ? "page" : undefined}
          className={`flex-1 rounded-lg px-5 py-2 text-center text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 lg:flex-none ${
            activeView === view.id
              ? "bg-amber-500 text-slate-950 shadow-sm shadow-amber-950/30"
              : "text-slate-300 hover:bg-slate-800"
          }`}
        >
          {view.label}
        </Link>
      ))}
    </nav>
  );
}
