import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import {
  calendarSeason,
  getLeagueTiers,
  type ApiLeagueSeason,
  type Season,
  type Village,
} from "@/lib/coc";

/**
 * Tallentaa kylän, XP-tason, sotatähdet, ryöstetyn Dark Elixirin määrän ja
 * kuluvan kauden lahjoitukset. Uusi tilannekuvarivi syntyy vain, jos arvo on
 * muuttunut viimeisimmästä tallennuksesta, jotta jokainen haku ei luo
 * identtistä riviä. Player.updatedAt kertoo silti, milloin kylä nähtiin viimeksi.
 * `season` = kuluva kuukausikausi (getCurrentSeason).
 */
export async function saveVillage(village: Village, season: Season) {
  const tag = village.tag.replace(/^#/, "");

  // Serializable estää sen, että kaksi samanaikaista hakua näkisivät saman
  // "viimeisimmän" rivin ja lisäisivät kumpikin uuden. Törmäyksessä MySQL
  // keskeyttää toisen transaktion (P2034), ja se yritetään uudelleen
  // satunnaisen viiveen jälkeen, jotta uusintayritykset eivät törmää taas.
  for (let attempt = 1; ; attempt++) {
    try {
      await prisma.$transaction(
        async (tx) => {
          await tx.player.upsert({
            where: { tag },
            create: { tag, name: village.name },
            update: { name: village.name },
          });

          // Jokaiselle seurattavalle arvolle: lisää rivi, jos arvo eroaa viimeisimmästä.
          const where = { playerTag: tag };
          const orderBy = { recordedAt: "desc" } as const;

          const xp = await tx.xpSnapshot.findFirst({ where, orderBy });
          if (xp?.expLevel !== village.expLevel) {
            await tx.xpSnapshot.create({ data: { ...where, expLevel: village.expLevel } });
          }

          const stars = await tx.warStarsSnapshot.findFirst({ where, orderBy });
          if (stars?.warStars !== village.warStars) {
            await tx.warStarsSnapshot.create({ data: { ...where, warStars: village.warStars } });
          }

          if (village.darkElixirLooted !== null) {
            const heist = await tx.heistSnapshot.findFirst({ where, orderBy });
            if (heist?.darkElixirLooted !== village.darkElixirLooted) {
              await tx.heistSnapshot.create({
                data: { ...where, darkElixirLooted: village.darkElixirLooted },
              });
            }
          }

          await saveDonationSeason(tx, tag, village, season);
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
      return;
    } catch (err) {
      const conflict =
        err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2034";
      if (!conflict || attempt >= MAX_ATTEMPTS) throw err;
      await sleep(Math.random() * 50 * attempt);
    }
  }
}

const MAX_ATTEMPTS = 5;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Kuinka kauan kauden alusta laskurin nollautuminen tulkitaan myöhästyneeksi kauden vaihdoksi. */
const RESET_GRACE_MS = 3 * 24 * 60 * 60 * 1000;

/**
 * Kauden lahjoitukset: yksi rivi per (pelaaja, kausi). `donated`/`received` ovat
 * kauden kokonaissummat = offset + API:n nykyinen laskuri. Laskuri kasvaa kauden
 * aikana; jos se pienenee, se on nollautunut, ja syitä on kaksi:
 *
 * 1. Myöhästynyt kauden vaihto: API antoi uuden kauden alussa vielä edellisen
 *    kauden lukuja (välimuisti tai nollaus hieman Gold Pass -kauden jälkeen).
 *    Tunnistetaan siitä, että nollaus tapahtuu kauden alussa (RESET_GRACE_MS) ja
 *    nollausta edeltäneet luvut ovat edellisen kauden laskurin jatkoa (vähintään
 *    edellisen kauden tallennetut luvut). Luvut siirretään edelliselle kaudelle.
 * 2. Muu nollaus kesken kauden, esim. klaanin vaihto: nollausta edeltäneet luvut
 *    lisätään offsetiin, jolloin kauden summa säilyy ja jatkaa kasvuaan.
 */
async function saveDonationSeason(
  tx: Prisma.TransactionClient,
  tag: string,
  village: Village,
  season: Season,
) {
  const key = { playerTag_season: { playerTag: tag, season: season.season } };
  const existing = await tx.donationSeason.findUnique({ where: key });
  const counterDonated = village.donations;
  const counterReceived = village.donationsReceived;

  if (!existing) {
    await tx.donationSeason.create({
      data: {
        playerTag: tag,
        season: season.season,
        seasonStart: season.start,
        seasonEnd: season.end,
        donated: counterDonated,
        received: counterReceived,
      },
    });
    return;
  }

  // Laskurin arvot edellisellä tallennuskerralla.
  const lastDonated = existing.donated - existing.donatedOffset;
  const lastReceived = existing.received - existing.receivedOffset;
  if (counterDonated === lastDonated && counterReceived === lastReceived) return;

  let donatedOffset = existing.donatedOffset;
  let receivedOffset = existing.receivedOffset;

  // Nollaus nollaa molemmat laskurit, mutta toinen voi ehtiä kasvaa ohi vanhan
  // arvonsa ennen seuraavaa hakua. Siksi yksikin pienentynyt laskuri = nollaus.
  if (counterDonated < lastDonated || counterReceived < lastReceived) {
    if (await isLateSeasonChange(tx, tag, season, existing, lastDonated, lastReceived)) {
      await carryToPreviousSeason(tx, tag, season, lastDonated, lastReceived);
      donatedOffset = 0;
      receivedOffset = 0;
    } else {
      donatedOffset += lastDonated;
      receivedOffset += lastReceived;
    }
  }

  await tx.donationSeason.update({
    where: key,
    data: {
      donated: donatedOffset + counterDonated,
      received: receivedOffset + counterReceived,
      donatedOffset,
      receivedOffset,
    },
  });
}

/** Onko nollaus myöhästynyt kauden vaihto (eikä esim. klaanin vaihto)? Ks. saveDonationSeason. */
async function isLateSeasonChange(
  tx: Prisma.TransactionClient,
  tag: string,
  season: Season,
  existing: { donatedOffset: number; receivedOffset: number },
  lastDonated: number,
  lastReceived: number,
): Promise<boolean> {
  if (Date.now() - season.start.getTime() >= RESET_GRACE_MS) return false;
  // Jos kaudella on jo ollut nollaus, rivin luvut ovat varmasti tämän kauden.
  if (existing.donatedOffset !== 0 || existing.receivedOffset !== 0) return false;

  const prev = calendarSeason(new Date(season.start.getTime() - 1));
  const prevRow = await tx.donationSeason.findUnique({
    where: { playerTag_season: { playerTag: tag, season: prev.season } },
  });
  // Ilman edellisen kauden riviä vertailukohtaa ei ole: kauden alussa nollaus
  // on todennäköisemmin myöhästynyt kauden vaihto.
  if (!prevRow) return true;
  return lastDonated >= prevRow.donated && lastReceived >= prevRow.received;
}

/**
 * Nollautumista edeltäneet luvut kuuluvat edelliselle kaudelle: päivitetään ne
 * sinne (vain suurempaan suuntaan) tai luodaan rivi, jos edellistä kautta ei ole.
 */
async function carryToPreviousSeason(
  tx: Prisma.TransactionClient,
  tag: string,
  season: Season,
  donated: number,
  received: number,
) {
  const prev = calendarSeason(new Date(season.start.getTime() - 1));
  const key = { playerTag_season: { playerTag: tag, season: prev.season } };
  const existing = await tx.donationSeason.findUnique({ where: key });

  if (!existing) {
    await tx.donationSeason.create({
      data: {
        playerTag: tag,
        season: prev.season,
        seasonStart: prev.start,
        seasonEnd: prev.end,
        donated,
        received,
      },
    });
  } else if (donated > existing.donated || received > existing.received) {
    await tx.donationSeason.update({
      where: key,
      data: {
        donated: Math.max(existing.donated, donated),
        received: Math.max(existing.received, received),
      },
    });
  }
}

/**
 * Tallentaa viikkoturnausten tulokset. Valmiin viikon tulos ei enää muutu,
 * joten jo tallennetut viikot ohitetaan (skipDuplicates = INSERT IGNORE).
 * Pääavain (playerTag, seasonId) estää tuplat myös samanaikaisissa hauissa.
 * Kutsu vasta saveVillagen jälkeen, koska rivit viittaavat players-tauluun.
 */
export async function saveLeagueHistory(tag: string, seasons: ApiLeagueSeason[]) {
  if (seasons.length === 0) return;

  await ensureLeagueTiers(seasons.map((s) => s.leagueTierId));

  await prisma.leagueSeasonResult.createMany({
    data: seasons.map((s) => ({
      playerTag: tag,
      seasonId: s.leagueSeasonId,
      leagueTierId: s.leagueTierId,
      leagueTrophies: s.leagueTrophies,
      placement: s.placement,
      attackWins: s.attackWins,
      attackLosses: s.attackLosses,
      defenseWins: s.defenseWins,
      defenseLosses: s.defenseLosses,
      defenseStars: s.defenseStars,
      maxBattles: s.maxBattles,
    })),
    skipDuplicates: true,
  });
}

/** Hakee liigatasot API:sta kantaan, jos jokin tarvittavista puuttuu. */
async function ensureLeagueTiers(ids: number[]) {
  const needed = [...new Set(ids)];
  const existing = await prisma.leagueTier.count({ where: { id: { in: needed } } });
  if (existing === needed.length) return;

  const tiers = await getLeagueTiers();
  await prisma.leagueTier.createMany({ data: tiers, skipDuplicates: true });
}

/** Paras (suurin id) liiga, jossa pelaaja on tallennetun historian mukaan ollut. */
export async function getBestStoredTierId(tag: string): Promise<number | null> {
  const result = await prisma.leagueSeasonResult.aggregate({
    where: { playerTag: tag },
    _max: { leagueTierId: true },
  });
  return result._max.leagueTierId;
}
