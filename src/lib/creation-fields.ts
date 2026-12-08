import type { CreationField } from "@/components/creation-form-card";

function nonnegativeNumber(value: string) {
  return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) && Number.isFinite(Number(value))
    ? undefined : "Enter a finite, nonnegative number.";
}

export const aircraftFields: readonly CreationField[] = [
  { name: "tail_number", label: "Tail number", normalize: (value) => value.toUpperCase(), validate: (value) => /^[A-Z0-9-]{1,20}$/.test(value) ? undefined : "Use 1–20 letters, numbers, or hyphens." },
  { name: "model_number", label: "Model number", validate: (value) => value.length <= 10 ? undefined : "Use 1–10 characters." },
  { name: "manufacturer", label: "Manufacturer", validate: (value) => value.length <= 100 ? undefined : "Use 1–100 characters." },
  { name: "flight_hours", label: "Flight hours", kind: "decimal", validate: nonnegativeNumber },
];

export const issueSeverities = ["low", "medium", "high"] as const;
export type IssueSeverity = typeof issueSeverities[number];

export const issueFields: readonly CreationField[] = [
  { name: "title", label: "Title", validate: (value) => value.length <= 200 ? undefined : "Use 1–200 characters." },
  { name: "estimated_cost", label: "Estimated cost", kind: "decimal", validate: nonnegativeNumber },
  { name: "estimated_manhours", label: "Estimated manhours", kind: "decimal", validate: nonnegativeNumber },
  { name: "severity", label: "Severity", kind: "select", options: issueSeverities },
  { name: "description", label: "Description", kind: "textarea", validate: (value) => value.length <= 5000 ? undefined : "Use 1–5,000 characters." },
];
