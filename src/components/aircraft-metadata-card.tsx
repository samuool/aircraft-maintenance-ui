import { Card, Heading, Text } from "@radix-ui/themes";
import type { Aircraft } from "@/lib/aircraft";

export function AircraftMetadataCard({ aircraft }: { aircraft: Aircraft | null }) {
  return (
    <Card asChild size="3" className="aircraft-metadata-card">
      <section id="aircraft-metadata" aria-label="Aircraft metadata" aria-live="polite">
        <Heading as="h2" size="4">Aircraft metadata</Heading>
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
      </section>
    </Card>
  );
}
