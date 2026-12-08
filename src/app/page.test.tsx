import { fireEvent, render, screen, within } from "@testing-library/react";
import { Theme } from "@radix-ui/themes";
import { expect, test, vi } from "vitest";
import Home from "@/app/page";
import { useAircraft } from "@/context/aircraft";
import { aircraftFixtures, issueFixtures } from "@/test/aircraft-fixtures";

vi.mock("@/context/aircraft", () => ({ useAircraft: vi.fn() }));

test("renders the aircraft table and all mocked aircraft fields on the home page", () => {
  vi.mocked(useAircraft).mockReturnValue({
    aircraft: aircraftFixtures,
    isLoading: false,
    error: null,
    addAircraft: vi.fn(),
    addIssue: vi.fn(),
    issuesByAircraft: { N123AB: { issues: issueFixtures, isLoading: false, error: null }, N456CD: { issues: [], isLoading: false, error: null } },
  });

  render(<Theme><Home /></Theme>);

  const table = screen.getByRole("table", { name: "Aircraft" });
  expect(document.body.contains(table)).toBe(true);
  expect(within(table).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
    "Tail number", "Model number", "Manufacturer", "Flight hours", "Created at", "Status",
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
      ["GROUNDED", "READY", "Loading…"][index],
    ]);
  });
  fireEvent.click(screen.getByRole("button", { name: "Select aircraft N123AB" }));
  const issuesTable = screen.getByRole("table", { name: "Issues for N123AB" });
  expect(within(issuesTable).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
    "ID", "Tail number", "Title", "Description", "Severity", "Estimated cost", "Estimated manhours",
  ]);
  const issue = issueFixtures[0];
  expect(Array.from(within(issuesTable).getAllByRole("row")[1].children, (cell) => cell.textContent)).toEqual([
    issue.id, issue.tail_number, issue.title, issue.description, issue.severity, String(issue.estimated_cost), "0",
  ]);
  fireEvent.click(screen.getByRole("button", { name: "Select aircraft N456CD" }));
  const otherIssuesTable = screen.getByRole("table", { name: "Issues for N456CD" });
  expect(within(otherIssuesTable).getByText("No issues found.")).toBeDefined();
  expect(within(otherIssuesTable).queryByText(issue.title)).toBeNull();
});

test("updates aircraft readiness when issue context changes and preserves unavailable status", () => {
  const context = {
    aircraft: aircraftFixtures, isLoading: false, error: null,
    addAircraft: vi.fn(), addIssue: vi.fn(),
    issuesByAircraft: {
      N123AB: { issues: issueFixtures.map((issue) => ({ ...issue, severity: "low" as const })), isLoading: false, error: null },
      N456CD: { issues: [], isLoading: false, error: "Unable to load issues." },
    },
  };
  vi.mocked(useAircraft).mockReturnValue(context);
  const { rerender } = render(<Theme><Home /></Theme>);
  const table = screen.getByRole("table", { name: "Aircraft" });
  const rows = within(table).getAllByRole("row").slice(1);
  expect(rows[0].lastElementChild?.textContent).toBe("READY");
  expect(rows[0].lastElementChild?.getAttribute("data-status")).toBe("READY");
  expect(rows[1].lastElementChild?.textContent).toBe("Unavailable");
  expect(rows[2].lastElementChild?.textContent).toBe("Loading…");
  vi.mocked(useAircraft).mockReturnValue({
    ...context,
    issuesByAircraft: { ...context.issuesByAircraft, N123AB: { issues: issueFixtures, isLoading: false, error: null } },
  });
  rerender(<Theme><Home /></Theme>);
  expect(rows[0].lastElementChild?.textContent).toBe("GROUNDED");
  expect(rows[0].lastElementChild?.getAttribute("data-status")).toBe("GROUNDED");
});
