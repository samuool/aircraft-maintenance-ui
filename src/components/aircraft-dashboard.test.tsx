import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Theme } from "@radix-ui/themes";
import { expect, test, vi } from "vitest";
import { AircraftDashboard } from "@/components/aircraft-dashboard";
import { useAircraft } from "@/context/aircraft";
import { aircraftFixtures } from "@/test/aircraft-fixtures";

vi.mock("@/context/aircraft", () => ({ useAircraft: vi.fn() }));

function renderDashboard(addAircraft = vi.fn()) {
  vi.mocked(useAircraft).mockReturnValue({ aircraft: aircraftFixtures, isLoading: false, error: null, addAircraft, addIssue: vi.fn(), issuesByAircraft: {} });
  render(<Theme><AircraftDashboard /></Theme>);
  fireEvent.click(screen.getByRole("button", { name: "Add aircraft" }));
  return addAircraft;
}

function fillForm() {
  for (const [label, value] of [["Tail number", " n999xy "], ["Model number", " B737 "], ["Manufacturer", " Boeing "], ["Flight hours", "0"]]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
}

test("rejects empty fields with repeatable shake styling and focuses the first input", () => {
  const addAircraft = renderDashboard();
  const form = screen.getByRole("form", { name: "Add aircraft" });
  fireEvent.submit(form);
  for (const label of ["Tail number", "Model number", "Manufacturer", "Flight hours"]) {
    expect(screen.getByLabelText(label).getAttribute("aria-invalid")).toBe("true");
  }
  const firstInput = screen.getByLabelText("Tail number");
  expect(document.activeElement).toBe(firstInput);
  const shake = firstInput.closest(".aircraft-input")?.className;
  fireEvent.submit(form);
  expect(firstInput.closest(".aircraft-input")?.className).not.toBe(shake);
  expect(addAircraft).not.toHaveBeenCalled();
});

test("normalizes valid fields, prevents duplicate submissions, closes and resets after success", async () => {
  let resolve!: (value: typeof aircraftFixtures[0]) => void;
  const addAircraft = vi.fn().mockReturnValue(new Promise((done) => { resolve = done; }));
  renderDashboard(addAircraft);
  fillForm();
  const form = screen.getByRole("form", { name: "Add aircraft" });
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(addAircraft).toHaveBeenCalledExactlyOnceWith({ tail_number: "N999XY", model_number: "B737", manufacturer: "Boeing", flight_hours: 0 });
  expect((screen.getByRole("button", { name: "Applying…" }) as HTMLButtonElement).disabled).toBe(true);
  resolve(aircraftFixtures[0]);
  await waitFor(() => expect(screen.queryByRole("form")).toBeNull());
  expect(screen.getAllByText("Aircraft added.").length).toBeGreaterThan(0);
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Add aircraft" })));
  fireEvent.click(screen.getByRole("button", { name: "Add aircraft" }));
  expect((screen.getByLabelText("Tail number") as HTMLInputElement).value).toBe("");
});

test("keeps entered values and the form open and displays a toast after failure", async () => {
  const addAircraft = vi.fn().mockRejectedValue(new Error("An aircraft with this tail number already exists."));
  renderDashboard(addAircraft);
  fillForm();
  fireEvent.submit(screen.getByRole("form", { name: "Add aircraft" }));
  await waitFor(() => expect(screen.getAllByText("An aircraft with this tail number already exists.").length).toBeGreaterThan(0));
  expect(screen.getByRole("form", { name: "Add aircraft" })).toBeDefined();
  expect((screen.getByLabelText("Tail number") as HTMLInputElement).value).toBe(" n999xy ");
  expect((screen.getByRole("button", { name: "Apply" }) as HTMLButtonElement).disabled).toBe(false);
});
