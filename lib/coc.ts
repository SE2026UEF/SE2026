const COC_API_BASE = "https://api.clashofclans.com/v1";

/** Unranked-liigan id. Liigan järjestysluku = id - LEAGUE_TIER_BASE_ID (0–36). */
export const LEAGUE_TIER_BASE_ID = 105000000;
/** Legend League III:n id. Tätä suuremmat id:t ovat Legend-liigoja. */
export const LEGEND_TIER_MIN_ID = 105000034;

const SUPER_TROOP_NAMES = new Set([
  "Super Barbarian",
  "Super Archer",
  "Super Wall Breaker",
  "Super Giant",
  "Sneaky Goblin",
  "Super Miner",
  "Rocket Balloon",
  "Super Valkyrie",
  "Super Witch",
  "Super Bowler",
  "Super Dragon",
  "Super Wizard",
  "Super Minion",
  "Super Hog Rider",
  "Super Yeti",
]);

export function isSuperTroopName(name: string): boolean {
  return name.startsWith("Super ") || SUPER_TROOP_NAMES.has(name);
}

export type ImageUrls = {
  small?: string;
  tiny?: string;
  medium?: string;
  large?: string;
};

export type PlayerLabel = {
  id: number;
  name: string;
  iconUrls: ImageUrls | null;
};

export type WarPreference = "in" | "out";

export type CapitalDistrict = {
  id: number;
  name: string;
  hallLevel: number;
  maxHallLevel: number;
};

export type HeroEquipment = {
  name: string;
  level: number;
  maxLevel: number;
};

export type UnitItem = {
  name: string;
  level: number;
  maxLevel: number;
};

export type Achievement = {
  name: string;
  stars: number;
  value: number;
  target: number;
  info: string;
  village: "home" | "builderBase";
};

/** Frontille palautettava, karsittu näkymä kylän tiedoista. */
export type Village = {
  tag: string;
  name: string;
  townHallLevel: number;
  expLevel: number;
  /** Ranked-liigoissa viikon turnauspokaalit, Legend-liigoissa Legend-pokaalit. */
  trophies: number;
  warStars: number;
  attackWins: number;
  defenseWins: number;
  donations: number;
  donationsReceived: number;
  /** Ryöstetty Dark Elixir yhteensä (Heroic Heist -saavutuksen value). */
  darkElixirLooted: number | null;
  builderHallLevel: number | null;
  builderBaseTrophies: number | null;
  league: string | null;
  leagueIconUrls: ImageUrls | null;
  leagueTierId: number | null;
  isLegend: boolean;
  /** Paras liiga nykyisen liigan ja tallennetun/API:n liigahistorian perusteella. */
  bestLeague: string | null;
  warPreference: WarPreference | null;
  role: string | null;
  clan: {
    tag: string;
    name: string;
    level: number;
    badgeUrls: ImageUrls | null;
  } | null;
  labels: PlayerLabel[];
  heroes: {
    name: string;
    level: number;
    maxLevel: number;
    equipment: HeroEquipment[];
  }[];
  troops: UnitItem[];
  spells: UnitItem[];
  heroEquipment: HeroEquipment[];
  achievements: Achievement[];
};

/** Frontille palautettava, karsittu näkymä klaanin tiedoista. */
export type Clan = {
  tag: string;
  name: string;
  description: string;
  /** "open" | "inviteOnly" | "closed" */
  type: string;
  badgeUrl: string | null;
  level: number;
  points: number;
  location: string | null;
  chatLanguage: string | null;
  requiredTrophies: number;
  requiredTownHallLevel: number | null;
  memberCount: number;
  war: {
    league: string | null;
    wins: number;
    ties: number;
    losses: number;
    winStreak: number;
    /** esim. "always", "moreThanOncePerWeek", "never" */
    frequency: string | null;
    isLogPublic: boolean;
  };
  capital: {
    league: string | null;
    hallLevel: number | null;
    points: number;
    districts: CapitalDistrict[];
  };
  /** Järjestetty klaanin sisäisen sijoituksen (clanRank) mukaan. */
  members: ClanMember[];
};

export type ClanMember = {
  tag: string;
  name: string;
  /** API:n arvot: "leader", "coLeader", "admin" (= Elder), "member" */
  role: string;
  townHallLevel: number;
  expLevel: number;
  league: string | null;
  trophies: number;
  clanRank: number;
  donations: number;
  donationsReceived: number;
};

/** Yksi rivi CoC API:n /players/{tag}/leaguehistory-vastauksesta. */
export type ApiLeagueSeason = {
  leagueSeasonId: number;
  leagueTrophies: number;
  leagueTierId: number;
  placement: number;
  attackWins: number;
  attackLosses: number;
  defenseWins: number;
  defenseLosses: number;
  defenseStars: number;
  maxBattles: number;
};

export type ApiLeagueTier = { id: number; name: string; iconUrl: string | null };

export class CocApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public reason?: string,
  ) {
    super(message);
  }
}

/** "#abc o12 " -> "ABC012". Palauttaa null, jos tagi ei ole kelvollinen. */
export function normalizeTag(input: string): string | null {
  const tag = input.trim().replace(/\s/g, "").toUpperCase().replace(/^#/, "").replace(/O/g, "0");
  return /^[0-9A-Z]{3,12}$/.test(tag) ? tag : null;
}

/** GET-pyyntö CoC API:in. Heittää CocApiErrorin, jos vastaus ei ole OK. */
async function cocFetch(path: string) {
  const token = process.env.COC_API_TOKEN;
  if (!token) {
    throw new CocApiError(500, "COC_API_TOKEN puuttuu .env-tiedostosta");
  }

  const res = await fetch(`${COC_API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    cache: "no-store",
  });

  const body = await res.json().catch(() => null);

  if (!res.ok || !body) {
    throw new CocApiError(
      res.status,
      body?.message ?? body?.reason ?? `Clash of Clans API vastasi tilalla ${res.status}`,
      body?.reason,
    );
  }
  return body;
}

const playerPath = (tag: string) => `/players/${encodeURIComponent(`#${tag}`)}`;

export type UnitCategory = "heroes" | "troops" | "spells" | "equipment";

const UNIT_IMAGE_OVERRIDES: Record<string, string> = {
  "Angry Spell": "/images/units/icon_HV_Spell_Angry_Spell.png",
  "Heroic Spell": "/images/units/icon_HV_Spell_Heroic_Spell.png",
  "Ice Block Spell": "/images/units/Icon_HV_Spell_Ice_block_Spell.png",
  "Totem Spell": "/images/units/Icon_HV_Spell_totem_Spell.png",
};

function formatWordsWithUnderscores(name: string): string {
  return name
    .trim()
    .replaceAll(".", "")
    .split(/\s+/)
    .map((part) => (part.length > 0 ? part[0].toUpperCase() + part.slice(1) : ""))
    .join("_");
}

export function getUnitImageUrl(name: string, category?: UnitCategory): string {
  if (UNIT_IMAGE_OVERRIDES[name]) {
    return UNIT_IMAGE_OVERRIDES[name];
  }

  const formattedName = formatWordsWithUnderscores(name);

  switch (category) {
    case "heroes":
      return `/images/units/Icon_HV_Hero_${formattedName}.png`;
    case "troops":
      return `/images/units/Icon_HV_${formattedName}.png`;
    case "spells":
      return `/images/units/Icon_HV_Spell_${formattedName}.png`;
    default:
      return `/images/units/${formattedName}.png`;
  }
}

export async function getVillage(tag: string): Promise<Village> {
  const body = await cocFetch(playerPath(tag));
  const leagueTierId: number | null = body.leagueTier?.id ?? null;

  return {
    tag: body.tag,
    name: body.name,
    townHallLevel: body.townHallLevel,
    expLevel: body.expLevel,
    trophies: body.trophies,
    warStars: body.warStars,
    attackWins: body.attackWins,
    defenseWins: body.defenseWins,
    donations: body.donations,
    donationsReceived: body.donationsReceived,
    darkElixirLooted: achievementValue(body.achievements, "Heroic Heist"),
    builderHallLevel: body.builderHallLevel ?? null,
    builderBaseTrophies: body.builderBaseTrophies ?? null,
    league: body.leagueTier?.name ?? null,
    leagueIconUrls: body.leagueTier?.iconUrls ?? body.league?.iconUrls ?? null,
    leagueTierId,
    isLegend: leagueTierId !== null && leagueTierId >= LEGEND_TIER_MIN_ID,
    bestLeague: body.leagueTier?.name ?? null,
    warPreference:
      body.warPreference === "in" || body.warPreference === "out"
        ? body.warPreference
        : null,
    role: body.role ?? null,
    clan: body.clan
      ? {
          tag: body.clan.tag,
          name: body.clan.name,
          level: body.clan.clanLevel,
          badgeUrls: body.clan.badgeUrls ?? null,
        }
      : null,
    labels: (body.labels ?? []).map(
      (label: { id: number; name: string; iconUrls?: ImageUrls }) => ({
        id: label.id,
        name: label.name,
        iconUrls: label.iconUrls ?? null,
      }),
    ),
    heroes: (body.heroes ?? [])
      .filter((h: { village: string }) => h.village === "home")
      .map(
        (h: {
          name: string;
          level: number;
          maxLevel: number;
          equipment?: {
            name: string;
            level: number;
            maxLevel: number;
            village?: string;
          }[];
        }) => ({
          name: h.name,
          level: h.level,
          maxLevel: h.maxLevel,
          equipment: (h.equipment ?? [])
            .filter((e) => !e.village || e.village === "home")
            .map((e) => ({
              name: e.name,
              level: e.level,
              maxLevel: e.maxLevel,
            })),
        }),
      ),
    troops: (body.troops ?? [])
      .filter(
        (t: { name: string; village?: string; superTroopIsActive?: boolean }) =>
          t.village === "home" && !t.superTroopIsActive && !isSuperTroopName(t.name),
      )
      .map((t: { name: string; level: number; maxLevel: number }) => ({
        name: t.name,
        level: t.level,
        maxLevel: t.maxLevel,
      })),
    spells: (body.spells ?? [])
      .filter((s: { village?: string }) => !s.village || s.village === "home")
      .map((s: { name: string; level: number; maxLevel: number }) => ({
        name: s.name,
        level: s.level,
        maxLevel: s.maxLevel,
      })),
    heroEquipment: (body.heroEquipment ?? [])
      .filter((e: { village?: string }) => !e.village || e.village === "home")
      .map((e: { name: string; level: number; maxLevel: number }) => ({
        name: e.name,
        level: e.level,
        maxLevel: e.maxLevel,
      })),
    achievements: (body.achievements ?? [])
      .filter((a: { village: string }) => a.village === "home")
      .map(
        (a: {
          name: string;
          stars?: number;
          value?: number;
          target?: number;
          info?: string;
          village: "home";
        }) => ({
          name: a.name,
          stars: a.stars ?? 0,
          value: a.value ?? 0,
          target: a.target ?? 0,
          info: a.info ?? "",
          village: "home",
        }),
      ),
  };
}

type ApiClanMember = {
  tag: string;
  name: string;
  role: string;
  townHallLevel: number;
  expLevel: number;
  leagueTier?: { name: string };
  trophies: number;
  clanRank: number;
  donations: number;
  donationsReceived: number;
};

export async function getClan(tag: string): Promise<Clan> {
  const body = await cocFetch(`/clans/${encodeURIComponent(`#${tag}`)}`);

  return {
    tag: body.tag,
    name: body.name,
    description: body.description ?? "",
    type: body.type,
    badgeUrl: body.badgeUrls?.medium ?? null,
    level: body.clanLevel,
    points: body.clanPoints,
    location: body.location?.name ?? null,
    chatLanguage: body.chatLanguage?.name ?? null,
    requiredTrophies: body.requiredTrophies,
    requiredTownHallLevel: body.requiredTownhallLevel ?? null,
    memberCount: body.members,
    war: {
      league: body.warLeague?.name ?? null,
      wins: body.warWins ?? 0,
      ties: body.warTies ?? 0,
      losses: body.warLosses ?? 0,
      winStreak: body.warWinStreak ?? 0,
      frequency: body.warFrequency ?? null,
      isLogPublic: body.isWarLogPublic ?? false,
    },
    capital: {
      league: body.capitalLeague?.name ?? null,
      hallLevel: body.clanCapital?.capitalHallLevel ?? null,
      points: body.clanCapitalPoints ?? 0,
      districts: ((body.clanCapital?.districts ?? []) as Array<{
        id: number;
        name: string;
        districtHallLevel: number;
      }>).map((district) => ({
        id: district.id,
        name: district.name,
        hallLevel: district.districtHallLevel ?? 0,
        maxHallLevel:
          district.name === "Capital Peak"
            ? 10
            : district.name === "Skeleton Park" ||
                district.name === "Goblin Mines"
              ? 4
              : 5,
      })),
    },
    members: ((body.memberList ?? []) as ApiClanMember[])
      .map((m) => ({
        tag: m.tag,
        name: m.name,
        role: m.role,
        townHallLevel: m.townHallLevel,
        expLevel: m.expLevel,
        league: m.leagueTier?.name ?? null,
        trophies: m.trophies,
        clanRank: m.clanRank,
        donations: m.donations,
        donationsReceived: m.donationsReceived,
      }))
      .sort((a, b) => a.clanRank - b.clanRank),
  };
}

/** Kuukausikausi, jonka mukaan lahjoituslaskurit nollautuvat. */
export type Season = {
  /** Alkukuukausi, esim. "2026-11". */
  season: string;
  start: Date;
  end: Date;
};

/** "20261101T080000.000Z" (CoC API:n aikamuoto) -> Date */
function parseCocTime(value: string): Date {
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})/.exec(value);
  if (!m) throw new Error(`Tuntematon aikamuoto: ${value}`);
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]));
}

const seasonLabel = (start: Date) =>
  `${start.getUTCFullYear()}-${String(start.getUTCMonth() + 1).padStart(2, "0")}`;

/** Varakeino: kausi vaihtuu kuun 1. päivänä klo 08:00 UTC, kuten Gold Pass. */
export function calendarSeason(now: Date): Season {
  const year = now.getUTCFullYear();
  let month = now.getUTCMonth();
  if (now < new Date(Date.UTC(year, month, 1, 8))) month -= 1;
  const start = new Date(Date.UTC(year, month, 1, 8));
  const end = new Date(Date.UTC(year, month + 1, 1, 8));
  return { season: seasonLabel(start), start, end };
}

// Kausi vaihtuu kerran kuussa, joten API:a kysytään vasta, kun muistissa oleva kausi päättyy.
let seasonCache: Season | null = null;

/**
 * Nykyinen kuukausikausi CoC API:n Gold Pass -kaudesta (/goldpass/seasons/current).
 * Ei heitä virhettä: jos haku epäonnistuu tai vastaus ei kata nykyhetkeä
 * (esim. heti kauden vaihtuessa), kausi lasketaan kalenterista.
 */
export async function getCurrentSeason(now = new Date()): Promise<Season> {
  if (seasonCache && now >= seasonCache.start && now < seasonCache.end) return seasonCache;

  try {
    const body = await cocFetch("/goldpass/seasons/current");
    const start = parseCocTime(body.startTime);
    const end = parseCocTime(body.endTime);
    if (now >= start && now < end) {
      seasonCache = { season: seasonLabel(start), start, end };
      return seasonCache;
    }
  } catch (err) {
    console.error("Gold Pass -kauden haku epäonnistui, käytetään kalenteria:", err);
  }
  return calendarSeason(now);
}

function achievementValue(
  achievements: { name: string; value: number; village: string }[] | undefined,
  name: string,
): number | null {
  return achievements?.find((a) => a.name === name && a.village === "home")?.value ?? null;
}

export async function getLeagueHistory(tag: string): Promise<ApiLeagueSeason[]> {
  const body = await cocFetch(`${playerPath(tag)}/leaguehistory`);
  return body.items ?? [];
}

let tierCache: Promise<ApiLeagueTier[]> | null = null;

export function getLeagueTiers(): Promise<ApiLeagueTier[]> {
  tierCache ??= cocFetch("/leaguetiers")
    .then((body) =>
      (body.items ?? []).map(
        (t: { id: number; name: string; iconUrls?: { small?: string } }) => ({
          id: t.id,
          name: t.name,
          iconUrl: t.iconUrls?.small ?? null,
        }),
      ),
    )
    .catch((err) => {
      tierCache = null;
      throw err;
    });
  return tierCache;
}