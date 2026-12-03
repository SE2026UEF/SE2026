import type { Clan } from "@/lib/coc";

type Props = {
  clan: Clan;
};

export default function ClanCapital({ clan }: Props) {
  return (
    <section
      aria-labelledby="clan-capital-card-heading"
      className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="clan-capital-card-heading"
            className="text-sm font-bold text-sky-300"
          >
            Clan Capital Districts ({clan.capital.districts.length})
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            District Hall Levels
          </p>
        </div>
        {clan.capital.hallLevel !== null && (
          <span className="shrink-0 rounded-md border border-purple-500/30 bg-purple-500/10 px-2 py-1 text-xs font-bold text-purple-300">
            Capital Hall {clan.capital.hallLevel}
          </span>
        )}
      </div>

      {clan.capital.districts.length > 0 ? (
        <div className="mt-5 space-y-3.5">
          {clan.capital.districts.map((district) => {
            const isMaxLevel =
              district.hallLevel >= district.maxHallLevel;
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
                  <span className="truncate font-semibold text-slate-100">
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
                  className="h-2 overflow-hidden rounded-full bg-slate-950"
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
                        : "bg-gradient-to-r from-sky-300 to-blue-500"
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
    </section>
  );
}
