import hero1280 from "@/assets/hero-chess-1280.webp";
import hero768 from "@/assets/hero-chess-768.webp";

// The homepage backdrop is the largest thing in the first screen. The route
// preloads it from the page head with these same values, so the browser starts
// the download before the page code has arrived; the two must stay identical
// or the picture is fetched twice.
export const HERO_IMAGE_SRC = hero1280;
export const HERO_IMAGE_SRCSET = `${hero768} 768w, ${hero1280} 1280w`;
// The picture is darkened to about a quarter brightness behind the title, so
// phones take the small file: half the declared width keeps a 3x screen on it.
export const HERO_IMAGE_SIZES = "(max-width: 768px) 50vw, 100vw";
