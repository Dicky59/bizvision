import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import MockModeBanner from "../MockModeBanner";

const FI = "Esikatselu: tämä sivu käyttää testidataa. Syöttämääsi sivustoa ei lueta, ja raportti on aina sama esimerkki.";
const EN = "Preview: this page uses test data. The website you enter is not read, and the report is always the same example.";

afterEach(() => vi.unstubAllEnvs());

describe("MockModeBanner", () => {
  it("renders in mock mode, in the page language", () => {
    vi.stubEnv("ASSESSMENT_MODE", "mock");
    const { unmount } = render(<MockModeBanner locale="fi" />);
    expect(screen.getByRole("note")).toHaveTextContent(FI);
    expect(screen.getByRole("note")).toHaveAttribute("lang", "fi");
    unmount();
    render(<MockModeBanner locale="en" />);
    expect(screen.getByRole("note")).toHaveTextContent(EN);
  });

  it("renders when the mode is unset (the mock is the default)", () => {
    vi.stubEnv("ASSESSMENT_MODE", undefined);
    render(<MockModeBanner locale="fi" />);
    expect(screen.getByRole("note")).toBeInTheDocument();
  });

  it("never renders in real mode", () => {
    vi.stubEnv("ASSESSMENT_MODE", "real");
    for (const locale of ["fi", "en"]) {
      const { container, unmount } = render(<MockModeBanner locale={locale} />);
      expect(container).toBeEmptyDOMElement();
      unmount();
    }
  });
});
