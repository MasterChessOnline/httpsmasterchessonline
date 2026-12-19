import { createFileRoute } from "@tanstack/react-router";
import { lazy } from "react";

const SkillTree = lazy(() => import("@/pages/SkillTree"));

export const Route = createFileRoute("/skill-tree")({
  ssr: false,
  component: SkillTree,
});
