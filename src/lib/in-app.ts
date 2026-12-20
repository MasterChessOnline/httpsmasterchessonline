/** Marker the phone app adds to its browser name, so the site knows it runs inside the app. */
export const PHONE_APP_MARKER = "MasterChessApp";

/** True when the site is shown inside the MasterChess phone app (App Store / Google Play build). */
export function isInPhoneApp(userAgent?: string): boolean {
  const ua = userAgent ?? (typeof navigator === "undefined" ? "" : navigator.userAgent);
  return ua.includes(PHONE_APP_MARKER);
}
