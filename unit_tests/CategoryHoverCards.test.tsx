import { fireEvent, render, screen } from "@testing-library/react";
import CategoryHoverCards, { type ArmyCategory } from "@/app/(pages)/player/components/CategoryHoverCards";

jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt} />,
}));

const categories: ArmyCategory[] = [
  {
    id: "heroes",
    label: "Heroes",
    barColorClass: "bg-amber-500",
    textColorClass: "text-amber-400",
    items: [
      {
        name: "Barbarian King",
        level: 90,
        maxLevel: 100,
        equipment: [{ name: "Earthquake Boots", level: 18, maxLevel: 18 }],
      },
    ],
  },
  {
    id: "troops",
    label: "Troops",
    barColorClass: "bg-sky-500",
    textColorClass: "text-sky-400",
    items: [],
  },
];

describe("CategoryHoverCards", () => {
  test("shows category completion and clamps it to 100 percent", () => {
    render(
      <CategoryHoverCards
        townHallLevel={16}
        categories={[
          ...categories,
          {
            id: "spells",
            label: "Spells",
            barColorClass: "bg-purple-500",
            textColorClass: "text-purple-400",
            items: [{ name: "Lightning", level: 12, maxLevel: 10 }],
          },
        ]}
      />,
    );

    expect(screen.getByText("Townhall Completion (TH16 Completion %)")).toBeInTheDocument();
    expect(screen.getAllByText("100 %").length).toBeGreaterThan(0);
  });

  test("hover reveals details and click pins the category", () => {
    render(<CategoryHoverCards townHallLevel={16} categories={categories} />);

    const heroButton = screen.getByRole("button", { name: /Heroes/ });
    fireEvent.mouseEnter(heroButton);
    expect(screen.getByRole("heading", { name: "Heroes (1)" })).toBeInTheDocument();
    expect(screen.getByText("90/100")).toBeInTheDocument();

    fireEvent.click(heroButton);
    expect(heroButton).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Release the lock" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Release the lock" }));
    expect(screen.queryByRole("button", { name: "Release the lock" })).not.toBeInTheDocument();
  });

  test("renders an empty-category state", () => {
    render(<CategoryHoverCards townHallLevel={16} categories={categories} />);

    fireEvent.mouseEnter(screen.getByRole("button", { name: /Troops/ }));
    expect(screen.getByText("No targets in this category.")).toBeInTheDocument();
  });
});
