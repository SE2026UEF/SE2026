"use client";

import { useState } from "react";
import type { Achievement } from "@/lib/coc";

type Props = {
  achievements: Achievement[];
};

const formatNumber = (n: number) => n.toLocaleString("fi-FI");
const INITIAL_VISIBLE_COUNT = 5;

export default function PlayerAchievements({ achievements }: Props) {
  const [showAll, setShowAll] = useState(false);

  if (achievements.length === 0) return null;

  const visibleAchievements = showAll
    ? achievements
    : achievements.slice(0, INITIAL_VISIBLE_COUNT);

  return (
    <section
      aria-label="Pelaajan saavutukset"
      className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/70 to-slate-950 mt-6"
    >
      <h2 className="border-b border-slate-800 px-5 py-4 text-lg font-black text-white sm:px-8 sm:text-xl">
        Poimitut saavutukset <span className="text-slate-200">(Achievements)</span>
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] table-fixed border-collapse">
          <thead>
            <tr className="text-left">
              <th className="w-[45%] px-5 py-4 text-sm font-bold text-slate-300 sm:px-8">
                Saavutus
              </th>
              <th className="w-[20%] px-4 py-4 text-center text-sm font-bold text-slate-300">
                Tähdet
              </th>
              <th className="w-[35%] px-5 py-4 text-right text-sm font-bold text-slate-300 sm:px-8">
                Nykyarvo / Tavoite
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleAchievements.map((achievement, index) => (
              <tr
                key={`${achievement.name}-${achievement.target}-${achievement.value}-${index}`}
                className="border-t border-slate-800"
              >
                <td className="px-5 py-3.5 sm:px-8">
                  <p className="font-bold text-slate-100">{achievement.name}</p>
                  {achievement.info && (
                    <p className="mt-0.5 truncate text-sm text-slate-500">
                      {achievement.info}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3.5 text-center text-xl leading-none tracking-[0.08em]">
                  {[1, 2, 3].map((star) => (
                    <span
                      key={star}
                      aria-label={star <= achievement.stars ? "Saavutettu" : "Ei saavutettu"}
                      className={star <= achievement.stars ? "text-amber-400" : "text-slate-700"}
                    >
                      ★
                    </span>
                  ))}
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-sm text-slate-300 sm:px-8">
                  {formatNumber(achievement.value)}
                  {achievement.target > 0 && (
                    <span className="text-slate-500">
                      {" "}/ {formatNumber(achievement.target)}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {achievements.length > INITIAL_VISIBLE_COUNT && (
        <div className="border-t border-slate-800 px-5 py-4 text-center">
          <button
            type="button"
            onClick={() => setShowAll((current) => !current)}
            aria-expanded={showAll}
            className="rounded-lg border border-slate-800 bg-slate-800 px-4 py-2 text-sm font-bold text-slate-200 transition hover:border-sky-400 hover:text-sky-300"
          >
            {showAll
              ? "Näytä vähemmän"
              : `Näytä kaikki (${achievements.length})`}
          </button>
        </div>
      )}
    </section>
  );
}
