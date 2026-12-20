import { useEffect, useState } from "react";

import { getSite } from "./api.gen";

// A backend published before `getSite` existed answers 404: the site's own public address stands in.
const FALLBACK = "https://masterchess.live/";

let known: string | null = null;

/** The address of masterchess.live for this app, or null while it is being asked for. */
export function useSiteUrl(): string | null {
  const [url, setUrl] = useState(known);
  useEffect(() => {
    if (known) return;
    let alive = true;
    getSite()
      .then((site) => site.homeUrl)
      .catch(() => FALLBACK)
      .then((home) => {
        known = home;
        if (alive) setUrl(home);
      });
    return () => {
      alive = false;
    };
  }, []);
  return url;
}

/** A page of the site, from its path ("/puzzles"). */
export function sitePage(home: string, path: string): string {
  return home.replace(/\/+$/, "") + (path.startsWith("/") ? path : `/${path}`);
}
