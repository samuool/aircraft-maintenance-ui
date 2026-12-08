// @vitest-environment node

import { expect, test, vi } from "vitest";
import { createAircraft, fetchAircraft } from "@/lib/aircraft";
import { aircraftFixtures } from "@/test/aircraft-fixtures";

test("requests aircraft with the expected method and headers and returns the response", async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json(aircraftFixtures));
  vi.stubGlobal("fetch", fetchMock);
  const signal = new AbortController().signal;

  await expect(fetchAircraft(signal)).resolves.toEqual(aircraftFixtures);
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/aircraft", {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });
});

test("rejects an unsuccessful aircraft response", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 503 })));

  await expect(fetchAircraft()).rejects.toThrow("Unable to load aircraft (503).");
});

test("posts aircraft as JSON and returns the server-created record", async () => {
  const data = { tail_number: "N123AB", model_number: "B737", manufacturer: "Boeing", flight_hours: 1234.5 };
  const fetchMock = vi.fn().mockResolvedValue(Response.json(aircraftFixtures[0], { status: 201 }));
  vi.stubGlobal("fetch", fetchMock);

  await expect(createAircraft(data)).resolves.toEqual(aircraftFixtures[0]);
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/aircraft", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
});

test("reports duplicate, validation, server, and network failures without retrying", async () => {
  const data = { tail_number: "N123AB", model_number: "B737" };
  for (const [status, message] of [[409, "already exists"], [422, "rejected"], [500, "Unable to add aircraft"]] as const) {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(createAircraft(data)).rejects.toThrow(message);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  }
  const fetchMock = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
  vi.stubGlobal("fetch", fetchMock);
  await expect(createAircraft(data)).rejects.toThrow("Could not reach the aircraft API");
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
