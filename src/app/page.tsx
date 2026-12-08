import { Card, Heading, Text } from "@radix-ui/themes";

export default function Home() {
  return (
    <main className="home">
      <Card className="welcome-card" size="4">
        <Heading as="h1" size="7" className="welcome-heading">
          Aircraft Maintenance
        </Heading>
        <Text as="p" size="3" className="welcome-description">
          Track aircraft assets and maintenance issues from creation through
          scheduling, completion, or cancellation.
        </Text>
      </Card>
    </main>
  );
}
