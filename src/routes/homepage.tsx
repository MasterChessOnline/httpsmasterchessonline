import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";
import { HERO_IMAGE_SRC, HERO_IMAGE_SRCSET, HERO_IMAGE_SIZES } from "@/lib/hero-image";

const Index = lazy(() => import("@/pages/IndexFull"));

export const Route = createFileRoute("/homepage")({
  ssr: false,
  // Start the first-screen picture with the page itself instead of after the
  // page code has loaded.
  head: () => ({
    links: [
      {
        rel: "preload",
        as: "image",
        href: HERO_IMAGE_SRC,
        imageSrcSet: HERO_IMAGE_SRCSET,
        imageSizes: HERO_IMAGE_SIZES,
        fetchPriority: "high",
      },
    ],
  }),
  component: Index,
});
