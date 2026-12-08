"use client";

import { Table, Text } from "@radix-ui/themes";
import { useAircraft } from "@/context/aircraft";

export function AircraftTable() {
  const { aircraft, isLoading, error } = useAircraft();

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
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {aircraft.length === 0 ? (
            <Table.Row>
              <Table.Cell colSpan={5}>No aircraft found.</Table.Cell>
            </Table.Row>
          ) : aircraft.map((item) => (
            <Table.Row key={item.tail_number}>
              <Table.RowHeaderCell>{item.tail_number}</Table.RowHeaderCell>
              <Table.Cell>{item.model_number}</Table.Cell>
              <Table.Cell>{item.manufacturer ?? "—"}</Table.Cell>
              <Table.Cell>{item.flight_hours ?? "—"}</Table.Cell>
              <Table.Cell><time dateTime={item.created_at}>{item.created_at}</time></Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </div>
  );
}
