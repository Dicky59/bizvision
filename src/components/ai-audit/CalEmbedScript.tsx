"use client";

import Script from "next/script";

/**
 * Cal.com element-click embed. Loads Cal's loader, inits the "30min" namespace,
 * and themes the popup to match this page's spruce accent (--color-ochre on
 * .ai-audit-theme = #2F4B3C). Any element with `data-cal-link` /
 * `data-cal-namespace` / `data-cal-config` opens the booking popup on click —
 * see the "Book a time" button in AuditRequestSection.
 *
 * Wrapped in next/script (afterInteractive) rather than a raw <script> tag: a
 * raw <script> with text children rendered by React never executes, and
 * next/script handles injection, ordering, and dedup correctly.
 */
export default function CalEmbedScript() {
  return (
    <Script id="cal-embed" strategy="afterInteractive">
      {`
        (function (C, A, L) { let p = function (a, ar) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if(typeof namespace === "string"){cal.ns[namespace] = cal.ns[namespace] || api;p(cal.ns[namespace], ar);p(cal, ["initNamespace", namespace]);} else p(cal, ar); return;} p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
        Cal("init", "30min", {origin:"https://app.cal.com"});
        Cal.config = Cal.config || {};
        Cal.config.forwardQueryParams = true;
        Cal.ns["30min"]("ui", {"theme":"light","cssVarsPerTheme":{"light":{"cal-brand":"#2F4B3C"}},"hideEventTypeDetails":false,"layout":"month_view"});
      `}
    </Script>
  );
}
