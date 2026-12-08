"use client";

import { Button } from "@radix-ui/themes";
import type { ComponentPropsWithRef } from "react";

export function AddButton(props: Omit<ComponentPropsWithRef<typeof Button>, "children">) {
  return (
    <Button type="button" size="4" className="add-aircraft-button" {...props}>
      <span aria-hidden="true">+</span>
    </Button>
  );
}
