// Shape of the `AiAudit` namespace in src/messages/{fi,en}.json (minus `meta`).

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
