import { render, screen, within } from "@testing-library/react";
import { Theme } from "@radix-ui/themes";
import { expect, test, vi } from "vitest";
import Home from "@/app/page";
import { useAircraft } from "@/context/aircraft";
import { aircraftFixtures } from "@/test/aircraft-fixtures";

vi.mock("@/context/aircraft", () => ({ useAircraft: vi.fn() }));

test("renders the aircraft table and all mocked aircraft fields on the home page", () => {
  vi.mocked(useAircraft).mockReturnValue({
    aircraft: aircraftFixtures,
    isLoading: false,
    error: null,
    addAircraft: vi.fn(),
  });

  render(<Theme><Home /></Theme>);

  const table = screen.getByRole("table", { name: "Aircraft" });
  expect(document.body.contains(table)).toBe(true);
  expect(within(table).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
    "Tail number", "Model number", "Manufacturer", "Flight hours", "Created at",
  ]);
  const rows = within(table).getAllByRole("row").slice(1);
  expect(rows).toHaveLength(aircraftFixtures.length);
  aircraftFixtures.forEach((aircraft, index) => {
    expect(Array.from(rows[index].children, (cell) => cell.textContent)).toEqual([
      aircraft.tail_number,
      aircraft.model_number,
      aircraft.manufacturer ?? "—",
      String(aircraft.flight_hours ?? "—"),
      aircraft.created_at,
    ]);
  });
});
