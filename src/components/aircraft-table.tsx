"use client";

import { Button, Table, Text } from "@radix-ui/themes";
import { useAircraft } from "@/context/aircraft";

interface AircraftTableProps {
  selectedTailNumber: string | null;
  selectionDisabled?: boolean;
  onSelect: (tailNumber: string) => void;
}

export function AircraftTable({ selectedTailNumber, onSelect, selectionDisabled = false }: AircraftTableProps) {
  const { aircraft, isLoading, error, issuesByAircraft } = useAircraft();

  if (isLoading) {
    return <Text as="p" role="status">Loading aircraft…</Text>;
  }

  if (error) {
    return <Text as="p" role="alert">{error}</Text>;
  }

  return (
    <div className="aircraft-table-container">
      <Table.Root variant="surface" className="aircraft-table">
        <caption className="visually-hidden">Aircraft</caption>
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeaderCell>Tail number</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Model number</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Manufacturer</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Flight hours</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Created at</Table.ColumnHeaderCell>
            <Table.ColumnHeaderCell>Status</Table.ColumnHeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {aircraft.length === 0 ? (
            <Table.Row>
              <Table.Cell colSpan={6}>No aircraft found.</Table.Cell>
            </Table.Row>
          ) : aircraft.map((item) => {
            const issuesState = issuesByAircraft[item.tail_number];
            const status = issuesState?.issues.some((issue) => issue.severity === "high")
              ? "GROUNDED"
              : !issuesState || issuesState.isLoading
                ? "Loading…"
                : issuesState.error ? "Unavailable" : "READY";
            return (
              <Table.Row
                key={item.tail_number}
                className="aircraft-selectable-row"
                data-selected={selectedTailNumber === item.tail_number}
                onClick={() => { if (!selectionDisabled) onSelect(item.tail_number); }}
              >
                <Table.RowHeaderCell>
                  <Button
                    disabled={selectionDisabled}
                    type="button"
                    variant="ghost"
                    className="aircraft-select-button"
                    aria-label={`Select aircraft ${item.tail_number}`}
                    aria-pressed={selectedTailNumber === item.tail_number}
                    aria-controls="aircraft-metadata"
                  >
                    {item.tail_number}
                  </Button>
                </Table.RowHeaderCell>
                <Table.Cell>{item.model_number}</Table.Cell>
                <Table.Cell>{item.manufacturer ?? "—"}</Table.Cell>
                <Table.Cell>{item.flight_hours ?? "—"}</Table.Cell>
                <Table.Cell><time dateTime={item.created_at}>{item.created_at}</time></Table.Cell>
                <Table.Cell className="aircraft-status" data-status={status}>{status}</Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table.Root>
    </div>
  );
}
