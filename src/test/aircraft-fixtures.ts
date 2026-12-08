import type { Aircraft } from "@/lib/aircraft";

export const aircraftFixtures: Aircraft[] = [
  {
    tail_number: "N123AB",
    model_number: "B737",
    manufacturer: "Boeing",
    flight_hours: 1234.5,
    created_at: "2026-12-07T12:00:00Z",
  },
  {
    tail_number: "N456CD",
    model_number: "A320",
    manufacturer: null,
    flight_hours: 0,
    created_at: "2026-12-07T13:00:00Z",
  },
  {
    tail_number: "N789EF",
    model_number: "C172",
    manufacturer: "Cessna",
    flight_hours: null,
    created_at: "2026-12-07T14:00:00Z",
  },
];

export const issueFixtures = [{
  id: "12345678-1234-4234-8234-123456789abc",
  tail_number: "N123AB",
  title: "Hydraulic leak",
  description: "Inspect left landing gear actuator.",
  severity: "high" as const,
  estimated_cost: 1250.5,
  estimated_manhours: 0,
}];
