import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Home from "../page";

describe("Home", () => {
  it("muestra el nombre del producto como título principal", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { level: 1, name: "Mapping Tool" })).toBeInTheDocument();
  });
});
