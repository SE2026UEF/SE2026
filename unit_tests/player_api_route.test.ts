jest.mock("next/server", () => ({
  NextResponse: {
    json(body: unknown, init?: { status?: number }) {
      return {
        status: init?.status ?? 200,
        json: async () => body,
      };
    },
  },
}));

jest.mock("@/lib/coc", () => ({
  normalizeTag: jest.fn((tag: string) => {
    const normalized = tag.trim().toUpperCase().replace(/^#/,"").replace(/O/g, "0");
    return /^[0-9A-Z]{3,12}$/.test(normalized) ? normalized : null;
  }),
  getVillage: jest.fn(),
  getLeagueHistory: jest.fn(),
  getCurrentSeason: jest.fn(),
  getLeagueTiers: jest.fn(),
}));

jest.mock("@/lib/tracking", () => ({
  saveVillage: jest.fn(),
  saveLeagueHistory: jest.fn(),
  getBestStoredTierId: jest.fn(),
}));

jest.mock("@/lib/api", () => ({
  cocErrorResponse: (error: unknown) => ({
    status: 502,
    json: async () => ({
      error: error instanceof Error ? error.message : "API failure",
    }),
  }),
}));

import { GET } from "@/app/api/player/[tag]/route";
import {
  getCurrentSeason,
  getLeagueHistory,
  getLeagueTiers,
  getVillage,
} from "@/lib/coc";
import {
  getBestStoredTierId,
  saveLeagueHistory,
  saveVillage,
} from "@/lib/tracking";

const village = {
  tag: "#ABC123",
  name: "Test",
  townHallLevel: 16,
  expLevel: 200,
  trophies: 5000,
  warStars: 100,
  attackWins: 1,
  defenseWins: 1,
  donations: 1,
  donationsReceived: 1,
  darkElixirLooted: null,
  builderHallLevel: null,
  builderBaseTrophies: null,
  league: "Master League",
  leagueIconUrls: null,
  leagueTierId: 105000030,
  isLegend: false,
  bestLeague: null,
  warPreference: null,
  role: null,
  clan: null,
  labels: [],
  heroes: [],
  troops: [],
  spells: [],
  heroEquipment: [],
  achievements: [],
};

describe("GET /api/player/[tag]", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getCurrentSeason as jest.Mock).mockResolvedValue({
      season: "2026-11",
      start: new Date("2026-11-01T08:00:00Z"),
      end: new Date("2026-12-01T08:00:00Z"),
    });
  });

  test("rejects an invalid tag", async () => {
    const response = await GET({} as Request, {
      params: Promise.resolve({ tag: "!" }),
    });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "Virheellinen tagi" });
  });

  test("returns village even when league history fails", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    (getVillage as jest.Mock).mockResolvedValue(village);
    (getLeagueHistory as jest.Mock).mockRejectedValue(new Error("league unavailable"));
    (saveVillage as jest.Mock).mockResolvedValue(undefined);
    (saveLeagueHistory as jest.Mock).mockResolvedValue(undefined);
    (getBestStoredTierId as jest.Mock).mockResolvedValue(null);

    const response = await GET({} as Request, {
      params: Promise.resolve({ tag: "ABC123" }),
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual(
      expect.objectContaining({ tag: "#ABC123", name: "Test" }),
    );
  });

  test("returns village when database saving fails", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    (getVillage as jest.Mock).mockResolvedValue(village);
    (getLeagueHistory as jest.Mock).mockResolvedValue([]);
    (saveVillage as jest.Mock).mockRejectedValue(new Error("database unavailable"));

    const response = await GET({} as Request, {
      params: Promise.resolve({ tag: "ABC123" }),
    });

    expect(response.status).toBe(200);
  });

  test("selects the best league from stored history", async () => {
    (getVillage as jest.Mock).mockResolvedValue({ ...village, leagueTierId: 105000030 });
    (getLeagueHistory as jest.Mock).mockResolvedValue([
      { leagueTierId: 105000032 },
    ]);
    (saveVillage as jest.Mock).mockResolvedValue(undefined);
    (saveLeagueHistory as jest.Mock).mockResolvedValue(undefined);
    (getBestStoredTierId as jest.Mock).mockResolvedValue(105000036);
    (getLeagueTiers as jest.Mock).mockResolvedValue([
      { id: 105000036, name: "Legend League I", iconUrl: null },
    ]);

    const response = await GET({} as Request, {
      params: Promise.resolve({ tag: "ABC123" }),
    });
    const body = await response.json();

    expect(body.bestLeague).toBe("Legend League I");
  });
});
