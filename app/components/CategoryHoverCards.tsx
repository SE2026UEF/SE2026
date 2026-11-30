"use client";

import Image from "next/image";
import { useState } from "react";
import type { HeroEquipment } from "@/lib/coc";

export type CategoryUnit = {
  name: string;
  level: number;
  maxLevel: number;
  imageUrl?: string;
  equipment?: HeroEquipment[];
};

export type ArmyCategory = {
  id: "heroes" | "troops" | "spells" | "equipment";
  label: string;
  barColorClass: string;
  textColorClass: string;
  items: CategoryUnit[];
};

function calcCompletionPercent(current: number, max: number): number {
  if (max <= 0) return 0;
  return Math.min(100, Math.round((current / max) * 100));
}

function calcCategoryPercent(items: CategoryUnit[]): number {
  if (items.length === 0) return 0;
  const current = items.reduce((sum, item) => sum + item.level, 0);
  const max = items.reduce((sum, item) => sum + item.maxLevel, 0);
  return calcCompletionPercent(current, max);
}

export default function CategoryHoverCards({
  townHallLevel,
  categories,
}: {
  townHallLevel: number;
  categories: ArmyCategory[];
}) {
  const [hoveredId, setHoveredId] = useState<ArmyCategory["id"] | null>(null);
  const [pinnedId, setPinnedId] = useState<ArmyCategory["id"] | null>(null);

  const activeId = pinnedId ?? hoveredId;
  const activeCategory = categories.find((c) => c.id === activeId) ?? null;

  return (
    <section className="mt-6 w-full rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-lg sm:p-6">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-white sm:text-xl">
          Kylän valmiusaste (TH{townHallLevel} Completion %)
        </h2>
        <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
          Kokonaisedistyminen laskettuna API:n level- ja maxLevel-kentistä • Vie hiiri päälle tai klikkaa lukitaksesi
        </p>
      </div>

      {/* 4 KATEGORIAKORTTIA RINNAKKAIN */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat) => {
          const pct = calcCategoryPercent(cat.items);
          const isActive = activeId === cat.id;
          const isPinned = pinnedId === cat.id;

          return (
            <button
              key={cat.id}
              type="button"
              onMouseEnter={() => setHoveredId(cat.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === cat.id ? null : prev))}
              onFocus={() => setHoveredId(cat.id)}
              onBlur={() => setHoveredId((prev) => (prev === cat.id ? null : prev))}
              onClick={() => setPinnedId((prev) => (prev === cat.id ? null : cat.id))}
              aria-expanded={isActive}
              className={`w-full rounded-xl border p-4 text-left transition ${
                isActive
                  ? "border-amber-400/70 bg-slate-950 ring-1 ring-amber-400/40"
                  : "border-slate-800 bg-slate-950/75 hover:border-slate-700 hover:bg-slate-950"
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-100 sm:text-base">{cat.label}</span>
                <span className={`text-base font-extrabold sm:text-lg ${cat.textColorClass}`}>
                  {pct} %
                </span>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${cat.barColorClass}`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                <span>{cat.items.length} kohdetta</span>
                <span>{isPinned ? "Lukittu" : "Hover / klikkaa"}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* HOVER- / VALINTAESIKATSELU */}
      {activeCategory && (
        <div
          onMouseEnter={() => setHoveredId(activeCategory.id)}
          onMouseLeave={() => setHoveredId(null)}
          className="mt-4 rounded-xl border border-slate-700/90 bg-slate-950 p-4 sm:p-5"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-white">
                {activeCategory.label} ({activeCategory.items.length})
              </h3>
              <p className="text-xs text-slate-400">
                Valmiusaste: {calcCategoryPercent(activeCategory.items)} %
              </p>
            </div>

            {pinnedId === activeCategory.id && (
              <button
                type="button"
                onClick={() => setPinnedId(null)}
                className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
              >
                Vapauta lukitus
              </button>
            )}
          </div>

          {activeCategory.items.length === 0 ? (
            <p className="text-xs text-slate-400">Ei kohteita tässä kategoriassa.</p>
          ) : activeCategory.id === "heroes" ? (
            /* UUSI SANKARIKORTTITYYLI: VASEN PALKISTO + OIKEA VARUSTENIPPU */
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              {activeCategory.items.map((hero, idx) => {
                const heroPct = calcCompletionPercent(hero.level, hero.maxLevel);
                const isHeroMax = hero.level >= hero.maxLevel;

                return (
                  <article
                    key={`${hero.name}-${idx}`}
                    className={`flex flex-col justify-between gap-3.5 rounded-xl border p-4 transition ${
                      isHeroMax
                        ? "border-amber-500/35 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/20"
                        : "border-slate-800 bg-slate-900/85"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {hero.imageUrl ? (
                          <Image
                            src={hero.imageUrl}
                            alt={hero.name}
                            width={44}
                            height={44}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                            className="h-11 w-11 shrink-0 rounded-xl border border-slate-700/80 bg-slate-950 object-contain p-1"
                            loading="lazy"
                          />
                        ) : (
                          <div
                            aria-hidden="true"
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-950 text-xs font-extrabold text-amber-400"
                          >
                            {hero.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}

                        <div className="min-w-0">
                          <h4 className="truncate text-base font-bold text-white" title={hero.name}>
                            {hero.name}
                          </h4>
                          <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                            <span className="font-mono font-semibold text-slate-200">
                              {hero.level}/{hero.maxLevel}
                            </span>
                            <span>•</span>
                            <span className={isHeroMax ? "font-semibold text-amber-400" : ""}>
                              {heroPct}%
                            </span>
                          </div>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${
                          isHeroMax
                            ? "bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/40"
                            : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {isHeroMax ? "MAX" : `LV ${hero.level}`}
                      </span>
                    </div>

                    {/* Ohut edistymisviiva */}
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isHeroMax ? "bg-amber-400" : "bg-amber-500/80"
                        }`}
                        style={{ width: `${heroPct}%` }}
                      />
                    </div>

                    {/* Varusteet tiiviinä pill-listana */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Varusteet:
                      </span>

                      {hero.equipment && hero.equipment.length > 0 ? (
                        hero.equipment.map((eq, eqIdx) => {
                          const eqMax = eq.level >= eq.maxLevel;
                          return (
                            <span
                              key={`${eq.name}-${eqIdx}`}
                              title={`${eq.name} (${eq.level}/${eq.maxLevel})`}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs ${
                                eqMax
                                  ? "border-amber-400/35 bg-amber-400/10 text-amber-200"
                                  : "border-slate-700/80 bg-slate-950/90 text-slate-300"
                              }`}
                            >
                              <span className="max-w-[130px] truncate font-medium">{eq.name}</span>
                              <span className="font-mono text-[11px] opacity-85">
                                {eq.level}/{eq.maxLevel}
                              </span>
                            </span>
                          );
                        })
                      ) : (
                        <span className="text-xs italic text-slate-500">Ei varusteita</span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            /* MUUT KATEGORIAT (JOUKOT, LOITSUT, VARUSTEET) */
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {activeCategory.items.map((item, idx) => {
                const isMax = item.level >= item.maxLevel;
                return (
                  <div
                    key={`${item.name}-${idx}`}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 ${
                      isMax
                        ? "border-amber-500/40 bg-amber-500/10"
                        : "border-slate-800 bg-slate-900/80"
                    }`}
                  >
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        width={32}
                        height={32}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="h-8 w-8 shrink-0 rounded-md object-contain"
                        loading="lazy"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-800 text-[11px] font-bold text-slate-300"
                      >
                        {item.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div
                        className="truncate text-xs font-semibold text-slate-100"
                        title={item.name}
                      >
                        {item.name}
                      </div>
                      <div
                        className={`font-mono text-[11px] ${
                          isMax ? "font-bold text-amber-300" : "text-slate-400"
                        }`}
                      >
                        {item.level}/{item.maxLevel}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}