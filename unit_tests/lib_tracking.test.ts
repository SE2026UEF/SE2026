jest.mock("@/lib/prisma", () => ({
  prisma: {
    $transaction: jest.fn(),
  },
}));

jest.mock("@/generated/prisma/client", () => {
  class PrismaClientKnownRequestError extends Error {
    code: string;
    constructor(message: string, { code }: { code: string }) {
      super(message);
      this.code = code;
    }
  }
  return {
    Prisma: {
      PrismaClientKnownRequestError,
      TransactionIsolationLevel: { Serializable: "Serializable" },
    },
  };
});

jest.mock("@/lib/coc", () => ({
  calendarSeason: jest.fn((_date: Date) => ({
    season: "2026-11",
    start: new Date("2026-11-01T08:00:00Z"),
    end: new Date("2026-12-01T08:00:00Z"),
  })),
  getLeagueTiers: jest.fn(),
}));

import { prisma } from "@/lib/prisma";
import { getLeagueTiers } from "@/lib/coc";
import { saveLeagueHistory, saveVillage } from "@/lib/tracking";

const season = {
  season: "2026-11",
  start: new Date("2026-11-01T08:00:00Z"),
  end: new Date("2026-12-01T08:00:00Z"),
};

const village = {
  tag: "#ABC123",
  name: "Test",
  townHallLevel: 16,
  expLevel: 200,
  trophies: 5000,
  warStars: 1200,
  attackWins: 1,
  defenseWins: 1,
  donations: 50,
  donationsReceived: 40,
  darkElixirLooted: 250,
  builderHallLevel: null,
  builderBaseTrophies: null,
  league: null,
  leagueIconUrls: null,
  leagueTierId: null,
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

function transactionMock() {
  return {
    player: { upsert: jest.fn().mockResolvedValue({}) },
    xpSnapshot: {
      findFirst: jest.fn(),
      create: jest.fn().mockResolvedValue({}),
    },
    warStarsSnapshot: {
      findFirst: jest.fn(),
      create: jest.fn().mockResolvedValue({}),
    },
    heistSnapshot: {
      findFirst: jest.fn(),
      create: jest.fn().mockResolvedValue({}),
    },
    donationSeason: {
      findUnique: jest.fn(),
      create: jest.fn().mockResolvedValue({}),
      update: jest.fn().mockResolvedValue({}),
    },
  };
}

describe("saveVillage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("creates changed snapshots and skips unchanged snapshots", async () => {
    const tx = transactionMock();
    tx.xpSnapshot.findFirst.mockResolvedValue({ expLevel: 199 });
    tx.warStarsSnapshot.findFirst.mockResolvedValue({ warStars: 1200 });
    tx.heistSnapshot.findFirst.mockResolvedValue({ darkElixirLooted: 250 });
    tx.donationSeason.findUnique.mockResolvedValue({
      season: "2026-11",
      donated: 50,
      received: 40,
      donatedOffset: 0,
      receivedOffset: 0,
    });
    (prisma.$transaction as jest.Mock).mockImplementation(async (callback) => callback(tx));

    await saveVillage(village, season);

    expect(tx.player.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ where: { tag: "ABC123" } }),
    );
    expect(tx.xpSnapshot.create).toHaveBeenCalledTimes(1);
    expect(tx.warStarsSnapshot.create).not.toHaveBeenCalled();
    expect(tx.heistSnapshot.create).not.toHaveBeenCalled();
  });

  test("adds offsets when counters reset during the season", async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-11-10T12:00:00Z"));
    const tx = transactionMock();
    tx.xpSnapshot.findFirst.mockResolvedValue({ expLevel: 200 });
    tx.warStarsSnapshot.findFirst.mockResolvedValue({ warStars: 1200 });
    tx.heistSnapshot.findFirst.mockResolvedValue({ darkElixirLooted: 250 });
    tx.donationSeason.findUnique
      .mockResolvedValueOnce({
        season: "2026-11",
        donated: 100,
        received: 80,
        donatedOffset: 0,
        receivedOffset: 0,
      })
      .mockResolvedValueOnce({
        season: "2026-10",
        donated: 500,
        received: 400,
      });
    (prisma.$transaction as jest.Mock).mockImplementation(async (callback) => callback(tx));

    await saveVillage(
      { ...village, donations: 50, donationsReceived: 40 },
      season,
    );

    expect(tx.donationSeason.update).toHaveBeenCalledWith({
      where: { playerTag_season: { playerTag: "ABC123", season: "2026-11" } },
      data: {
        donated: 150,
        received: 120,
        donatedOffset: 100,
        receivedOffset: 80,
      },
    });
    jest.useRealTimers();
  });
});

describe("saveLeagueHistory", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("does nothing for an empty history", async () => {
    await saveLeagueHistory("ABC123", []);
    expect(prisma.leagueTier).toBeUndefined();
  });

  test("fetches missing league tiers and inserts history without duplicates", async () => {
    const mockedPrisma = prisma as unknown as {
      leagueTier: { count: jest.Mock; createMany: jest.Mock };
      leagueSeasonResult: { createMany: jest.Mock };
    };
    mockedPrisma.leagueTier = {
      count: jest.fn().mockResolvedValue(0),
      createMany: jest.fn().mockResolvedValue({}),
    };
    mockedPrisma.leagueSeasonResult = {
      createMany: jest.fn().mockResolvedValue({}),
    };
    (getLeagueTiers as jest.Mock).mockResolvedValue([
      { id: 105000034, name: "Legend League III", iconUrl: null },
    ]);

    await saveLeagueHistory("ABC123", [
      {
        leagueSeasonId: 123,
        leagueTierId: 105000034,
        leagueTrophies: 500,
        placement: 1,
        attackWins: 4,
        attackLosses: 1,
        defenseWins: 2,
        defenseLosses: 3,
        defenseStars: 10,
        maxBattles: 10,
      },
    ]);

    expect(getLeagueTiers).toHaveBeenCalled();
    expect(mockedPrisma.leagueTier.createMany).toHaveBeenCalled();
    expect(mockedPrisma.leagueSeasonResult.createMany).toHaveBeenCalledWith(
      expect.objectContaining({ skipDuplicates: true }),
    );
  });
});
