import { render, screen } from "@testing-library/react";
import PlayerProfileCard from "@/app/(pages)/player/components/PlayerProfileCard";
import type { Village } from "@/lib/coc";

jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement>) =>
    // eslint-disable-next-line @next/next/no-img-element
    React.createElement("img", { alt, ...props }),
}));

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) =>
    React.createElement("a", { href: String(href), ...props }, children),
}));

import React from "react";

const baseVillage: Village = {
  tag: "#ABC123",
  name: "Test Player",
  townHallLevel: 16,
  expLevel: 200,
  trophies: 5000,
  warStars: 1200,
  attackWins: 50,
  defenseWins: 40,
  donations: 1500,
  donationsReceived: 900,
  darkElixirLooted: 250000,
  builderHallLevel: 10,
  builderBaseTrophies: 3200,
  league: "Legend League III",
  leagueIconUrls: null,
  leagueTierId: 105000034,
  isLegend: true,
  bestLeague: "Legend League I",
  warPreference: "in",
  role: "coLeader",
  clan: { tag: "#CLAN", name: "Test Clan", level: 20, badgeUrls: null },
  labels: [{ id: 1, name: "War veteran", iconUrls: null }],
  heroes: [],
  troops: [],
  spells: [],
  heroEquipment: [],
  achievements: [],
};

describe("PlayerProfileCard", () => {
  test("renders legend, clan, role, and formatted totals", () => {
    render(<PlayerProfileCard village={baseVillage} />);

    expect(screen.getByRole("heading", { name: "Test Player" })).toBeInTheDocument();
    expect(screen.getByText("✨ Legend League")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View clan Test Clan" })).toHaveAttribute(
      "href",
      "/clan?tag=%23CLAN",
    );
    expect(screen.getByText(/Co-Leader/)).toBeInTheDocument();
    expect(screen.getByText(/250 000/)).toBeInTheDocument();
  });

  test("renders no-clan and missing optional-information states", () => {
    render(
      <PlayerProfileCard
        village={{
          ...baseVillage,
          clan: null,
          role: null,
          isLegend: false,
          darkElixirLooted: null,
          builderHallLevel: null,
          builderBaseTrophies: null,
          league: null,
          warPreference: null,
        }}
      />,
    );

    expect(screen.getByText("No clan")).toBeInTheDocument();
    expect(screen.getByText("No league")).toBeInTheDocument();
    expect(screen.getByText(/No information/)).toBeInTheDocument();
    expect(screen.getByText(/Builder Hall —/)).toBeInTheDocument();
    expect(screen.getByText(/No trophies/)).toBeInTheDocument();
  });
});
