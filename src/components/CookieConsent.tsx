import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Link, useLocation } from "@/lib/router-compat";
import { needsAnswer, onConsentChange, readChoice, saveChoices, type Purpose } from "@/lib/consent";
import { loadGoogleAds } from "@/lib/google-ads";

const PURPOSES: Purpose[] = ["analytics", "advertising"];
export const OPEN_COOKIE_SETTINGS_EVENT = "open-cookie-settings";

/** Opens Cookie settings from any link on the site, keeping the current choice. */
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
}

type View = "closed" | "banner" | "settings";

export default function CookieConsent() {
  const { pathname } = useLocation();
  const onPolicyPage = pathname === "/privacy";
  const [view, setView] = useState<View>("closed");
  const [required, setRequired] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const gpc =
    typeof navigator !== "undefined" &&
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

  const syncSwitches = useCallback(() => {
    setAnalytics(readChoice("analytics") === "granted");
    setAdvertising(readChoice("advertising") === "granted");
  }, []);

  // Ask when an answer is missing, and keep the ad tag in step with the choice.
  useEffect(() => {
    let alive = true;
    const check = () =>
      void needsAnswer(PURPOSES).then((needed) => {
        if (!alive) return;
        setRequired(needed);
        if (needed) setView((v) => (v === "closed" ? "banner" : v));
      });
    check();
    void loadGoogleAds();
    const off = onConsentChange(() => {
      check();
      void loadGoogleAds();
    });
    const open = () => {
      syncSwitches();
      setView("settings");
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
    return () => {
      alive = false;
      off();
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, open);
    };
  }, [syncSwitches]);

  const modal = view !== "closed" && !onPolicyPage;

  // While it blocks the page: lock scrolling, make the rest inert, move focus in.
  useEffect(() => {
    if (!modal) return;
    const root = document.getElementById("root");
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    root?.setAttribute("inert", "");
    panelRef.current?.querySelector<HTMLElement>("button")?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      root?.removeAttribute("inert");
    };
  }, [modal, view]);

  // On the policy page the panel must not cover the end of the text.
  useEffect(() => {
    if (view === "closed" || !onPolicyPage) return;
    const prev = document.body.style.paddingBottom;
    const pad = () => {
      document.body.style.paddingBottom = `${panelRef.current?.offsetHeight ?? 0}px`;
    };
    pad();
    window.addEventListener("resize", pad);
    return () => {
      window.removeEventListener("resize", pad);
      document.body.style.paddingBottom = prev;
    };
  }, [view, onPolicyPage]);

  if (view === "closed" || typeof document === "undefined") return null;

  const answerAll = (choice: "granted" | "denied") => {
    saveChoices({ analytics: choice, advertising: choice });
    setView("closed");
  };
  const saveSettings = () => {
    saveChoices({
      analytics: analytics ? "granted" : "denied",
      advertising: advertising ? "granted" : "denied",
    });
    setView("closed");
  };

  const panel = (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal={modal ? "true" : undefined}
      aria-labelledby="cookie-consent-title"
      data-testid="cookie-consent"
      className={
        modal
          ? "w-full max-w-lg rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl"
          : "fixed inset-x-0 bottom-0 z-[200] border-t border-border bg-card p-5 text-card-foreground shadow-2xl"
      }
    >
      <div className={modal ? "" : "mx-auto max-w-3xl"}>
        <h2 id="cookie-consent-title" className="font-display text-2xl font-semibold text-foreground">
          {view === "banner" ? "Your privacy choice" : "Cookie settings"}
        </h2>

        {view === "banner" ? (
          <>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              We count visits without identifying you. If you accept, we also measure clicks, and we use cookies to
              measure whether our advertising brings players who start a game. This helps us improve the site and
              measure our advertising. Read our{" "}
              <Link to="/privacy" className="text-primary underline">
                privacy policy
              </Link>
              .
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Button variant="outline" className="h-11 font-semibold" onClick={() => answerAll("denied")}>
                Reject all
              </Button>
              <Button variant="outline" className="h-11 font-semibold" onClick={() => answerAll("granted")}>
                Accept all
              </Button>
            </div>
            <button
              type="button"
              className="mt-4 block w-full text-center text-xs text-muted-foreground underline hover:text-foreground"
              onClick={() => {
                syncSwitches();
                setView("settings");
              }}
            >
              Cookie settings
            </button>
          </>
        ) : (
          <>
            {gpc && (
              <p className="mt-3 text-sm text-muted-foreground">
                Your browser sends a privacy signal asking sites not to track you, so these stay off.
              </p>
            )}
            <ul className="mt-4 space-y-4">
              <li className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-foreground">Necessary</p>
                  <p className="text-xs text-muted-foreground">
                    Keeps you signed in and the site working. Always on. We also count visits without identifying you.
                  </p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">Always on</span>
              </li>
              <li className="flex items-start justify-between gap-4">
                <div>
                  <label htmlFor="consent-analytics" className="text-sm font-semibold text-foreground">
                    Analytics, provided by Lovable
                  </label>
                  <p className="text-xs text-muted-foreground">Measures clicks so we can improve the site.</p>
                </div>
                <Switch
                  id="consent-analytics"
                  className="shrink-0"
                  checked={!gpc && analytics}
                  disabled={gpc}
                  onCheckedChange={setAnalytics}
                />
              </li>
              <li className="flex items-start justify-between gap-4">
                <div>
                  <label htmlFor="consent-advertising" className="text-sm font-semibold text-foreground">
                    Advertising, provided by Google
                  </label>
                  <p className="text-xs text-muted-foreground">
                    Uses cookies to measure whether our ads bring players who start a game.
                  </p>
                </div>
                <Switch
                  id="consent-advertising"
                  className="shrink-0"
                  checked={!gpc && advertising}
                  disabled={gpc}
                  onCheckedChange={setAdvertising}
                />
              </li>
            </ul>
            <div className="mt-5 flex gap-3">
              {!required && (
                <Button variant="ghost" className="h-11 flex-1" onClick={() => setView("closed")}>
                  Cancel
                </Button>
              )}
              <Button className="h-11 flex-1 font-semibold" onClick={saveSettings}>
                Save choices
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );

  return createPortal(
    modal ? (
      <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4">{panel}</div>
    ) : (
      panel
    ),
    document.body,
  );
}
