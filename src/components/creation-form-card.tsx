"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button, Card, Heading, Select, Text, TextArea, TextField } from "@radix-ui/themes";

export interface CreationField {
  name: string;
  label: string;
  kind?: "text" | "decimal" | "textarea" | "select";
  options?: readonly string[];
  normalize?: (value: string) => string;
  validate?: (value: string) => string | undefined;
}

interface CreationFormCardProps {
  id: string;
  title: string;
  subtitle?: string;
  open: boolean;
  fields: readonly CreationField[];
  onSubmit: (values: Record<string, string>) => Promise<unknown>;
  onSuccess: () => void;
  onError: (message: string) => void;
  onPendingChange: (pending: boolean) => void;
}

export function CreationFormCard({ id, title, subtitle, open, fields, onSubmit, onSuccess, onError, onPendingChange }: CreationFormCardProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [attempt, setAttempt] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const submissionLock = useRef(false);

  useEffect(() => {
    if (open) formRef.current?.querySelector<HTMLElement>("input, textarea, button[role=combobox]")?.focus();
  }, [open]);

  function change(name: string, value: string) {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: undefined }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionLock.current) return;
    const normalized: Record<string, string> = {};
    const invalid: Record<string, string | undefined> = {};
    for (const field of fields) {
      const value = (values[field.name] ?? "").trim();
      normalized[field.name] = field.normalize ? field.normalize(value) : value;
      invalid[field.name] = !value ? `${field.label} is required.` : field.validate?.(normalized[field.name]);
      if (value && field.kind === "select" && !field.options?.includes(value)) {
        invalid[field.name] = `Select a valid ${field.label.toLowerCase()}.`;
      }
    }
    setErrors(invalid);
    setAttempt((previous) => previous + 1);
    const firstInvalid = fields.find((field) => invalid[field.name]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[id="${id}-${firstInvalid.name}"]`)?.focus();
      return;
    }

    submissionLock.current = true;
    setSubmitting(true);
    onPendingChange(true);
    try {
      await onSubmit(normalized);
      setValues({});
      setErrors({});
      onSuccess();
    } catch (error: unknown) {
      onError(error instanceof Error ? error.message : "Unable to save. Please try again.");
    } finally {
      submissionLock.current = false;
      setSubmitting(false);
      onPendingChange(false);
    }
  }

  if (!open) return null;

  return (
    <Card id={id} className="aircraft-form-card" size="3">
      <Heading as="h2" size="4" mb="4">{title}{subtitle ? ` — ${subtitle}` : ""}</Heading>
      <form ref={formRef} onSubmit={submit} noValidate aria-label={title}>
        <div className="aircraft-form-fields">
          {fields.map((field) => {
            const inputId = `${id}-${field.name}`;
            const errorId = `${inputId}-error`;
            const className = `aircraft-input${errors[field.name] ? ` is-invalid shake-${attempt % 2 ? "odd" : "even"}` : ""}`;
            const accessibility = {
              id: inputId,
              "aria-invalid": !!errors[field.name],
              "aria-describedby": errors[field.name] ? errorId : undefined,
            };
            return (
              <div key={field.name} className={`aircraft-field${field.kind === "textarea" ? " creation-field-wide" : ""}`}>
                <Text as="label" htmlFor={inputId} size="2" weight="medium">{field.label}</Text>
                {field.kind === "select" ? (
                  <Select.Root name={field.name} value={values[field.name] ?? ""} onValueChange={(value) => change(field.name, value)} disabled={submitting} required>
                    <Select.Trigger {...accessibility} className={`${className} creation-select`} placeholder={`Select ${field.label.toLowerCase()}`} />
                    <Select.Content position="popper" className="creation-select-content">
                      {field.options?.map((option) => <Select.Item key={option} value={option}>{option}</Select.Item>)}
                    </Select.Content>
                  </Select.Root>
                ) : field.kind === "textarea" ? (
                  <TextArea {...accessibility} name={field.name} value={values[field.name] ?? ""} required disabled={submitting} className={className} onChange={(event) => change(field.name, event.target.value)} />
                ) : (
                  <TextField.Root {...accessibility} name={field.name} type="text" inputMode={field.kind === "decimal" ? "decimal" : "text"} value={values[field.name] ?? ""} required disabled={submitting} className={className} onChange={(event) => change(field.name, event.target.value)} />
                )}
                {errors[field.name] && <Text as="p" id={errorId} size="1" className="field-error">{errors[field.name]}</Text>}
              </div>
            );
          })}
        </div>
        <Button type="submit" size="3" mt="4" disabled={submitting}>{submitting ? "Applying…" : "Apply"}</Button>
      </form>
    </Card>
  );
}
