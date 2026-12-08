import { afterEach, describe, expect, it } from "vitest";
import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { API, errorResponse, http, HttpResponse, requestLog, server } from "../../../../test/msw";
import { renderIntl } from "../../../../test/render";
import UnsubscribePage from "../UnsubscribePage";
import { readStored, UNSUBSCRIBE_KEY } from "@/lib/assessment/storage";

const TOKEN = "unsub-token-Zm9yLXRlc3Rz";

async function settle(ms = 200) {
  await act(() => new Promise<void>((r) => setTimeout(r, ms)));
}

describe("Unsubscribe page (§4.5)", () => {
  afterEach(() => {
    for (const r of requestLog) expect(r.url).not.toContain(TOKEN);
    expect(document.body.innerHTML).not.toContain(TOKEN);
  });

  it("sends NOTHING on load; stores the token first, then removes the fragment", async () => {
    window.history.replaceState(null, "", `/kartoitus/lopeta#${TOKEN}`);
    renderIntl(<UnsubscribePage />);
    expect(await screen.findByText("Haluatko, ettemme lähetä sinulle muistutusviestejä?")).toBeInTheDocument();
    await settle();
    expect(requestLog).toHaveLength(0);
    expect(window.location.hash).toBe("");
    expect(readStored(UNSUBSCRIBE_KEY)).toEqual({ assessment_id: null, token: TOKEN });
  });

  it("reload reads the stored token (still nothing sent)", async () => {
    window.history.replaceState(null, "", `/kartoitus/lopeta#${TOKEN}`);
    const first = renderIntl(<UnsubscribePage />);
    await screen.findByRole("button", { name: "Peru muistutusviestit" });
    first.unmount();
    renderIntl(<UnsubscribePage />);
    expect(await screen.findByRole("button", { name: "Peru muistutusviestit" })).toBeInTheDocument();
    await settle();
    expect(requestLog).toHaveLength(0);
  });

  it("the button sends exactly one POST with the header; 204 → done text", async () => {
    server.use(http.post(`${API}/unsubscribe`, () => new HttpResponse(null, { status: 204 })));
    window.history.replaceState(null, "", `/kartoitus/lopeta#${TOKEN}`);
    const user = userEvent.setup();
    renderIntl(<UnsubscribePage />);
    const button = await screen.findByRole("button", { name: "Peru muistutusviestit" });
    await user.dblClick(button);
    expect(await screen.findByText("Valmis. Emme lähetä sinulle muistutusviestejä.")).toBeInTheDocument();
    expect(requestLog).toHaveLength(1);
    expect(requestLog[0]).toMatchObject({ method: "POST", url: `${API}/unsubscribe`, body: null });
    expect(requestLog[0].headers["x-assessment-token"]).toBe(TOKEN);
  });

  it("404 → the expired text (en)", async () => {
    server.use(http.post(`${API}/unsubscribe`, () => errorResponse("not_found")));
    window.history.replaceState(null, "", `/en/assessment/unsubscribe#${TOKEN}`);
    const user = userEvent.setup();
    renderIntl(<UnsubscribePage />, "en");
    expect(await screen.findByText("Do you want us to stop sending you reminder emails?")).toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: "Stop reminder emails" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("This link has expired or is not valid.");
    expect(readStored(UNSUBSCRIBE_KEY)).toBeNull();
  });

  it("no fragment and no storage: 'link incomplete'", async () => {
    window.history.replaceState(null, "", "/kartoitus/lopeta");
    renderIntl(<UnsubscribePage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Linkistä puuttuu tunniste.");
    expect(requestLog).toHaveLength(0);
  });
});
