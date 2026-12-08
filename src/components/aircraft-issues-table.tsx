import { Table, Text } from "@radix-ui/themes";
import type { AircraftIssuesState } from "@/context/aircraft";

export function AircraftIssuesTable({ tailNumber, state }: { tailNumber: string; state: AircraftIssuesState | undefined }) {
  const issues = state?.issues ?? [];
  return (
    <div className="aircraft-issues-section">
      {state?.error && <Text as="p" role="alert">{state.error}</Text>}
      <Table.Root variant="surface" className="aircraft-table aircraft-issues-table">
        <caption className="visually-hidden">Issues for {tailNumber}</caption>
        <Table.Header>
          <Table.Row>
            {["ID", "Tail number", "Title", "Description", "Severity", "Estimated cost", "Estimated manhours"].map((label) => (
              <Table.ColumnHeaderCell key={label}>{label}</Table.ColumnHeaderCell>
            ))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {!state || state.isLoading ? (
            <Table.Row><Table.Cell colSpan={7}><Text role="status">Loading issues…</Text></Table.Cell></Table.Row>
          ) : issues.length === 0 ? (
            <Table.Row><Table.Cell colSpan={7}>{state.error ? "Issues could not be loaded." : "No issues found."}</Table.Cell></Table.Row>
          ) : issues.map((issue) => (
            <Table.Row key={issue.id}>
              <Table.RowHeaderCell>{issue.id}</Table.RowHeaderCell>
              <Table.Cell>{issue.tail_number}</Table.Cell>
              <Table.Cell>{issue.title}</Table.Cell>
              <Table.Cell className="issue-description">{issue.description}</Table.Cell>
              <Table.Cell className="issue-severity" data-severity={issue.severity}>{issue.severity}</Table.Cell>
              <Table.Cell>{issue.estimated_cost}</Table.Cell>
              <Table.Cell>{issue.estimated_manhours}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </div>
  );
}
