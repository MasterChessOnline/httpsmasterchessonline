import type { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  ClientOnly,
  type ErrorComponentProps,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useLocation,
  useRouter,
} from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Suspense, lazy, useEffect, useRef, type ReactNode } from "react";
import { HelmetProvider } from "react-helmet-async";

import {
  AppChrome,
  AppMobileNav,
  RootDeferredOverlays,
  isHomePath,
  useRouteZone,
} from "./-app-chrome";
import RouteLoader from "@/components/RouteLoader";
import PlayTimeTracker from "@/components/shop/PlayTimeTracker";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { I18nProvider } from "@/i18n/I18nProvider";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import { CONSENT_DEFAULTS_SCRIPT } from "@/lib/consent-defaults";
import { SITE_JSON_LD } from "@/lib/site-jsonld";

import appCss from "../styles.css?url";

const OfflineBanner = lazy(() => import("@/components/OfflineBanner"));
const SiteRatingJsonLd = lazy(() => import("@/components/SiteRatingJsonLd"));
const Analytics = lazy(() => import("@/components/Analytics"));
const ReferralTracker = lazy(() => import("@/hooks/useReferralTracker"));
const DonationMilestoneBodyAttr = lazy(() => import("@/components/DonationMilestoneBodyAttr"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const CookieConsent = lazy(() => import("@/components/CookieConsent"));

const SITE_TITLE = "Master Chess (MasterChess) — Play Chess Online Free, Bots & Analysis";
const SITE_DESCRIPTION =
  "Master Chess (MasterChess.live): play chess online free vs players or AI bots, join daily chess tournaments, analyze your games with Stockfish, solve daily puzzles, train endgames and prep for your opponents.";
const OG_TITLE = "MasterChess — Play Chess Online Free · Tournaments, Bots & Analysis";
const OG_DESCRIPTION =
  "More Than Chess. Build Your Legacy. — Play chess online free, join daily tournaments, analyze games with Stockfish, and become part of the MasterChess community.";
const FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700;800&family=Caveat:wght@500;600;700&display=swap";

// SOCIAL ENTRY, DECIDED BEFORE THE APP BOOTS (ported from the old index.html).
// Most paid clicks land on "/" (Instagram bio links and ad links get shortened by
// hand). Detect the social click in the first frame and send it to the ad funnel.
const SOCIAL_ENTRY_SCRIPT = `(function(){try{var p=location.pathname;if(p!=="/")return;var qs=new URLSearchParams(location.search);var raw=(qs.get("utm_source")||qs.get("ref")||"").toLowerCase();var ref="";try{ref=document.referrer?new URL(document.referrer).hostname:""}catch(e){}var ua=navigator.userAgent||"";var social="";if(/instagram|^ig$/.test(raw)||/instagram/i.test(ref)||/Instagram/i.test(ua))social="instagram";else if(/tiktok|^tt$/.test(raw)||/tiktok/i.test(ref))social="tiktok";else if(/facebook|meta|^fb$/.test(raw)||/facebook/i.test(ref)||/FBAN|FBAV|FB_IAB/i.test(ua))social="facebook";var signedIn=false;for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&k.indexOf("sb-")===0&&k.indexOf("-auth-token")>0)signedIn=true}if(social&&!signedIn&&sessionStorage.getItem("mc_social_routed")!=="1"){sessionStorage.setItem("mc_social_routed","1");if(!qs.get("utm_source"))qs.set("utm_source",social);qs.set("detected","inline");location.replace("/ig?"+qs.toString())}}catch(e){}})();`;

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
      { name: "author", content: "MasterChess" },
      {
        name: "keywords",
        content:
          "chess, play chess, chess online, free chess, online chess, chess game, chess website, chess app, play chess online, chess vs computer, chess bots, chess tournaments, chess analysis, stockfish chess, chess openings, opening trainer, learn chess, chess lessons, chess rating, chess elo, chess club, masterchess, masterchess.live",
      },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
      { name: "theme-color", content: "#0b0b0d", media: "(prefers-color-scheme: dark)" },
      { name: "theme-color", content: "#0b0b0d", media: "(prefers-color-scheme: light)" },
      { name: "color-scheme", content: "dark light" },
      { name: "google-site-verification", content: "dlmxLE2WITGYdQXxGSeNlMMOC86hhW-IPObiVqgfXVg" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "MasterChess" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "application-name", content: "Master Chess" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "MasterChess" },
      { property: "og:url", content: "https://masterchess.live/" },
      { property: "og:title", content: OG_TITLE },
      { property: "og:description", content: OG_DESCRIPTION },
      { property: "og:image", content: "https://masterchess.live/og-image.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "MasterChess — premium online chess platform" },
      { property: "og:locale", content: "en_US" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: OG_TITLE },
      { name: "twitter:description", content: OG_DESCRIPTION },
      { name: "twitter:image", content: "https://masterchess.live/og-image.jpg" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: FONTS_HREF },
      { rel: "canonical", href: "https://masterchess.live/" },
      { rel: "icon", type: "image/png", href: "/favicon.png?v=3" },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "MasterChess.live News",
        href: "https://masterchess.live/rss.xml",
      },
      {
        rel: "alternate",
        type: "application/atom+xml",
        title: "MasterChess.live News",
        href: "https://masterchess.live/rss.xml",
      },
      { rel: "preconnect", href: "https://kicabdwgdyabibioycbq.supabase.co", crossOrigin: "anonymous" },
      { rel: "dns-prefetch", href: "https://kicabdwgdyabibioycbq.supabase.co" },
      { rel: "preconnect", href: "https://i.ytimg.com", crossOrigin: "anonymous" },
      { rel: "dns-prefetch", href: "https://i.ytimg.com" },
      { rel: "preload", as: "image", href: "/masterchess-logo.png", fetchPriority: "high" },
    ],
    scripts: [
      // Consent defaults stay first, so no tag can load before them.
      { children: CONSENT_DEFAULTS_SCRIPT },
      { children: SOCIAL_ENTRY_SCRIPT },
      ...SITE_JSON_LD.map((children) => ({ type: "application/ld+json", children })),
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundPage,
  errorComponent: RootError,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <div id="root">{children}</div>
        <Scripts />
      </body>
    </html>
  );
}

function NotFoundPage() {
  return (
    <ClientOnly fallback={<RouteLoader />}>
      <Suspense fallback={<RouteLoader />}>
        <NotFound />
      </Suspense>
    </ClientOnly>
  );
}

function RootError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="max-w-md text-center">
        <h1 className="font-display text-3xl font-semibold">This page didn't load</h1>
        <p className="mt-3 text-sm text-muted-foreground">Something went wrong on our side. Try again or go back home.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            Try again
          </button>
          <Link to="/" className="rounded-md border border-border px-4 py-2 text-sm font-semibold">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function safeRun(task: () => void) {
  try {
    task();
  } catch {
    // Non-critical bootstraps must never crash startup.
  }
}

// ported from main.tsx — browser-only startup work, run once after the app mounts.
function useAppBootstrap() {
  useEffect(() => {
    // After a new release, old chunk files disappear. If an open tab asks for one,
    // reload once to pick up the fresh version instead of showing a blank screen.
    const RELOAD_KEY = "mc_chunk_reload_at";
    const onPreloadError = (event: Event) => {
      try {
        const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
        if (Date.now() - last < 10_000) return; // avoid reload loops
        sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
      } catch {
        /* ignore */
      }
      event.preventDefault();
      window.location.reload();
    };
    window.addEventListener("vite:preloadError", onPreloadError);

    // Everything below is non-critical and runs after the first paint.
    const boot = async () => {
      const [themes, boardThemes, a11y] = await Promise.all([
        import("@/lib/site-themes"),
        import("@/lib/board-themes"),
        import("@/lib/accessibility"),
      ]);
      safeRun(themes?.bootstrapSiteTheme);
      safeRun(boardThemes?.bootstrapVisualSettings);
      safeRun(a11y?.bootstrapA11y);

      await new Promise<void>((resolve) => window.setTimeout(resolve, 350));
      const [sounds, track, analytics] = await Promise.all([
        import("@/lib/chess-sounds"),
        import("@/lib/track"),
        import("@/lib/analytics"),
      ]);
      safeRun(sounds?.bootstrapSoundPack);
      safeRun(track?.captureAttribution);
      // Funnel: records the visit day so a next-day return is measurable.
      import("@/lib/funnel").then((m) => safeRun(m.markVisit)).catch(() => {});
      safeRun(analytics?.bootstrapAnalytics);
      // Monitoring (errors + real-user Core Web Vitals).
      import("@/lib/monitoring")
        .then((m) => {
          safeRun(m.bootstrapMonitoring);
          void m.reportFunnel("page_view");
        })
        .catch(() => {});
    };
    const start = () => void boot().catch(() => {});
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(start, { timeout: 1200 });
    } else {
      window.setTimeout(start, 250);
    }

    return () => window.removeEventListener("vite:preloadError", onPreloadError);
  }, []);
}

function AnimatedOutlet() {
  const pathname = useLocation({ select: (l) => l.pathname });
  useRouteZone();

  // The first render must match the server, so the fade wrapper only starts
  // with the first in-app navigation. Phones and reduced-motion never get it:
  // it causes layout thrash and janky scroll on low-end devices. Home is
  // critical and is never wrapped (a stalled fade left it at opacity 0).
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
  }, []);
  const animate =
    mounted.current &&
    !isHomePath(pathname) &&
    !window.matchMedia("(max-width: 768px)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const outlet = (
    <Suspense fallback={<RouteLoader />}>
      <Outlet />
    </Suspense>
  );

  if (!animate) return outlet;
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 8, scale: 0.995 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.995 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        style={{ opacity: 1 }}
      >
        {outlet}
      </motion.div>
    </AnimatePresence>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useAppBootstrap();

  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <I18nProvider>
          <AuthProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <ClientOnly fallback={null}>
                <Suspense fallback={null}><OfflineBanner /></Suspense>
                <Suspense fallback={null}><SiteRatingJsonLd /></Suspense>
                <Suspense fallback={null}><Analytics /></Suspense>
                <Suspense fallback={null}><ReferralTracker /></Suspense>
                <Suspense fallback={null}><DonationMilestoneBodyAttr /></Suspense>
              </ClientOnly>
              <div className="pb-16 md:pb-0">
                <AnimatedOutlet />
              </div>
              <ClientOnly fallback={null}>
                <PlayTimeTracker />
                <AppChrome />
                <AppMobileNav />
                <RootDeferredOverlays />
                <Suspense fallback={null}><CookieConsent /></Suspense>
              </ClientOnly>
            </TooltipProvider>
          </AuthProvider>
        </I18nProvider>
      </HelmetProvider>
    </QueryClientProvider>
  );
}
