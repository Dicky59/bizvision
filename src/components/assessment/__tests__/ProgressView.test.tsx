import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen } from "@testing-library/react";
import pending from "@fixtures/status-pending.json";
import readyLocked from "@fixtures/ready-locked.json";
import { renderIntl } from "../../../../test/render";

// The poller's own timing rules are unit-tested in lib; here the UI on top of
// them: "taking longer" at 3 min, the timeout text + button at 5 min, and the
// button making exactly one call.
const getStatus = vi.fn();
vi.mock("@/lib/assessment/api", async (orig) => ({
  ...(await orig<typeof import("@/lib/assessment/api")>()),
  getStatus: (...args: unknown[]) => getStatus(...args),
}));

const { default: ProgressView } = await import("../ProgressView");

describe("ProgressView: limits", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
    getStatus.mockReset();
  });
  afterEach(() => vi.useRealTimers());

  it("slow at 3 min, timeout at 5 min with 'Check again' making one call", async () => {
    getStatus.mockResolvedValue(pending);
    const onTerminal = vi.fn();
    renderIntl(
      <ProgressView
        id={pending.assessment_id}
        token="t"
        handlers={{ onTerminal, onExpired: vi.fn(), onForbidden: vi.fn() }}
      />,
    );
    await act(() => vi.advanceTimersByTimeAsync(3 * 60_000));
    expect(screen.getByText("Tämä kestää tavallista kauemmin.")).toBeInTheDocument();

    await act(() => vi.advanceTimersByTimeAsync(2 * 60_000));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Kartoitus ei valmistunut odotetussa ajassa. Voit tarkistaa tilanteen uudelleen tästä välilehdestä.",
    );
    expect(document.body.textContent).not.toMatch(/sähköpost/i);
    const calls = getStatus.mock.calls.length;
    await act(() => vi.advanceTimersByTimeAsync(5 * 60_000));
    expect(getStatus.mock.calls.length).toBe(calls);

    getStatus.mockResolvedValue(readyLocked);
    fireEvent.click(screen.getByRole("button", { name: "Tarkista uudelleen" }));
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    expect(getStatus.mock.calls.length).toBe(calls + 1);
    expect(onTerminal).toHaveBeenCalledWith(readyLocked);
  });
});
