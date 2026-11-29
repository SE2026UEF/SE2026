import type { Village } from "@/lib/coc";

type Props = {
  heroes: Village["heroes"];
};

export default function PlayerHeroes({ heroes }: Props) {
  if (heroes.length === 0) return null;

  return (
    <section
      aria-label="Pelaajan sankarit"
      className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-2"
    >
      {heroes.map((hero) => {
        const progress = (hero.level / hero.maxLevel) * 100;

        return (
          <article
            key={hero.name}
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="text-xl font-bold text-white">{hero.name}</h3>
              <span className="shrink-0 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm font-bold text-amber-400">
                Lvl {hero.level} / {hero.maxLevel}
              </span>
            </div>

            <div
              className="h-3 overflow-hidden rounded-full border border-slate-800 bg-slate-950"
              role="progressbar"
              aria-label={`${hero.name} taso`}
              aria-valuenow={hero.level}
              aria-valuemin={0}
              aria-valuemax={hero.maxLevel}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-400"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="mt-2 text-right text-sm text-slate-400">
              {Math.round(progress)}% valmis
            </p>

            <div className="my-5 border-t border-slate-800" />

            <h4 className="mb-3 text-sm font-bold tracking-wide text-slate-500">
              KÄYTÖSSÄ OLEVAT VARUSTEET
            </h4>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {hero.equipment.map((equipment) => (
                <div
                  key={equipment.name}
                  className="rounded-xl border border-amber-600/70 bg-slate-950 p-3"
                >
                  <p className="font-semibold text-slate-200">
                    {equipment.name}
                  </p>
                  <p className="mt-1 text-sm font-bold text-amber-400">
                    Taso {equipment.level}/{equipment.maxLevel} ★
                  </p>
                </div>
              ))}
            </div>
          </article>
        );
      })}
    </section>
  );
}
