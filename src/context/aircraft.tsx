"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createAircraft, fetchAircraft } from "@/lib/aircraft";
import type { Aircraft, AircraftCreate } from "@/lib/aircraft";

interface AircraftContextValue {
  aircraft: Aircraft[];
  isLoading: boolean;
  error: string | null;
  addAircraft: (data: AircraftCreate) => Promise<Aircraft>;
}

const AircraftContext = createContext<AircraftContextValue | undefined>(undefined);

export function AircraftProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Omit<AircraftContextValue, "addAircraft">>({
    aircraft: [],
    isLoading: true,
    error: null,
  });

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
    <AircraftContext.Provider value={{ ...state, addAircraft }}>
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
