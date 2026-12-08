import type { IssueSeverity } from "@/lib/creation-fields";

export interface IssueCreate {
  title: string;
  description: string;
  estimated_cost: number;
  estimated_manhours: number;
  severity: IssueSeverity;
}

export interface Issue extends IssueCreate {
  id: string;
  tail_number: string;
}

export async function createIssue(tailNumber: string, data: IssueCreate): Promise<Issue> {
  let response: Response;
  try {
    response = await fetch(`/api/aircraft/${encodeURIComponent(tailNumber)}/issue`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  } catch {
    throw new Error("Could not reach the issue API. Check your connection and try again.");
  }
  if (!response.ok) {
    if (response.status === 404) throw new Error("This aircraft no longer exists. Select another aircraft and try again.");
    if (response.status === 422) throw new Error("The API rejected the issue details. Check the fields and try again.");
    throw new Error(`Unable to add issue (${response.status}). Please try again.`);
  }
  return response.json();
}

export async function fetchIssues(tailNumber: string, signal?: AbortSignal): Promise<Issue[]> {
  const response = await fetch(`/api/aircraft/${encodeURIComponent(tailNumber)}/issue`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });
  if (!response.ok) {
    throw new Error(`Unable to load issues (${response.status}).`);
  }
  return response.json();
}
