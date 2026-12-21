import { beforeEach, describe, expect, it, vi } from "vitest";

// Rule: a started guest game is reported to Google only when the visitor's
// advertising choice permits it, at most once, and never inside the phone app.
const SEND_TO = "AW-18648288373/KzfNCPvwr9EdEPWYmbxF";

function conversions(): unknown[][] {
  return (window.dataLayer as unknown as ArrayLike<unknown>[])
    .map((entry) => Array.from(entry))
    .filter((args) => args[0] === "event" && args[1] === "conversion");
}

async function load() {
  vi.resetModules();
  return import("@/lib/google-ads");
}

describe("started guest game reporting", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    document.head.querySelectorAll("script[data-google-ads]").forEach((s) => s.remove());
    window.dataLayer = [];
    // @ts-expect-error reset between tests
    delete window.gtag;
    Object.defineProperty(navigator, "globalPrivacyControl", { value: false, configurable: true });
  });

  it("sends nothing after the visitor rejects advertising", async () => {
    localStorage.setItem("cookie_consent_advertising", JSON.stringify({ choice: "denied", at: Date.now() }));
    const { reportGuestGameStarted } = await load();
    expect(await reportGuestGameStarted()).toBe(false);
    expect(conversions()).toHaveLength(0);
    expect(document.querySelector("script[data-google-ads]")).toBeNull();
  });

  it("sends the started game once after the visitor accepts", async () => {
    localStorage.setItem("cookie_consent_advertising", JSON.stringify({ choice: "granted", at: Date.now() }));
    const { reportGuestGameStarted } = await load();
    expect(await reportGuestGameStarted()).toBe(true);
    expect(await reportGuestGameStarted()).toBe(false);
    const sent = conversions();
    expect(sent).toHaveLength(1);
    expect(sent[0]?.[2]).toEqual({ send_to: SEND_TO });
  });

  it("sends nothing when the browser asks not to be tracked", async () => {
    localStorage.setItem("cookie_consent_advertising", JSON.stringify({ choice: "granted", at: Date.now() }));
    Object.defineProperty(navigator, "globalPrivacyControl", { value: true, configurable: true });
    const { reportGuestGameStarted } = await load();
    expect(await reportGuestGameStarted()).toBe(false);
    expect(conversions()).toHaveLength(0);
  });

  it("sends nothing inside the phone app", async () => {
    localStorage.setItem("cookie_consent_advertising", JSON.stringify({ choice: "granted", at: Date.now() }));
    const ua = navigator.userAgent;
    Object.defineProperty(navigator, "userAgent", { value: ua + " MasterChessApp", configurable: true });
    const { reportGuestGameStarted } = await load();
    expect(await reportGuestGameStarted()).toBe(false);
    Object.defineProperty(navigator, "userAgent", { value: ua, configurable: true });
    expect(conversions()).toHaveLength(0);
  });
});
