// Global app chrome (overlays, notifiers, floating controls) — moved here from the old App.tsx (the "-" prefix keeps it out of the route tree).
// Everything in this file is browser-only and is mounted inside <ClientOnly> by src/routes/__root.tsx.
import { Suspense, lazy, useEffect } from "react";
import { useLocation } from "@/lib/router-compat";
// Tiny and needed on every page: bundled directly so a stale chunk can never blank the site.
import SocialTrafficRouter from "@/components/SocialTrafficRouter";

const CursorGlow = lazy(() => import("@/components/CursorGlow"));
const DepthLayers = lazy(() => import("@/components/DepthLayers"));
const MobileBottomNav = lazy(() => import("@/components/MobileBottomNav"));
const DailyEndgameRibbon = lazy(() => import("@/components/DailyEndgameRibbon"));
const AntiTiltWatcher = lazy(() => import("@/components/AntiTiltWatcher"));
const FloatingShareButton = lazy(() => import("@/components/FloatingShareButton"));
const FloatingPlayNow = lazy(() => import("@/components/FloatingPlayNow"));
const GuestSignupBar = lazy(() => import("@/components/GuestSignupBar"));
const BackendStatusBanner = lazy(() => import("@/components/BackendStatusBanner"));
const PendingSignupResume = lazy(() => import("@/components/PendingSignupResume"));
const StreakFlexController = lazy(() => import("@/components/StreakFlexController"));
const TitleUnlockGate = lazy(() => import("@/components/TitleUnlockGate"));
const GameInviteListener = lazy(() => import("@/components/GameInviteListener"));
const Analytics = lazy(() => import("@/components/Analytics"));
const OfflineBanner = lazy(() => import("@/components/OfflineBanner"));
const DonationMilestoneBodyAttr = lazy(() => import("@/components/DonationMilestoneBodyAttr"));
const SiteRatingJsonLd = lazy(() => import("@/components/SiteRatingJsonLd"));
const ReferralTracker = lazy(() => import("@/hooks/useReferralTracker"));
const AdminChessResults = lazy(() => import("@/pages/AdminChessResults"));
const PwaInstallBanner = lazy(() => import("@/components/PwaInstallBanner"));
const NotificationPrompt = lazy(() => import("@/components/NotificationPrompt"));
const DailyReminderNotifier = lazy(() => import("@/components/DailyReminderNotifier"));
const SmartNotifier = lazy(() => import("@/components/SmartNotifier"));
const AppBadgeSync = lazy(() => import("@/components/AppBadgeSync"));
const RewardFXLayer = lazy(() => import("@/components/RewardFXLayer"));
const MatchResultLayer = lazy(() => import("@/components/MatchResultLayer"));
const WelcomeBonusModal = lazy(() => import("@/components/WelcomeBonusModal"));
const ExitIntentModal = lazy(() => import("@/components/ExitIntentModal"));
const OnboardingWizard = lazy(() => import("@/components/OnboardingWizard"));
const WeeklyRecapModal = lazy(() => import("@/components/WeeklyRecapModal"));
const ChannelWelcomeBanner = lazy(() => import("@/components/ChannelWelcomeBanner"));
const LiveGameResumeBar = lazy(() => import("@/components/LiveGameResumeBar"));

export function isHomePath(pathname: string) {
  return pathname === "/" || pathname === "/home" || pathname === "/homepage" || pathname === "/index";
}

/**
 * PAID-AD LANDING PATHS
 * Ad traffic arrives on a slow mobile connection inside the Instagram in-app
 * browser. Every fixed bar, notifier and decorative layer delays the one thing
 * the ad promised: a playable board. These routes therefore mount NO global
 * chrome at all — no bottom tab bar, no guest bars, no notifiers.
 */
export function isAdLandingPath(pathname: string) {
  return pathname === "/ig" || pathname === "/start" || pathname.startsWith("/ads/");
}

export function RootDeferredOverlays() {
  const location = useLocation();
  const isHome = isHomePath(location.pathname);

  // Home is the highest-traffic mobile entry. None of these background
  // notifiers are needed before a visitor has entered the product, and each
  // one creates its own effects/listeners/chunk request. Keep the entry screen
  // quiet and interactive; the overlays remain available everywhere else.
  if (isHome || isAdLandingPath(location.pathname)) return null;


  return (
    <>
      <Suspense fallback={null}><NotificationPrompt /></Suspense>
      <Suspense fallback={null}><DailyReminderNotifier /></Suspense>
      <Suspense fallback={null}><SmartNotifier /></Suspense>
      <Suspense fallback={null}><AppBadgeSync /></Suspense>
      <Suspense fallback={null}><RewardFXLayer /></Suspense>
      <Suspense fallback={null}><MatchResultLayer /></Suspense>
      <Suspense fallback={null}><WelcomeBonusModal /></Suspense>
      <Suspense fallback={null}><ExitIntentModal /></Suspense>
      <Suspense fallback={null}><OnboardingWizard /></Suspense>
      <Suspense fallback={null}><WeeklyRecapModal /></Suspense>
      <Suspense fallback={null}><PwaInstallBanner /></Suspense>
    </>
  );
}

// Tiny and needed on every page: bundled directly so a stale chunk can never blank the site.

export function AppChrome() {
  const location = useLocation();
  const isHome = isHomePath(location.pathname);
  const isMobile = typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches;

  // Paid ad landings: nothing but the page itself. The board is the ad's promise.
  if (isAdLandingPath(location.pathname)) {
    return <Suspense fallback={null}><PendingSignupResume /></Suspense>;
  }



  // The homepage owns its own navigation and conversion UI. On phones, avoid
  // mounting the decorative/global controller stack behind it; these listeners
  // and fixed layers were a major source of input and scroll lag.
  if (isHome && isMobile) {
    return (
      <>
        <Suspense fallback={null}><BackendStatusBanner /></Suspense>
        <Suspense fallback={null}><PendingSignupResume /></Suspense>
        <Suspense fallback={null}><SocialTrafficRouter /></Suspense>
        <Suspense fallback={null}><LiveGameResumeBar /></Suspense>
      </>
    );
  }

  return (
    <>
      <Suspense fallback={null}><DepthLayers /></Suspense>
      <Suspense fallback={null}><CursorGlow /></Suspense>
      <Suspense fallback={null}><AntiTiltWatcher /></Suspense>
      <Suspense fallback={null}><TitleUnlockGate /></Suspense>
      <Suspense fallback={null}><GameInviteListener /></Suspense>
      <Suspense fallback={null}><DailyEndgameRibbon /></Suspense>
      <Suspense fallback={null}><StreakFlexController /></Suspense>
      <Suspense fallback={null}><FloatingShareButton /></Suspense>
      <Suspense fallback={null}><FloatingPlayNow /></Suspense>
      <Suspense fallback={null}><GuestSignupBar /></Suspense>
      <Suspense fallback={null}><BackendStatusBanner /></Suspense>
      <Suspense fallback={null}><PendingSignupResume /></Suspense>
      <Suspense fallback={null}><SocialTrafficRouter /></Suspense>
      <Suspense fallback={null}><ChannelWelcomeBanner /></Suspense>
      <Suspense fallback={null}><LiveGameResumeBar /></Suspense>

    </>
  );
}

export function AppMobileNav() {
  const location = useLocation();
  // The tab bar stole a third of the first screen on ad landings — and every
  // tab was an exit from the funnel. Not mounted there.
  if (isAdLandingPath(location.pathname)) return null;
  return <Suspense fallback={null}><MobileBottomNav /></Suspense>;
}


export function useRouteZone() {
  const location = useLocation();
  const p = location.pathname;
  useEffect(() => {
  let zone = "";
  if (p.startsWith("/play") || p === "/" || p.startsWith("/bot") || p.startsWith("/beat")) zone = "play";
  else if (p.startsWith("/learn") || p.startsWith("/lessons") || p.startsWith("/openings") || p.startsWith("/coach") || p.startsWith("/training") || p.startsWith("/puzzle") || p.startsWith("/daily-puzzle") || p.startsWith("/guides") || p.startsWith("/glossary")) zone = "learn";
  else if (p.startsWith("/tournament") || p.startsWith("/leaderboard") || p.startsWith("/battle-royale") || p.startsWith("/team-battles")) zone = "tourney";
  else if (p.startsWith("/community") || p.startsWith("/clubs") || p.startsWith("/club/") || p.startsWith("/friends") || p.startsWith("/live") || p.startsWith("/profile") || p.startsWith("/u/")) zone = "community";
  else if (p.startsWith("/news") || p.startsWith("/blog") || p.startsWith("/press")) zone = "news";
  if (zone) document.documentElement.setAttribute("data-zone", zone);
  else document.documentElement.removeAttribute("data-zone");
  }, [p]);
}

