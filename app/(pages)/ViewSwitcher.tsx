import Link from "next/link";

type Props = {
  activeView: "player" | "clan";
};

const views = [
  { id: "player", href: "/player", label: "Player" },
  { id: "clan", href: "/clan", label: "Clan" },
] as const;

export default function ViewSwitcher({ activeView }: Props) {
  return (
    <nav
      aria-label="Choose player or clan"
      className="flex w-full max-w-xs rounded-xl border border-slate-700 bg-slate-900 p-1 lg:w-auto lg:justify-self-center"
    >
      {views.map((view) => (
        <Link
          key={view.id}
          href={view.href}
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
