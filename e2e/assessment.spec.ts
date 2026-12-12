import { expect, test } from "@playwright/test";
import readyUnlocked from "../docs/a6-contract/fixtures/ready-unlocked.json";
import readyLocked from "../docs/a6-contract/fixtures/ready-locked.json";
import pending from "../docs/a6-contract/fixtures/status-pending.json";
import analysing from "../docs/a6-contract/fixtures/status-analysing.json";
import created from "../docs/a6-contract/fixtures/created.json";
import { API_ORIGIN, fakeApi, TOKEN, type FakeApi } from "./fake-api";

function expectTokenOnlyInHeaders(api: FakeApi, token = TOKEN) {
  for (const r of api.all) expect(r.url, r.url).not.toContain(token);
  for (const r of api.all) {
    for (const [k, v] of Object.entries(r.headers)) {
      if (k !== "x-assessment-token") expect(`${k}: ${v}`).not.toContain(token);
    }
  }
}

test.describe("report page (§4.2)", () => {
  test("emailed link: report shows, fragment removed, F5 shows it again", async ({ page }) => {
    const api = await fakeApi(page);
    api.on("GET", "/report", { status: 200, body: readyUnlocked });

    await page.goto(`/kartoitus/raportti#${TOKEN}`);
    await expect(page.getByRole("heading", { name: readyUnlocked.report!.title })).toBeVisible();
    expect(page.url()).toBe("http://localhost:3200/kartoitus/raportti");

    const stored = await page.evaluate(() => sessionStorage.getItem("bv:assessment:report"));
    expect(JSON.parse(stored!)).toEqual({ assessment_id: readyUnlocked.assessment_id, token: TOKEN });

    await page.reload();
    await expect(page.getByRole("heading", { name: readyUnlocked.report!.title })).toBeVisible();
    await expect(page.getByText(/vanhentunut/)).toHaveCount(0);

    const reportCalls = api.api.filter((r) => r.url === `${API_ORIGIN}/v1/assessment/bizvision/report`);
    expect(reportCalls).toHaveLength(2);
    for (const c of reportCalls) {
      expect(c.headers["x-assessment-token"]).toBe(TOKEN);
      expect(c.headers["referer"]).toBeUndefined();
    }
    expectTokenOnlyInHeaders(api);
    // No assessment data in localStorage or cookies (next-intl's own NEXT_LOCALE cookie is pre-existing).
    const [lsLength, cookies] = await page.evaluate(() => [localStorage.length, document.cookie] as const);
    expect(lsLength).toBe(0);
    expect(cookies).not.toContain(TOKEN);
    expect(cookies).not.toMatch(/assessment/i);
    await expect(page.locator('script[src="https://agents.bizvision.fi/widget.v1.js"]')).toHaveCount(1);
  });

  test("locale switch, in-site navigation and Back still work after the fragment is removed", async ({ page }) => {
    const api = await fakeApi(page);
    api.on("GET", "/report", { status: 200, body: readyUnlocked });
    await page.goto(`/kartoitus/raportti#${TOKEN}`);
    await expect(page.getByRole("heading", { name: readyUnlocked.report!.title })).toBeVisible();

    // The switcher replaces the history entry (existing behaviour) and maps the split slug.
    const switcher = page.getByRole("group", { name: "Language" }).first();
    await switcher.getByRole("button", { name: "EN" }).click();
    await expect(page).toHaveURL("http://localhost:3200/en/assessment/report");
    await expect(page.getByRole("heading", { name: "Your AI assessment report" })).toBeVisible();
    await expect(page.getByRole("heading", { name: readyUnlocked.report!.title })).toBeVisible();
    await switcher.getByRole("button", { name: "FI" }).click();
    await expect(page).toHaveURL("http://localhost:3200/kartoitus/raportti");
    await expect(page.getByRole("heading", { name: readyUnlocked.report!.title })).toBeVisible();

    // Client navigation away and Back: Next's router copes with our replaceState.
    await page.locator("header").getByRole("link").first().click();
    await expect(page).toHaveURL("http://localhost:3200/");
    await page.goBack();
    await expect(page).toHaveURL("http://localhost:3200/kartoitus/raportti");
    await expect(page.getByRole("heading", { name: readyUnlocked.report!.title })).toBeVisible();
    expectTokenOnlyInHeaders(api);
  });

  test("no fragment, no storage: 'link incomplete', nothing sent", async ({ page }) => {
    const api = await fakeApi(page);
    await page.goto("/kartoitus/raportti");
    await expect(page.getByText("Linkistä puuttuu tunniste. Avaa linkki uudelleen sähköpostistasi.")).toBeVisible();
    expect(api.api).toHaveLength(0);
  });

  test("404: expired text, stored token cleared", async ({ page }) => {
    const api = await fakeApi(page);
    api.on("GET", "/report", { status: 404, body: { error: { code: "not_found" } } });
    await page.goto(`/en/assessment/report#${TOKEN}`);
    await expect(page.getByText("This link has expired or is not valid. Reports can be opened for 90 days.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Start a new assessment" })).toHaveAttribute("href", "/en/assessment");
    expect(await page.evaluate(() => sessionStorage.getItem("bv:assessment:report"))).toBeNull();
  });
});

test.describe("unsubscribe page (§4.5)", () => {
  test("nothing on load; one POST on click; reload reads storage", async ({ page }) => {
    const api = await fakeApi(page);
    api.on("POST", "/unsubscribe", { status: 204 });

    await page.goto(`/kartoitus/lopeta#${TOKEN}`);
    await expect(page.getByText("Haluatko, ettemme lähetä sinulle muistutusviestejä?")).toBeVisible();
    expect(page.url()).toBe("http://localhost:3200/kartoitus/lopeta");
    await page.waitForTimeout(1_500);
    expect(api.api).toHaveLength(0);

    await page.reload();
    await expect(page.getByRole("button", { name: "Peru muistutusviestit" })).toBeVisible();
    await page.waitForTimeout(1_000);
    expect(api.api).toHaveLength(0);

    await page.getByRole("button", { name: "Peru muistutusviestit" }).click();
    await expect(page.getByText("Valmis. Emme lähetä sinulle muistutusviestejä.")).toBeVisible();
    expect(api.api).toHaveLength(1);
    expect(api.api[0]).toMatchObject({ method: "POST", url: `${API_ORIGIN}/v1/assessment/bizvision/unsubscribe` });
    expect(api.api[0].headers["x-assessment-token"]).toBe(TOKEN);
    expectTokenOnlyInHeaders(api);
  });
});

test.describe("flow (§4.1)", () => {
  test("form → progress → (reload resumes) → preview → unlock → report", async ({ page }) => {
    const api = await fakeApi(page);
    let status = 0;
    api.on("GET", /^\/[0-9a-f-]{36}$/, () => ({
      status: 200,
      body: status++ < 2 ? pending : status < 4 ? analysing : readyLocked,
    }));
    api.on("POST", /^\/[0-9a-f-]{36}\/unlock$/, { status: 200, body: readyUnlocked });

    await page.goto("/kartoitus");
    await page.getByLabel("Verkkosivusi osoite").fill("esimerkki.fi");
    await page.getByLabel("Toimiala").selectOption("retail");
    await page.getByLabel("Henkilöstön määrä").selectOption("5-19");
    await page.getByRole("checkbox", { name: "Chat" }).check();
    await page.getByRole("button", { name: "Tee kartoitus" }).click();

    await expect(page.getByRole("heading", { name: "Kartoitus on käynnissä" })).toBeVisible();
    const createCall = api.api.find((r) => r.method === "POST" && r.url.endsWith("/bizvision"))!;
    expect(JSON.parse(createCall.body!)).toEqual({
      url: "esimerkki.fi",
      industry: "retail",
      company_size: "5-19",
      pain_point: null,
      visitor_has: ["chat"],
      language: "fi",
      fax: "",
    });
    expect(await page.evaluate(() => sessionStorage.getItem("bv:assessment:flow"))).toBe(JSON.stringify(created));

    await page.reload();
    await expect(page.getByRole("heading", { name: readyLocked.preview!.title })).toBeVisible({ timeout: 20_000 });

    await page.locator("#as-name").fill("Maija");
    await page.locator("#as-email").fill("maija@esimerkki.fi");
    await page.getByRole("checkbox", { name: /Lähetä raportti sähköpostiini/ }).check();
    await page.getByRole("button", { name: "Avaa koko raportti" }).click();
    await expect(page.getByRole("heading", { name: readyUnlocked.report!.title })).toBeVisible();
    await expect(page.getByText("Lähetämme linkin raporttiin myös sähköpostiisi.", { exact: false })).toBeVisible();

    // Reload after unlock shows the report.
    status = 99;
    api.on("GET", /^\/[0-9a-f-]{36}$/, { status: 200, body: readyUnlocked });
    await page.reload();
    await expect(page.getByRole("heading", { name: readyUnlocked.report!.title })).toBeVisible();

    // A second site in the same tab: start over from the report.
    await page.getByRole("button", { name: "Tee uusi kartoitus" }).click();
    await expect(page.getByLabel("Verkkosivusi osoite")).toHaveValue("");
    expect(await page.evaluate(() => sessionStorage.getItem("bv:assessment:flow"))).toBeNull();
    await page.reload();
    await expect(page.getByLabel("Verkkosivusi osoite")).toBeVisible();
    expectTokenOnlyInHeaders(api, created.token);
  });

  test("create 403 (production before launch) shows 'not available' with the audit link", async ({ page }) => {
    const api = await fakeApi(page);
    api.on("POST", "", { status: 403, body: { error: { code: "forbidden" } } });
    await page.goto("/en/assessment");
    await page.getByLabel("Your website address").fill("example.com");
    await page.getByLabel("Industry").selectOption("it");
    await page.getByLabel("Company size").selectOption("1-4");
    await page.getByRole("button", { name: "Start the assessment" }).click();
    // Scoped: Next's route announcer also has role="alert".
    const alert = page.locator("#main-content").getByRole("alert");
    await expect(alert).toHaveText(
      "The assessment is not available right now. Please try again later or book the free AI audit.",
    );
    await expect(alert.getByRole("link", { name: "the free AI audit" })).toHaveAttribute("href", "/en/ai-audit");
  });

  test("keyboard: Tab never reaches the honeypot", async ({ page }) => {
    await fakeApi(page);
    await page.goto("/kartoitus");
    await page.getByLabel("Verkkosivusi osoite").focus();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => (document.activeElement as HTMLInputElement | null)?.name)).not.toBe("fax");
    }
    await expect(page.locator('input[name="fax"]')).not.toBeInViewport();
  });
});

test.describe("headers, routes, sitemap", () => {
  const cases: [string, number, boolean][] = [
    ["/kartoitus", 200, false],
    ["/en/assessment", 200, false],
    ["/kartoitus/raportti", 200, true],
    ["/kartoitus/lopeta", 200, true],
    ["/en/assessment/report", 200, true],
    ["/en/assessment/unsubscribe", 200, true],
    ["/bot", 200, false],
    ["/en/bot", 200, false],
  ];
  // Report and unsubscribe pages stay noindex after launch; flow and bot pages are indexable.
  for (const [path, status, noindexHeader] of cases) {
    test(`${path}: ${status}, no-referrer${noindexHeader ? ", noindex" : ""}`, async ({ request }) => {
      const res = await request.get(path);
      expect(res.status()).toBe(status);
      expect(res.headers()["referrer-policy"]).toBe("no-referrer");
      if (noindexHeader) expect(res.headers()["x-robots-tag"]).toContain("noindex");
      const html = await res.text();
      expect(html).toContain("https://agents.bizvision.fi/widget.v1.js");
      if (noindexHeader) expect(html).toMatch(/<meta name="robots" content="noindex/);
      else expect(html).not.toMatch(/<meta name="robots" content="noindex/);
    });
  }

  for (const path of ["/en/kartoitus", "/assessment", "/en/kartoitus/raportti", "/assessment/report"]) {
    test(`${path} is 404 (wrong locale for the slug)`, async ({ request }) => {
      expect((await request.get(path)).status()).toBe(404);
    });
  }

  test("real-transport build: no mock banner on any assessment page", async ({ page }) => {
    await fakeApi(page);
    for (const path of ["/kartoitus", "/en/assessment", "/kartoitus/raportti", "/en/assessment/report", "/kartoitus/lopeta", "/en/assessment/unsubscribe"]) {
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.getByTestId("assessment-mock-banner")).toHaveCount(0);
      await expect(page.getByText(/testidataa|uses test data/)).toHaveCount(0);
    }
  });

  test("the sitemap lists the four new pages, never report or unsubscribe", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    expect(xml).toContain("https://www.bizvision.fi/ai-audit");
    for (const u of ["/kartoitus", "/en/assessment", "/bot", "/en/bot"]) {
      expect(xml).toContain(`<loc>https://www.bizvision.fi${u}</loc>`);
    }
    expect(xml).not.toMatch(/raportti|lopeta|\/report|unsubscribe/);
  });

  test("the bot page is the approved Finnish text", async ({ page }) => {
    await fakeApi(page);
    await page.goto("/bot");
    await expect(page.getByRole("heading", { level: 1, name: "BizVisionBot" })).toBeVisible();
    await expect(page.getByText("User-agent: BizVisionBot")).toBeVisible();
    await expect(page.locator("#main-content").getByRole("link", { name: "info@bizvision.fi" })).toHaveAttribute("href", "mailto:info@bizvision.fi");
  });
});
