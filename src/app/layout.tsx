import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Theme } from "@radix-ui/themes";
import { AircraftProvider } from "@/context/aircraft";
import "@radix-ui/themes/styles.css";
import "./global.css";

export const metadata: Metadata = {
  title: "Aircraft Maintenance",
  description:
    "Track aircraft assets and maintenance issues from creation through completion.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Theme
          className="app-theme"
          appearance="dark"
          accentColor="gray"
          grayColor="slate"
          panelBackground="solid"
          radius="medium"
        >
          <AircraftProvider>{children}</AircraftProvider>
        </Theme>
      </body>
    </html>
  );
}
