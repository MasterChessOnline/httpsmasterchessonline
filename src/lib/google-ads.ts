// Google Ads tag and the one counted result: a started guest game.
// The tag loads only when the visitor's advertising choice permits it, and never inside the phone app.
import { permitsOrdinaryAds, updateGoogleAdConsent } from "@/lib/ad-consent";
import { isInPhoneApp } from "@/lib/in-app";

export const GOOGLE_ADS_ID = "AW-18648288373";
export const GUEST_GAME_STARTED_SEND_TO = "AW-18648288373/KzfNCPvwr9EdEPWYmbxF";
const REPORTED_KEY = "mc_ads_guest_game_started";

function gpc(): boolean {
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

/** Loads the Google tag when advertising is permitted. Resolves false when it must stay off. */
export async function loadGoogleAds(): Promise<boolean> {
  if (typeof window === "undefined" || isInPhoneApp() || gpc()) return false;
  const allowed = await permitsOrdinaryAds();
  if (!allowed) return false;
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function () {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer.push(arguments);
    };
  updateGoogleAdConsent("granted");
  if (document.querySelector("script[data-google-ads]")) return true;
  window.gtag("set", "developer_id.dZjgwMW", true);
  window.gtag("js", new Date());
  window.gtag("config", GOOGLE_ADS_ID);
  const script = document.createElement("script");
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GOOGLE_ADS_ID);
  script.async = true;
  script.dataset["googleAds"] = "";
  document.head.appendChild(script);
  return true;
}

/** Reports a started guest game once per browser session, only when advertising is permitted. */
export async function reportGuestGameStarted(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    if (sessionStorage.getItem(REPORTED_KEY) === "1") return false;
  } catch {
    /* storage unavailable: fall through and rely on Google's once-per-click counting */
  }
  const loaded = await loadGoogleAds();
  if (!loaded || !(await permitsOrdinaryAds())) return false;
  try {
    sessionStorage.setItem(REPORTED_KEY, "1");
  } catch {
    /* ignore */
  }
  window.gtag("event", "conversion", { send_to: GUEST_GAME_STARTED_SEND_TO });
  return true;
}
