// Google Analytics (GA4) for the Replay gallery. The same property as the
// Astro site (site/src/components/GoogleAnalytics.astro), with the content
// group "replay". Production builds only; served from localhost, events queue
// in dataLayer but gtag.js isn't loaded.
const GA_ID = "G-G1Z36DQNQX";

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

export function initAnalytics(): void {
  if (!import.meta.env.PROD) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    // gtag.js expects the Arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { content_group: "replay" });
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
}

export function track(name: string, params: Record<string, unknown> = {}): void {
  window.gtag?.("event", name, params);
}
