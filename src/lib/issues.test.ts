// @vitest-environment node

import { expect, test, vi } from "vitest";
import { createIssue, fetchIssues } from "@/lib/issues";

const data = { title: "Hydraulic leak", description: "Inspect actuator.", estimated_cost: 1250.5, estimated_manhours: 0, severity: "medium" as const };

test("posts issue JSON with severity and the selected aircraft in the encoded path", async () => {
  const issue = { ...data, id: "issue-id", tail_number: "N123AB" };
  const fetchMock = vi.fn().mockImplementation(async () => Response.json(issue, { status: 201 }));
  vi.stubGlobal("fetch", fetchMock);
  await expect(createIssue("N123AB", data)).resolves.toEqual(issue);
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/aircraft/N123AB/issue", {
    method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify(data),
  });
  await createIssue("N/123", data);
  expect(fetchMock.mock.calls[1][0]).toBe("/api/aircraft/N%2F123/issue");
});

test("reports missing aircraft, validation, server, and network failures without retrying", async () => {
  for (const [status, message] of [[404, "no longer exists"], [422, "rejected"], [500, "Unable to add issue"]] as const) {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(createIssue("N123AB", data)).rejects.toThrow(message);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  }
  const fetchMock = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
  vi.stubGlobal("fetch", fetchMock);
  await expect(createIssue("N123AB", data)).rejects.toThrow("Could not reach the issue API");
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("fetches aircraft-specific issues and rejects an unsuccessful response", async () => {
  const issue = { ...data, id: "issue-id", tail_number: "N123AB" };
  const fetchMock = vi.fn().mockImplementation(async () => Response.json([issue]));
  vi.stubGlobal("fetch", fetchMock);
  const signal = new AbortController().signal;
  await expect(fetchIssues("N123AB", signal)).resolves.toEqual([issue]);
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/aircraft/N123AB/issue", {
    method: "GET", headers: { Accept: "application/json" }, signal,
  });
  fetchMock.mockResolvedValue(new Response(null, { status: 503 }));
  await expect(fetchIssues("N123AB")).rejects.toThrow("Unable to load issues (503).");
});
