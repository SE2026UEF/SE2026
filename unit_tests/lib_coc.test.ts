import {
  CocApiError,
  calendarSeason,
  getClan,
  getUnitImageUrl,
  getVillage,
  isSuperTroopName,
  normalizeTag,
} from "@/lib/coc";

describe("Clash of Clans helpers", () => {
  const originalToken = process.env.COC_API_TOKEN;

  beforeEach(() => {
    process.env.COC_API_TOKEN = "test-token";
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(() => {
    process.env.COC_API_TOKEN = originalToken;
  });

  test.each([
    ["#abc o12 ", "ABC012"],
    [" jrcl00vu ", "JRCL00VU"],
    ["ABC123", "ABC123"],
  ])("normalizes tag %p", (input, expected) => {
    expect(normalizeTag(input)).toBe(expected);
  });

  test.each(["", "#A", "#A1", "ABC!", "A".repeat(13)])(
    "rejects invalid tag %p",
    (input) => {
      expect(normalizeTag(input)).toBeNull();
    },
  );

  test("identifies and formats super troops", () => {
    expect(isSuperTroopName("Super Archer")).toBe(true);
    expect(isSuperTroopName("Super Bowler")).toBe(true);
    expect(isSuperTroopName("Barbarian")).toBe(false);
  });

  test("builds unit image paths", () => {
    expect(getUnitImageUrl("Barbarian King", "heroes")).toBe(
      "/images/units/Icon_HV_Hero_Barbarian_King.png",
    );
    expect(getUnitImageUrl("Barbarian", "troops")).toBe(
      "/images/units/Icon_HV_Barbarian.png",
    );
  });

  test("calendarSeason uses the 08:00 UTC month boundary", () => {
    expect(calendarSeason(new Date("2026-12-01T07:59:59Z"))).toMatchObject({
      season: "2026-11",
    });
    expect(calendarSeason(new Date("2026-12-01T08:00:00Z"))).toMatchObject({
      season: "2026-12",
    });
  });

  test("getVillage filters home-village units and maps optional fields", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        tag: "#ABC123",
        name: "Test Player",
        townHallLevel: 16,
        expLevel: 200,
        trophies: 5000,
        warStars: 1200,
        attackWins: 50,
        defenseWins: 40,
        donations: 100,
        donationsReceived: 80,
        achievements: [
          { name: "Heroic Heist", value: 250, village: "home" },
        ],
        builderHallLevel: null,
        leagueTier: { id: 105000034, name: "Legend League III", iconUrls: {} },
        clan: null,
        heroes: [
          {
            name: "Barbarian King",
            level: 90,
            maxLevel: 90,
            village: "home",
            equipment: [{ name: "Earthquake Boots", level: 10, maxLevel: 18, village: "home" }],
          },
        ],
        troops: [
          { name: "Barbarian", level: 12, maxLevel: 12, village: "home" },
          { name: "Super Barbarian", level: 2, maxLevel: 2, village: "home", superTroopIsActive: true },
          { name: "P.E.K.K.A", level: 12, maxLevel: 12, village: "builderBase" },
        ],
        spells: [{ name: "Lightning Spell", level: 9, maxLevel: 9, village: "home" }],
        heroEquipment: [{ name: "Earthquake Boots", level: 10, maxLevel: 18, village: "home" }],
      }),
    } as unknown as Response);

    const village = await getVillage("ABC123");

    expect(village.darkElixirLooted).toBe(250);
    expect(village.isLegend).toBe(true);
    expect(village.clan).toBeNull();
    expect(village.heroes).toHaveLength(1);
    expect(village.troops).toEqual([
      { name: "Barbarian", level: 12, maxLevel: 12 },
    ]);
  });

  test("getClan sorts members by clan rank", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        tag: "#ABC123",
        name: "Test Clan",
        description: "",
        type: "open",
        clanLevel: 20,
        clanPoints: 100,
        members: 2,
        memberList: [
          { tag: "#B", name: "Second", role: "member", townHallLevel: 16, expLevel: 100, trophies: 4000, clanRank: 2, donations: 1, donationsReceived: 2 },
          { tag: "#A", name: "Leader", role: "leader", townHallLevel: 16, expLevel: 200, trophies: 5000, clanRank: 1, donations: 3, donationsReceived: 4 },
        ],
      }),
    } as unknown as Response);

    const clan = await getClan("ABC123");
    expect(clan.members.map((member) => member.name)).toEqual(["Leader", "Second"]);
  });

  test("converts API failures into CocApiError", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ message: "Not found", reason: "notFound" }),
    } as unknown as Response);

    await expect(getVillage("ABC123")).rejects.toEqual(
      expect.objectContaining({
        status: 404,
        reason: "notFound",
      }),
    );
  });
});
