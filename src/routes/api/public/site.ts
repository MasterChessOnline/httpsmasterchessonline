import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/site")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getSite",
        summary: "The public address of the MasterChess site, which the app shows inside its Home tab.",
        public: true,
        output: z.object({ homeUrl: z.string() }),
        handler: async ({ request }) => {
          const site = process.env["LOVABLE_SITE_URL"] ?? new URL(request.url).origin;
          // A preview address sits behind Lovable's own sign-in and cannot be shown inside the app: use the live site.
          const host = new URL(site).hostname;
          const preview = host === "localhost" || host.startsWith("id-preview--") || /-dev\./.test(host) || host.endsWith("lovableproject.com");
          return { homeUrl: preview ? "https://masterchess.live/" : `${site.replace(/\/+$/, "")}/` };
        },
      }),
    ),
  },
});
