import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { AircraftProvider, useAircraft } from "@/context/aircraft";
import { aircraftFixtures, issueFixtures } from "@/test/aircraft-fixtures";

const issueData = { title: "Hydraulic leak", description: "Inspect actuator.", estimated_cost: 1, estimated_manhours: 0, severity: "high" as const };

function Probe() {
  const context = useAircraft();
  return (
    <>
      <output data-testid="state">{JSON.stringify(context)}</output>
      <button onClick={() => void context.addAircraft({ tail_number: "N789EF", model_number: "C172" })}>Create aircraft</button>
      <button onClick={() => void context.addIssue("N123AB", issueData)}>Create issue</button>
    </>
  );
}

function state() {
  return JSON.parse(screen.getByTestId("state").textContent!);
}

test("loads issues for all aircraft independently and fetches only new aircraft after creation", async () => {
  const fetchMock = vi.fn().mockImplementation(async (url: string, options: RequestInit) => {
    if (url === "/api/aircraft") return Response.json(options.method === "POST" ? aircraftFixtures[2] : aircraftFixtures.slice(0, 2));
    if (url === "/api/aircraft/N123AB/issue") return Response.json(issueFixtures);
    if (url === "/api/aircraft/N456CD/issue") return new Response(null, { status: 503 });
    if (url === "/api/aircraft/N789EF/issue") return Response.json([]);
    throw new Error(`Unexpected URL: ${url}`);
  });
  vi.stubGlobal("fetch", fetchMock);
  render(<AircraftProvider><Probe /></AircraftProvider>);
  await waitFor(() => expect(state().issuesByAircraft.N456CD?.error).toBe("Unable to load issues (503)."));
  expect(state().issuesByAircraft.N123AB.issues).toEqual(issueFixtures);
  expect(state().error).toBeNull();
  expect(fetchMock).toHaveBeenCalledTimes(3);
  fireEvent.click(screen.getByRole("button", { name: "Create aircraft" }));
  await waitFor(() => expect(state().issuesByAircraft.N789EF?.issues).toEqual([]));
  expect(fetchMock).toHaveBeenCalledTimes(5);
});

test("retains a newly created issue when an older list request finishes afterward", async () => {
  let finishList!: (response: Response) => void;
  const pendingList = new Promise<Response>((resolve) => { finishList = resolve; });
  const created = { ...issueData, id: issueFixtures[0].id, tail_number: "N123AB" };
  const fetchMock = vi.fn().mockImplementation(async (url: string, options: RequestInit) => {
    if (url === "/api/aircraft") return Response.json([aircraftFixtures[0]]);
    return options.method === "POST" ? Response.json(created, { status: 201 }) : pendingList;
  });
  vi.stubGlobal("fetch", fetchMock);
  render(<AircraftProvider><Probe /></AircraftProvider>);
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  fireEvent.click(screen.getByRole("button", { name: "Create issue" }));
  await waitFor(() => expect(state().issuesByAircraft.N123AB?.issues).toEqual([created]));
  await act(async () => { finishList(Response.json([])); });
  expect(state().issuesByAircraft.N123AB.isLoading).toBe(false);
  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(state().issuesByAircraft.N123AB.issues).toEqual([created]);
});
