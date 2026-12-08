"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createAircraft, fetchAircraft } from "@/lib/aircraft";
import type { Aircraft, AircraftCreate } from "@/lib/aircraft";
import { createIssue, fetchIssues } from "@/lib/issues";
import type { Issue, IssueCreate } from "@/lib/issues";

export interface AircraftIssuesState {
  issues: Issue[];
  isLoading: boolean;
  error: string | null;
}

interface AircraftState {
  aircraft: Aircraft[];
  isLoading: boolean;
  error: string | null;
}

interface AircraftContextValue extends AircraftState {
  issuesByAircraft: Record<string, AircraftIssuesState | undefined>;
  addAircraft: (data: AircraftCreate) => Promise<Aircraft>;
  addIssue: (tailNumber: string, data: IssueCreate) => Promise<Issue>;
}

const AircraftContext = createContext<AircraftContextValue | undefined>(undefined);

export function AircraftProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AircraftState>({
    aircraft: [],
    isLoading: true,
    error: null,
  });

  const [issuesByAircraft, setIssuesByAircraft] = useState<Record<string, AircraftIssuesState | undefined>>({});
  const issueRequests = useRef(new Map<string, AbortController>());
  const createdIssues = useRef(new Map<string, Issue[]>());

  const addIssue = useCallback(async (tailNumber: string, data: IssueCreate) => {
    const issue = await createIssue(tailNumber, data);
    createdIssues.current.set(tailNumber, mergeIssues(createdIssues.current.get(tailNumber) ?? [], [issue]));
    setIssuesByAircraft((previous) => ({
      ...previous,
      [tailNumber]: {
        issues: mergeIssues(previous[tailNumber]?.issues ?? [], [issue]),
        isLoading: previous[tailNumber]?.isLoading ?? true,
        error: previous[tailNumber]?.error ?? null,
      },
    }));
    return issue;
  }, []);

  useEffect(() => {
    for (const aircraft of state.aircraft) {
      const tailNumber = aircraft.tail_number;
      if (issueRequests.current.has(tailNumber)) continue;
      const controller = new AbortController();
      issueRequests.current.set(tailNumber, controller);
      fetchIssues(tailNumber, controller.signal)
        .then((issues) => {
          if (controller.signal.aborted) return;
          setIssuesByAircraft((previous) => ({
            ...previous,
            [tailNumber]: {
              issues: mergeIssues(issues, createdIssues.current.get(tailNumber) ?? []),
              isLoading: false,
              error: null,
            },
          }));
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          setIssuesByAircraft((previous) => ({
            ...previous,
            [tailNumber]: {
              issues: previous[tailNumber]?.issues ?? [],
              isLoading: false,
              error: error instanceof Error ? error.message : "Unable to load issues.",
            },
          }));
        });
    }
  }, [state.aircraft]);

  useEffect(() => {
    const requests = issueRequests.current;
    return () => {
      requests.forEach((controller) => controller.abort());
      requests.clear();
    };
  }, []);

  const createdAircraft = useRef(new Map<string, Aircraft>());
  const addAircraft = useCallback(async (data: AircraftCreate) => {
    const aircraft = await createAircraft(data);
    createdAircraft.current.set(aircraft.tail_number, aircraft);
    setState((previous) => ({
      ...previous,
      error: null,
      aircraft: mergeAircraft(previous.aircraft, [aircraft]),
    }));
    return aircraft;
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchAircraft(controller.signal)
      .then((aircraft) => {
        if (!controller.signal.aborted) {
          setState({ aircraft: mergeAircraft(aircraft, [...createdAircraft.current.values()]), isLoading: false, error: null });
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            aircraft: mergeAircraft([], [...createdAircraft.current.values()]),
            isLoading: false,
            error: createdAircraft.current.size > 0 ? null : error instanceof Error ? error.message : "Unable to load aircraft.",
          });
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <AircraftContext.Provider value={{ ...state, addAircraft, addIssue, issuesByAircraft }}>
      {children}
    </AircraftContext.Provider>
  );
}

export function useAircraft() {
  const context = useContext(AircraftContext);

  if (context === undefined) {
    throw new Error("useAircraft must be used within an AircraftProvider.");
  }

  return context;
}

function mergeAircraft(existing: Aircraft[], incoming: Aircraft[]): Aircraft[] {
  const records = new Map(existing.map((aircraft) => [aircraft.tail_number, aircraft]));
  incoming.forEach((aircraft) => records.set(aircraft.tail_number, aircraft));
  return [...records.values()].sort((a, b) => a.tail_number.localeCompare(b.tail_number));
}

function mergeIssues(existing: Issue[], incoming: Issue[]): Issue[] {
  const records = new Map(existing.map((issue) => [issue.id, issue]));
  incoming.forEach((issue) => records.set(issue.id, issue));
  return [...records.values()].sort((a, b) => a.id.localeCompare(b.id));
}
