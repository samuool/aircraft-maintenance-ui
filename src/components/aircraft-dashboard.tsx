"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button, Card, Flex, Heading, Text, TextField } from "@radix-ui/themes";
import { Toast } from "radix-ui";
import { useAircraft } from "@/context/aircraft";
import { AircraftTable } from "@/components/aircraft-table";
import { AircraftMetadataCard } from "@/components/aircraft-metadata-card";

const fields = [
  { name: "tail_number", label: "Tail number" },
  { name: "model_number", label: "Model number" },
  { name: "manufacturer", label: "Manufacturer" },
  { name: "flight_hours", label: "Flight hours" },
] as const;
type FieldName = typeof fields[number]["name"];
const emptyValues = { tail_number: "", model_number: "", manufacturer: "", flight_hours: "" };

export function AircraftDashboard() {
  const { aircraft, addAircraft } = useAircraft();
  const [selectedTailNumber, setSelectedTailNumber] = useState<string | null>(null);
  const selectedAircraft = aircraft.find((item) => item.tail_number === selectedTailNumber) ?? null;
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [attempt, setAttempt] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ id: number; message: string } | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const submissionLock = useRef(false);
  const notificationId = useRef(0);

  useEffect(() => {
    if (open) formRef.current?.querySelector("input")?.focus();
  }, [open]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionLock.current) return;
    const normalized = {
      tail_number: values.tail_number.trim().toUpperCase(),
      model_number: values.model_number.trim(),
      manufacturer: values.manufacturer.trim(),
      flight_hours: values.flight_hours.trim(),
    };
    const invalid: Partial<Record<FieldName, string>> = {};
    for (const field of fields) {
      if (!normalized[field.name]) invalid[field.name] = `${field.label} is required.`;
    }
    if (normalized.tail_number && !/^[A-Z0-9-]{1,20}$/.test(normalized.tail_number)) {
      invalid.tail_number = "Use 1–20 letters, numbers, or hyphens.";
    }
    if (normalized.model_number.length > 10) invalid.model_number = "Use 1–10 characters.";
    if (normalized.manufacturer.length > 100) invalid.manufacturer = "Use 1–100 characters.";
    if (normalized.flight_hours && (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized.flight_hours) || !Number.isFinite(Number(normalized.flight_hours)))) {
      invalid.flight_hours = "Enter a finite, nonnegative number of hours.";
    }
    setErrors(invalid);
    setAttempt((previous) => previous + 1);
    const firstInvalid = fields.find((field) => invalid[field.name]);
    if (firstInvalid) {
      (formRef.current?.elements.namedItem(firstInvalid.name) as HTMLInputElement | null)?.focus();
      return;
    }

    submissionLock.current = true;
    setSubmitting(true);
    try {
      await addAircraft({ ...normalized, flight_hours: Number(normalized.flight_hours) });
      setValues(emptyValues);
      setOpen(false);
      setNotification({ id: ++notificationId.current, message: "Aircraft added." });
      requestAnimationFrame(() => toggleRef.current?.focus());
    } catch (error: unknown) {
      setNotification({
        id: ++notificationId.current,
        message: error instanceof Error ? error.message : "Unable to add aircraft. Please try again.",
      });
    } finally {
      submissionLock.current = false;
      setSubmitting(false);
    }
  }

  return (
    <Toast.Provider duration={5000} swipeDirection="right">
      <Flex align="center" gap="4" className="aircraft-header">
        <Button
          ref={toggleRef}
          type="button"
          size="4"
          className="add-aircraft-button"
          aria-label="Add aircraft"
          aria-expanded={open}
          aria-controls="add-aircraft-card"
          disabled={submitting}
          onClick={() => setOpen((previous) => !previous)}
        >
          <span aria-hidden="true">+</span>
        </Button>
        <Heading as="h1" size="7">Aircraft</Heading>
      </Flex>

      {open && (
        <Card id="add-aircraft-card" className="aircraft-form-card" size="3">
          <Heading as="h2" size="4" mb="4">Add aircraft</Heading>
          <form ref={formRef} onSubmit={submit} noValidate aria-label="Add aircraft">
            <div className="aircraft-form-fields">
              {fields.map((field) => (
                <div key={field.name} className="aircraft-field">
                  <Text as="label" htmlFor={`aircraft-${field.name}`} size="2" weight="medium">
                    {field.label}
                  </Text>
                  <TextField.Root
                    id={`aircraft-${field.name}`}
                    name={field.name}
                    type="text"
                    inputMode={field.name === "flight_hours" ? "decimal" : "text"}
                    value={values[field.name]}
                    required
                    disabled={submitting}
                    aria-invalid={!!errors[field.name]}
                    aria-describedby={errors[field.name] ? `error-${field.name}` : undefined}
                    className={`aircraft-input${errors[field.name] ? ` is-invalid shake-${attempt % 2 ? "odd" : "even"}` : ""}`}
                    data-invalid={!!errors[field.name]}
                    data-shake={attempt % 2 ? "odd" : "even"}
                    onChange={(event) => {
                      setValues((previous) => ({ ...previous, [field.name]: event.target.value }));
                      setErrors((previous) => ({ ...previous, [field.name]: undefined }));
                    }}
                  />
                  {errors[field.name] && (
                    <Text as="p" id={`error-${field.name}`} size="1" className="field-error">
                      {errors[field.name]}
                    </Text>
                  )}
                </div>
              ))}
            </div>
            <Button type="submit" size="3" mt="4" disabled={submitting}>
              {submitting ? "Applying…" : "Apply"}
            </Button>
          </form>
        </Card>
      )}

      <Flex direction="column" gap="2">
        <AircraftTable
          selectedTailNumber={selectedAircraft?.tail_number ?? null}
          onSelect={setSelectedTailNumber}
        />
        <AircraftMetadataCard aircraft={selectedAircraft} />
      </Flex>
      {notification && (
        <Toast.Root key={notification.id} className="aircraft-toast">
          <Toast.Title>{notification.message}</Toast.Title>
          <Toast.Close asChild>
            <Button variant="ghost" size="1" aria-label="Dismiss notification">×</Button>
          </Toast.Close>
        </Toast.Root>
      )}
      <Toast.Viewport className="toast-viewport" />
    </Toast.Provider>
  );
}
