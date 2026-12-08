import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Theme } from "@radix-ui/themes";
import { beforeEach, expect, test, vi } from "vitest";
import { AircraftDashboard } from "@/components/aircraft-dashboard";
import { useAircraft } from "@/context/aircraft";
import { createIssue } from "@/lib/issues";
import { aircraftFixtures } from "@/test/aircraft-fixtures";

vi.mock("@/context/aircraft", () => ({ useAircraft: vi.fn() }));
vi.mock("@/lib/issues", () => ({ createIssue: vi.fn() }));

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class {
    observe() {}
    unobserve() {}
    disconnect() {}
  });
});

function renderDashboard() {
  vi.mocked(useAircraft).mockReturnValue({ aircraft: aircraftFixtures, isLoading: false, error: null, addAircraft: vi.fn(), addIssue: createIssue, issuesByAircraft: {} });
  render(<Theme><AircraftDashboard /></Theme>);
}

function openIssue() {
  fireEvent.click(screen.getByRole("button", { name: "Select aircraft N123AB" }));
  fireEvent.click(screen.getByRole("button", { name: "Add issue" }));
}

async function fillIssue() {
  for (const [label, value] of [["Title", " Hydraulic leak "], ["Description", " Inspect actuator. "], ["Estimated cost", "1250.5"], ["Estimated manhours", "0"]]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
  fireEvent.keyDown(screen.getByRole("combobox", { name: "Severity" }), { key: "ArrowDown" });
  const options = await screen.findAllByRole("option");
  expect(options.map((option) => option.textContent)).toEqual(["low", "medium", "high"]);
  fireEvent.click(screen.getByRole("option", { name: "medium" }));
}

test("requires all five issue fields, including severity, and disables the action without a selection", () => {
  renderDashboard();
  expect((screen.getByRole("button", { name: "Add issue" }) as HTMLButtonElement).disabled).toBe(true);
  openIssue();
  const form = screen.getByRole("form", { name: "Add issue" });
  expect(within(form).queryByLabelText("Tail number")).toBeNull();
  fireEvent.submit(form);
  for (const label of ["Title", "Description", "Estimated cost", "Estimated manhours", "Severity"]) {
    expect(screen.getByLabelText(label).getAttribute("aria-invalid")).toBe("true");
  }
  expect(document.activeElement).toBe(screen.getByLabelText("Title"));
  expect(createIssue).not.toHaveBeenCalled();
});

test("submits numeric estimates and selected severity for the selected aircraft, then closes with a toast", async () => {
  let resolve!: (value: Awaited<ReturnType<typeof createIssue>>) => void;
  vi.mocked(createIssue).mockReturnValue(new Promise((done) => { resolve = done; }));
  renderDashboard();
  openIssue();
  await fillIssue();
  const form = screen.getByRole("form", { name: "Add issue" });
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(createIssue).toHaveBeenCalledExactlyOnceWith("N123AB", {
    title: "Hydraulic leak", description: "Inspect actuator.", estimated_cost: 1250.5, estimated_manhours: 0, severity: "medium",
  });
  const otherAircraft = screen.getByRole("button", { name: "Select aircraft N456CD" }) as HTMLButtonElement;
  expect(otherAircraft.disabled).toBe(true);
  fireEvent.click(otherAircraft.closest("tr")!);
  expect(screen.getByRole("heading", { name: "Add issue — N123AB" })).toBeDefined();
  resolve({ id: "issue-id", tail_number: "N123AB", title: "Hydraulic leak", description: "Inspect actuator.", estimated_cost: 1250.5, estimated_manhours: 0, severity: "medium" });
  await waitFor(() => expect(screen.queryByRole("form", { name: "Add issue" })).toBeNull());
  expect(screen.getAllByText("Issue added.").length).toBeGreaterThan(0);
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Add issue" })));
});

test("preserves a failed issue draft and resets it when the selected aircraft changes", async () => {
  vi.mocked(createIssue).mockRejectedValue(new Error("Unable to add issue (500). Please try again."));
  renderDashboard();
  openIssue();
  await fillIssue();
  fireEvent.submit(screen.getByRole("form", { name: "Add issue" }));
  await waitFor(() => expect(screen.getAllByText("Unable to add issue (500). Please try again.").length).toBeGreaterThan(0));
  expect((screen.getByLabelText("Title") as HTMLInputElement).value).toBe(" Hydraulic leak ");
  fireEvent.click(screen.getByRole("button", { name: "Select aircraft N456CD" }));
  expect(screen.queryByRole("form", { name: "Add issue" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Add issue" }));
  expect(screen.getByRole("heading", { name: "Add issue — N456CD" })).toBeDefined();
  expect((screen.getByLabelText("Title") as HTMLInputElement).value).toBe("");
  expect(screen.getByRole("combobox", { name: "Severity" }).textContent).toBe("Select severity");
});
