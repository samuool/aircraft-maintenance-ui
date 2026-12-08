"use client";

import { useAircraft } from "@/context/aircraft";
import { AircraftIssuesTable } from "@/components/aircraft-issues-table";
import type { Ref } from "react";
import { AddButton } from "@/components/add-button";
import { Card, Flex, Heading, Text } from "@radix-ui/themes";
import type { Aircraft } from "@/lib/aircraft";

interface AircraftMetadataCardProps {
  aircraft: Aircraft | null;
  issueOpen: boolean;
  issueSubmitting: boolean;
  issueButtonRef: Ref<HTMLButtonElement>;
  onAddIssue: () => void;
}

export function AircraftMetadataCard({ aircraft, issueOpen, issueSubmitting, issueButtonRef, onAddIssue }: AircraftMetadataCardProps) {
  const { issuesByAircraft } = useAircraft();

  return (
    <Card asChild size="3" className="aircraft-metadata-card">
      <section id="aircraft-metadata" aria-label="Aircraft metadata" aria-live="polite">
          <Heading as="h2" size="4">Aircraft metadata</Heading>
        <Flex align="center" gap="3" className="aircraft-issue-action">
          <AddButton ref={issueButtonRef} aria-label="Add issue" aria-expanded={issueOpen} aria-controls="add-issue-card" disabled={!aircraft || issueSubmitting} onClick={onAddIssue} />
          <Text size="3" weight="bold">Issue</Text>
        </Flex>
        {aircraft ? (
          <dl className="aircraft-metadata-fields">
            {[
              ["Tail number", aircraft.tail_number],
              ["Model number", aircraft.model_number],
              ["Manufacturer", aircraft.manufacturer ?? "—"],
              ["Flight hours", aircraft.flight_hours ?? "—"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt><Text size="2" weight="medium">{label}</Text></dt>
                <dd><Text size="3">{value}</Text></dd>
              </div>
            ))}
            <div>
              <dt><Text size="2" weight="medium">Created at</Text></dt>
              <dd><Text size="3"><time dateTime={aircraft.created_at}>{aircraft.created_at}</time></Text></dd>
            </div>
          </dl>
        ) : (
          <Text as="p" size="2" className="aircraft-metadata-empty">no aircraft selected</Text>
        )}
        {aircraft && <AircraftIssuesTable tailNumber={aircraft.tail_number} state={issuesByAircraft[aircraft.tail_number]} />}
      </section>
    </Card>
  );
}
