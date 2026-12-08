"use client";

import { useRef, useState } from "react";
import { Button, Flex, Heading } from "@radix-ui/themes";
import { Toast } from "radix-ui";
import { useAircraft } from "@/context/aircraft";
import { AircraftTable } from "@/components/aircraft-table";
import { AircraftMetadataCard } from "@/components/aircraft-metadata-card";
import { AddButton } from "@/components/add-button";
import { CreationFormCard } from "@/components/creation-form-card";
import { aircraftFields, issueFields } from "@/lib/creation-fields";
import type { IssueSeverity } from "@/lib/creation-fields";
import { createIssue } from "@/lib/issues";

export function AircraftDashboard() {
  const { aircraft, addAircraft } = useAircraft();
  const [selectedTailNumber, setSelectedTailNumber] = useState<string | null>(null);
  const selectedAircraft = aircraft.find((item) => item.tail_number === selectedTailNumber) ?? null;
  const [open, setOpen] = useState(false);
  const [issueOpen, setIssueOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [issueSubmitting, setIssueSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ id: number; message: string } | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const issueToggleRef = useRef<HTMLButtonElement>(null);
  const notificationId = useRef(0);

  function notify(message: string) {
    setNotification({ id: ++notificationId.current, message });
  }

  function selectAircraft(tailNumber: string) {
    if (issueSubmitting || tailNumber === selectedTailNumber) return;
    setIssueOpen(false);
    setSelectedTailNumber(tailNumber);
  }

  return (
    <Toast.Provider duration={5000} swipeDirection="right">
      <Flex align="center" gap="4" className="aircraft-header">
        <AddButton ref={toggleRef} aria-label="Add aircraft" aria-expanded={open} aria-controls="add-aircraft-card" disabled={submitting} onClick={() => setOpen((previous) => !previous)} />
        <Heading as="h1" size="7">Aircraft</Heading>
      </Flex>
      <CreationFormCard
        id="add-aircraft-card" title="Add aircraft" open={open} fields={aircraftFields}
        onSubmit={(values) => addAircraft({ tail_number: values.tail_number, model_number: values.model_number, manufacturer: values.manufacturer, flight_hours: Number(values.flight_hours) })}
        onSuccess={() => {
          setOpen(false);
          notify("Aircraft added.");
          requestAnimationFrame(() => toggleRef.current?.focus());
        }}
        onError={notify} onPendingChange={setSubmitting}
      />
      <Flex direction="column" gap="2">
        <AircraftTable selectedTailNumber={selectedAircraft?.tail_number ?? null} onSelect={selectAircraft} selectionDisabled={issueSubmitting} />
        <AircraftMetadataCard aircraft={selectedAircraft} issueOpen={issueOpen} issueSubmitting={issueSubmitting} issueButtonRef={issueToggleRef} onAddIssue={() => setIssueOpen((previous) => !previous)} />
        {selectedAircraft && (
          <CreationFormCard
            key={selectedAircraft.tail_number}
            id="add-issue-card" title="Add issue" subtitle={selectedAircraft.tail_number} open={issueOpen} fields={issueFields}
            onSubmit={(values) => createIssue(selectedAircraft.tail_number, {
              title: values.title, description: values.description,
              estimated_cost: Number(values.estimated_cost), estimated_manhours: Number(values.estimated_manhours),
              severity: values.severity as IssueSeverity,
            })}
            onSuccess={() => {
              setIssueOpen(false);
              notify("Issue added.");
              requestAnimationFrame(() => issueToggleRef.current?.focus());
            }}
            onError={notify} onPendingChange={setIssueSubmitting}
          />
        )}
      </Flex>
      {notification && (
        <Toast.Root key={notification.id} className="aircraft-toast">
          <Toast.Title>{notification.message}</Toast.Title>
          <Toast.Close asChild><Button variant="ghost" size="1" aria-label="Dismiss notification">×</Button></Toast.Close>
        </Toast.Root>
      )}
      <Toast.Viewport className="toast-viewport" />
    </Toast.Provider>
  );
}
