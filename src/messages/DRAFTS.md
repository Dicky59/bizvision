# Draft copy for sign-off: A6 assessment pages

Every key below is **draft** copy written for these pages; nothing else in the
`Assessment` and `Bot` namespaces is. The rest is verbatim from
`docs/a6-api-contract.md` (texts marked approved, §3 labels, §4.6 bot page, §5.1
messages) and must not be reworded.

**How to sign off:** edit the text in `src/messages/fi.json` / `en.json` if needed,
then delete the row here. Merge to `main` only when this list is empty.

Rules followed: sinuttelu in Finnish; "maksuton tekoälyauditointi" / "the free AI
audit" (inflected in Finnish only where the grammar demands it, e.g.
`cta.audit.body`); no promised savings, nothing "instant", no time shorter than
1–2 minutes, nothing claimed to be exact; the assessment is stated to be
automated and based on the site's public pages.

`<audit>`, `<privacy>` and `<bot>` mark link text (the audit page, the privacy
notice, the bot page). `{…}` are placeholders.

**Note:** existing site copy (e.g. `AuditCta`, `AiAudit.hero`) says "ilmainen
auditointi" / "free audit". These drafts follow your "maksuton tekoälyauditointi"
rule, so the site now uses both. Not changed here; your call.

## Page meta (title / description)

| Key | fi | en |
|---|---|---|
| `Assessment.meta.flow.title` | Tekoälykartoitus yrityksellesi \| BizVision | AI assessment for your company \| BizVision |
| `Assessment.meta.flow.description` | Automaattinen tekoälykartoitus verkkosivusi julkisten sivujen perusteella: prosessit, joita tekoäly voisi auttaa hoitamaan, ja arvio niihin kuluvasta ajasta. | An automated AI assessment based on your website's public pages: processes AI could help with, and an estimate of the time they take. |
| `Assessment.meta.report.title` | Kartoituksen raportti \| BizVision | Assessment report \| BizVision |
| `Assessment.meta.report.description` | Tekoälykartoituksen raportti. | Your AI assessment report. |
| `Assessment.meta.unsubscribe.title` | Muistutusviestit \| BizVision | Reminder emails \| BizVision |
| `Assessment.meta.unsubscribe.description` | Peru tekoälykartoituksen muistutusviestit. | Stop the AI assessment reminder emails. |
| `Bot.meta.title` | BizVisionBot \| BizVision | BizVisionBot \| BizVision |
| `Bot.meta.description` | Mikä BizVisionBot on, mitä se lukee ja miten sen voi estää robots.txt-tiedostolla. | What BizVisionBot is, what it reads and how to block it with robots.txt. |

## Flow page intro

| Key | fi | en |
|---|---|---|
| `Assessment.page.eyebrow` | // tekoälykartoitus | // AI assessment |
| `Assessment.page.heading` | Missä tekoäly voisi säästää yrityksesi aikaa? | Where could AI save your company time? |
| `Assessment.page.intro` | Anna verkkosivusi osoite ja muutama tieto yrityksestäsi. Saat lyhyen raportin prosesseista, joita tekoäly voisi auttaa hoitamaan, ja arvion niihin kuluvasta ajasta. | Enter your website address and a few details about your company. You get a short report on processes AI could help with, and an estimate of the time they take. |
| `Assessment.page.automatedNote` | Kartoitus on automaattinen: tekoäly tekee sen sivustosi julkisten sivujen perusteella. Se on suuntaa antava arvio, ei tarkka laskelma. | The assessment is automated: AI makes it from your website's public pages. It is an indicative estimate, not an exact calculation. |
| `Assessment.page.botNote` | Sivustosi lukee verkkolukijamme BizVisionBot. <bot>Lue, miten se toimii.</bot> | Your site is read by our web reader, BizVisionBot. <bot>How it works.</bot> |

## Form

| Key | fi | en |
|---|---|---|
| `Assessment.form.urlLabel` | Verkkosivusi osoite | Your website address |
| `Assessment.form.urlPlaceholder` | esimerkki.fi | example.com |
| `Assessment.form.industryLabel` | Toimiala | Industry |
| `Assessment.form.industryPlaceholder` | Valitse toimiala | Choose an industry |
| `Assessment.form.sizeLabel` | Henkilöstön määrä | Company size |
| `Assessment.form.sizePlaceholder` | Valitse koko | Choose a size |
| `Assessment.form.painCounter` | {count}/{max} merkkiä | {count}/{max} characters |
| `Assessment.form.privacyNote` | Lomakkeen tiedot ja sivustoltasi luettu teksti käsitellään <privacy>tietosuojaselosteen</privacy> mukaisesti. | We process the form details and the text read from your site as described in the <privacy>privacy notice</privacy>. |
| `Assessment.form.submit` | Tee kartoitus | Start the assessment |
| `Assessment.form.submitting` | Aloitetaan… | Starting… |

## Field errors

| Key | fi | en |
|---|---|---|
| `Assessment.fieldErrors.summary` | Tarkista merkityt kentät. | Please check the marked fields. |
| `Assessment.fieldErrors.required` | Tämä kenttä on pakollinen. | This field is required. |
| `Assessment.fieldErrors.email` | Tarkista sähköpostiosoite. | Please enter a valid email address. |
| `Assessment.fieldErrors.consent` | Valitse tämä, jotta voimme avata raportin ja lähettää sen sinulle. | Tick this box to open the report and get it by email. |
| `Assessment.fieldErrors.invalid` | Tarkista tämä kenttä. | Please check this field. |

## Results, progress, preview, unlock

| Key | fi | en |
|---|---|---|
| `Assessment.errors.auditOffer` | Haluatko käydä asian läpi ihmisen kanssa? Varaa <audit>maksuton tekoälyauditointi</audit>. | Want to go through it with a person? Book <audit>the free AI audit</audit>. |
| `Assessment.failed.heading` | Kartoitusta ei voitu tehdä | The assessment could not be made |
| `Assessment.insufficient.heading` | Raporttia ei voitu laatia | We could not write a report |
| `Assessment.progress.heading` | Kartoitus on käynnissä | Your assessment is running |
| `Assessment.progress.checking` | Tarkistetaan… | Checking… |
| `Assessment.preview.eyebrow` | // esikatselu | // preview |
| `Assessment.preview.locked` | lukittu | locked |
| `Assessment.unlock.heading` | Koko raportti | The full report |
| `Assessment.unlock.intro` | Kerro nimesi ja sähköpostiosoitteesi, niin näet kaikki löydetyt mahdollisuudet. | Enter your name and email to see all the opportunities we found. |
| `Assessment.unlock.submitting` | Avataan… | Opening… |

## Report labels

| Key | fi | en |
|---|---|---|
| `Assessment.report.eyebrow` | // raportti | // report |
| `Assessment.report.hoursLabel` | Arvioitu aika | Estimated time |
| `Assessment.report.whyLabel` | Miksi tähän kuluu aikaa | Why it takes time |
| `Assessment.report.howLabel` | Miten tekoäly voi auttaa | How AI can help |
| `Assessment.report.packageLabel` | Sopiva ratkaisu | Matching solution |
| `Assessment.report.buildsOnLabel` | Rakentuu olemassa olevan päälle | Builds on what you have |
| `Assessment.report.nextStepButton` | Varaa maksuton tekoälyauditointi | Book the free AI audit |

## Report and unsubscribe pages

| Key | fi | en |
|---|---|---|
| `Assessment.reportPage.heading` | Tekoälykartoituksen raportti | Your AI assessment report |
| `Assessment.reportPage.loading` | Haetaan raporttia… | Loading the report… |
| `Assessment.unsubscribe.heading` | Muistutusviestit | Reminder emails |
| `Assessment.unsubscribe.explainer` | Emme lähetä muistutusta tähän osoitteeseen mistään tallessa olevasta kartoituksesta. Jos pyydät myöhemmin uuden raportin, lähetämme sen silti. | We won't send a reminder to this address about any assessment we still hold. If you request a new report later, we'll still send it. |
| `Assessment.unsubscribe.sending` | Perutaan… | Stopping… |

## CTA bands (shown only after launch)

| Key | fi | en |
|---|---|---|
| `Assessment.cta.home.eyebrow` | // tekoälykartoitus | // AI assessment |
| `Assessment.cta.home.heading` | Mitä tekoäly voisi hoitaa yrityksessäsi? | What could AI handle in your company? |
| `Assessment.cta.home.body` | Automaattinen kartoitus verkkosivusi julkisten sivujen perusteella. Valmis noin 1–2 minuutissa, maksutta. | An automated assessment based on your website's public pages. Ready in about 1–2 minutes, free of charge. |
| `Assessment.cta.home.button` | Tee kartoitus | Start the assessment |
| `Assessment.cta.audit.eyebrow` | // ennen auditointia | // before the audit |
| `Assessment.cta.audit.heading` | Haluatko ensin suuntaa antavan arvion? | Want an indicative estimate first? |
| `Assessment.cta.audit.body` | Tee automaattinen kartoitus verkkosivusi julkisten sivujen perusteella. Raportti on hyvä pohja maksuttomalle tekoälyauditoinnille. | Run an automated assessment based on your website's public pages. The report is a good starting point for the free AI audit. |
| `Assessment.cta.audit.button` | Tee kartoitus | Start the assessment |

_58 draft keys._
