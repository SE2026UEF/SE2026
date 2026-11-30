import { NextResponse } from "next/server";
import { normalizeTag } from "@/lib/coc";
import { prisma } from "@/lib/prisma";

// GET /api/player/ABC123/donation-history — joukkolahjoitukset kausittain
// (kuukausi) vanhimmasta uusimpaan. `donated`/`received` ovat kauden summat
// viimeisimmän haun hetkellä; `isCurrent` = kausi on vielä kesken.
// Tyhjä lista, jos kylää ei ole vielä tallennettu.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ tag: string }> },
) {
  const tag = normalizeTag((await params).tag);
  if (!tag) {
    return NextResponse.json({ error: "Virheellinen tagi" }, { status: 400 });
  }

  try {
    const rows = await prisma.donationSeason.findMany({
      where: { playerTag: tag },
      orderBy: { seasonStart: "asc" },
    });

    const now = new Date();
    return NextResponse.json({
      tag: `#${tag}`,
      history: rows.map((r) => ({
        season: r.season,
        seasonStart: r.seasonStart.toISOString(),
        seasonEnd: r.seasonEnd.toISOString(),
        donated: r.donated,
        received: r.received,
        isCurrent: now >= r.seasonStart && now < r.seasonEnd,
      })),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Lahjoitushistoriaa ei saatu tietokannasta" },
      { status: 503 },
    );
  }
}
