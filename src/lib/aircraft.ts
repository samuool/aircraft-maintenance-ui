export interface Aircraft {
  tail_number: string;
  model_number: string;
  manufacturer: string | null;
  flight_hours: number | null;
  created_at: string;
}

export async function fetchAircraft(signal?: AbortSignal): Promise<Aircraft[]> {
  const response = await fetch("/api/aircraft", {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Unable to load aircraft (${response.status}).`);
  }

  return response.json();
}

export interface AircraftCreate {
  tail_number: string;
  model_number: string;
  manufacturer?: string | null;
  flight_hours?: number | null;
}

export async function createAircraft(data: AircraftCreate): Promise<Aircraft> {
  let response: Response;
  try {
    response = await fetch("/api/aircraft", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  } catch {
    throw new Error("Could not reach the aircraft API. Check your connection and try again.");
  }

  if (!response.ok) {
    if (response.status === 409) throw new Error("An aircraft with this tail number already exists.");
    if (response.status === 422) throw new Error("The API rejected the aircraft details. Check the fields and try again.");
    throw new Error(`Unable to add aircraft (${response.status}). Please try again.`);
  }
  return response.json();
}
