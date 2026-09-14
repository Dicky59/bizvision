// Single source of copy for the /ai-audit landing page, in both languages.
// /ai-audit renders `fiContent`; /ai-audit/en renders `enContent`. Both routes
// share the same components (see AuditPageShell) — only the content object
// differs. Keep the two objects structurally identical; the `AuditContent` type
// enforces it at build time.

export interface AuditFormContent {
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  companyLabel: string;
  companyPlaceholder: string;
  painLabel: string;
  painPlaceholder: string;
  submit: string;
  submitting: string;
  privacyNote: string;
  requiredError: string;
  emailError: string;
  rateLimitError: string;
  genericError: string;
  successHeading: string;
  successBody: string;
}

export interface AuditContent {
  nav: {
    cta: string;
    /** Link to the other language's route. */
    langToggle: { label: string; href: string };
  };
  hero: {
    heading: string;
    intro: string;
    /** Label for the CTA that anchors down to the booking section (#audit). */
    ctaLabel: string;
    /** Small line rendered under the hero CTA. */
    note: string;
  };
  painPoints: {
    /** Optional mono eyebrow. EN omits it; FI sets it. */
    eyebrow?: string;
    heading: string;
    intro: string;
    rows: { title: string; body: string; who: string }[];
  };
  process: {
    eyebrow: string;
    heading: string;
    steps: { number: string; title: string; body: string }[];
  };
  whoItsFor: {
    eyebrow: string;
    heading: string;
    bullets: string[];
  };
  credibility: {
    eyebrow: string;
    text: string;
  };
  request: {
    heading: string;
    intro: string;
    /** Primary CTA — opens the Cal.com popup. */
    bookCta: string;
    /** Quiet heading above the demoted message form. */
    formHeading: string;
    form: AuditFormContent;
  };
  faq: {
    heading: string;
    items: { question: string; answer: string }[];
  };
  footer: {
    location: string;
    link: string;
  };
}

export const enContent: AuditContent = {
  nav: {
    cta: "Book your free audit",
    langToggle: { label: "FI", href: "/ai-audit" },
  },
  hero: {
    heading: "Your team is losing hours a week to work AI could handle.",
    intro:
      "We spend 20–30 minutes finding exactly where — email, leads, scheduling — then show you what to fix and what it's worth.",
    ctaLabel: "Book your free audit",
    note: "20–30 minutes. No pitch, no obligation.",
  },
  painPoints: {
    heading: "Where the time actually goes",
    intro:
      "Every business loses time somewhere different. These are the ones we see most.",
    rows: [
      {
        title: "Email",
        body: "Replying to the same questions, chasing replies, digging through threads for the one detail someone needs. We build a tool that drafts replies for your review — you approve, it sends.",
        who: "Common in law, insurance, property management",
      },
      {
        title: "Lead follow-up",
        body: "A lead goes quiet for two days and it's gone. We build follow-up that happens the moment someone shows interest, without you having to remember to do it.",
        who: "Common in real estate, sales-driven services",
      },
      {
        title: "Scheduling & quoting",
        body: "Back-and-forth to find a time, or hours spent putting together a quote that's mostly the same every time. We automate the repeatable part and leave the judgment calls to you.",
        who: "Common in contractors, service businesses, advertising agencies",
      },
      {
        title: "Documents & intake",
        body: "New client paperwork, contracts, and intake forms that all ask the same questions in different formats. We build something that reads it once and gets it where it needs to go.",
        who: "Common in law, accounting, property management, advertising agencies",
      },
    ],
  },
  process: {
    eyebrow: "// How the audit works",
    heading: "How the audit works",
    steps: [
      {
        number: "01",
        title: "We talk",
        body: "20–30 minutes. We ask how things actually work today — no pitching, no assumptions.",
      },
      {
        number: "02",
        title: "You get a plan",
        body: "A short written summary: 1–3 concrete fixes, roughly what they'd save you, and what they'd cost to build.",
      },
      {
        number: "03",
        title: "You decide",
        body: "If it's a fit, we build it. If it's not, you keep the plan either way. No pressure, no lock-in.",
      },
    ],
  },
  whoItsFor: {
    eyebrow: "// Who this is for",
    heading: "Who this is for",
    bullets: [
      "Small businesses, 2–20 people",
      "Real estate agencies & property managers",
      "Law firms & accounting practices",
      "Insurance agents & brokers",
      "Advertising & communications agencies",
      "Any team where email and client follow-up eat the week",
    ],
  },
  credibility: {
    eyebrow: "// Why BizVision",
    text: "I've spent years building software professionally — the same tools I'll use on your business are ones I use every day. I'm based in Helsinki, and happy to meet in person or over a video call — whatever's easiest for you. — Pekka Laine, BizVision",
  },
  request: {
    heading: "Book your free audit",
    intro:
      "Takes 20–30 minutes. You'll get a short written plan afterward, no matter what you decide.",
    bookCta: "Book a time",
    formHeading: "Or send us a message",
    form: {
      nameLabel: "Name",
      namePlaceholder: "Your name",
      emailLabel: "Email",
      emailPlaceholder: "you@company.fi",
      companyLabel: "Company",
      companyPlaceholder: "Company name",
      painLabel: "What's eating the most time right now? (optional)",
      painPlaceholder: "e.g. we're always behind on email",
      submit: "Book your free audit",
      submitting: "Sending…",
      privacyNote:
        "Your answers are used only to prepare and follow up on your audit request. No tracking, no storage beyond this email.",
      requiredError: "This field is required.",
      emailError: "Please enter a valid email address.",
      rateLimitError:
        "Too many requests sent. Please try again later or email info@bizvision.fi directly.",
      genericError:
        "Something went wrong. Please try again or email info@bizvision.fi directly.",
      successHeading: "Request sent",
      successBody: "Thanks — we'll be in touch to schedule your free audit.",
    },
  },
  faq: {
    heading: "A few questions",
    items: [
      {
        question: "Will this replace my staff?",
        answer:
          "No. It removes the repetitive part of the job — replying, chasing, filing — so people can spend time on the parts that need judgment.",
      },
      {
        question: "What does it cost?",
        answer:
          "The audit is free. If we find something worth fixing, you'll get a clear price before anything is built — nothing is scoped without your sign-off.",
      },
      {
        question: "Is my data safe?",
        answer:
          "Yes — we'll walk through exactly what's used and where during the audit itself, before anything touches your systems.",
      },
    ],
  },
  footer: {
    location: "BizVision — Helsinki",
    link: "bizvision.fi",
  },
};

export const fiContent: AuditContent = {
  nav: {
    cta: "Varaa ilmainen auditointi",
    langToggle: { label: "EN", href: "/ai-audit/en" },
  },
  hero: {
    heading:
      "Tiimisi käyttää joka viikko tunteja työhön, jonka tekoäly voisi hoitaa.",
    intro:
      "Käytämme 20–30 minuuttia prosessienne läpikäyntiin. Kerromme tarkalleen, missä kohdassa hukkaat aikaa ja miten se korjataan automaatiolla.",
    ctaLabel: "Varaa ilmainen auditointi",
    note: "20–30 minuuttia. Ei myyntipuheita, ei sitoumuksia.",
  },
  painPoints: {
    eyebrow: "// Mihin aika kuluu",
    heading: "Mihin aika oikeasti kuluu",
    intro:
      "Jokainen yritys hukkaa aikaa eri kohdissa. Usein ongelma ei ole suuri — se on vain toistuva.",
    rows: [
      {
        title: "Sähköposti",
        body: "Samojen kysymysten toistuva vastaaminen, vastausten perään kysely, oikean tiedon etsiminen viestiketjuista. Rakennamme työkalun, joka laatii vastausluonnokset tarkistettavaksi — sinä hyväksyt, se lähettää.",
        who: "Yleistä lakiasiaintoimistoissa, vakuutusalalla, kiinteistönhallinnassa",
      },
      {
        title: "Liidien seuranta",
        body: "Liidi hiljenee kahdeksi päiväksi ja se on menetetty. Rakennamme seurannan, joka käynnistyy heti kun joku osoittaa kiinnostusta — sinun ei tarvitse muistaa tehdä sitä.",
        who: "Yleistä kiinteistönvälityksessä, myyntivetoisissa palveluissa",
      },
      {
        title: "Ajanvaraus ja tarjoukset",
        body: "Edestakaista viestittelyä sopivan ajan löytämiseksi, tai tunteja tarjouksen kasaamiseen, joka on lähes aina samanlainen. Automatisoimme toistuvan osan ja jätämme harkintaa vaativat päätökset sinulle.",
        who: "Yleistä urakoitsijoilla, palveluyrityksissä, mainostoimistoissa ja viestintätoimistoissa",
      },
      {
        title: "Asiakirjat ja asiakastiedot",
        body: "Uuden asiakkaan paperityöt, sopimukset ja lomakkeet, jotka kysyvät samat asiat eri muodoissa. Rakennamme ratkaisun, joka lukee tiedot kerran ja vie ne oikeaan paikkaan.",
        who: "Yleistä lakiasiaintoimistoissa, tilitoimistoissa, kiinteistönhallinnassa, mainostoimistoissa ja viestintätoimistoissa",
      },
    ],
  },
  process: {
    eyebrow: "// Näin auditointi etenee",
    heading: "Näin auditointi etenee",
    steps: [
      {
        number: "01",
        title: "Keskustelemme",
        body: "20–30 minuuttia. Kysymme miten asiat oikeasti hoituvat tänään — ei myyntipuhetta, ei oletuksia.",
      },
      {
        number: "02",
        title: "Saat suunnitelman",
        body: "Lyhyt kirjallinen yhteenveto: 1–3 konkreettista korjausta, arvio säästöstä ja rakentamisen hinnasta.",
      },
      {
        number: "03",
        title: "Sinä päätät",
        body: "Jos sopii, rakennamme sen. Jos ei, suunnitelma jää sinulle joka tapauksessa. Ei painostusta, ei sitoumuksia.",
      },
    ],
  },
  whoItsFor: {
    eyebrow: "// Kenelle tämä on",
    heading: "Kenelle tämä on",
    bullets: [
      "Pienet yritykset, 2–20 henkilöä",
      "Kiinteistönvälitysyritykset ja -hallinta",
      "Lakiasiaintoimistot ja tilitoimistot",
      "Vakuutusedustajat ja -välittäjät",
      "Mainostoimistot ja viestintätoimistot",
      "Mikä tahansa tiimi, jossa sähköposti ja asiakasseuranta vievät viikon",
    ],
  },
  credibility: {
    eyebrow: "// Miksi BizVision",
    text: "Olen rakentanut ohjelmistoja ammattimaisesti jo vuosia — samat työkalut, joita käytän yrityksesi kanssa, ovat niitä, joita käytän joka päivä. Asun Helsingissä, ja tapaan mielelläni kasvotusten tai videopuhelun välityksellä — sen mukaan, mikä sinulle sopii parhaiten. — Pekka Laine, BizVision",
  },
  request: {
    heading: "Varaa ilmainen auditointi",
    intro:
      "Kestää 20–30 minuuttia. Saat lyhyen kirjallisen suunnitelman jälkikäteen, päätit sitten mitä tahansa.",
    bookCta: "Varaa aika",
    formHeading: "Tai lähetä meille viesti",
    form: {
      nameLabel: "Nimi",
      namePlaceholder: "Nimesi",
      emailLabel: "Sähköposti",
      emailPlaceholder: "sina@yritys.fi",
      companyLabel: "Yritys",
      companyPlaceholder: "Yrityksen nimi",
      painLabel: "Mikä vie eniten aikaa juuri nyt? (valinnainen)",
      painPlaceholder: "esim. olemme aina jäljessä sähköposteissa",
      submit: "Varaa ilmainen auditointi",
      submitting: "Lähetetään…",
      privacyNote:
        "Vastauksiasi käytetään vain auditoinnin valmisteluun ja siihen liittyvään yhteydenpitoon. Ei seurantaa, ei tallennusta tämän sähköpostin lisäksi.",
      requiredError: "Tämä kenttä on pakollinen.",
      emailError: "Tarkista sähköpostiosoite.",
      rateLimitError:
        "Liikaa lähetyksiä. Yritä hetken kuluttua uudelleen tai lähetä sähköpostia suoraan osoitteeseen info@bizvision.fi.",
      genericError:
        "Jotain meni pieleen. Yritä uudelleen tai lähetä sähköpostia suoraan osoitteeseen info@bizvision.fi.",
      successHeading: "Pyyntö lähetetty",
      successBody:
        "Kiitos — olemme yhteydessä ja sovimme ilmaisen auditoinnin ajankohdan.",
    },
  },
  faq: {
    heading: "Muutama kysymys",
    items: [
      {
        question: "Korvaako tämä henkilökuntani?",
        answer:
          "Ei. Se poistaa työn toistuvan osan — vastailun, perään kyselyn, arkistoinnin — jotta ihmiset voivat keskittyä osaamista vaativiin asioihin.",
      },
      {
        question: "Mitä tämä maksaa?",
        answer:
          "Auditointi on ilmainen. Jos löydämme jotain korjattavaa, saat selkeän hinnan ennen kuin mitään rakennetaan — mitään ei toteuteta ilman hyväksyntääsi.",
      },
      {
        question: "Onko tietoni turvassa?",
        answer:
          "Kyllä — käymme tarkalleen läpi mitä käytetään ja missä jo auditoinnin aikana, ennen kuin mikään koskettaa järjestelmiäsi.",
      },
    ],
  },
  footer: {
    location: "BizVision — Helsinki",
    link: "bizvision.fi",
  },
};
