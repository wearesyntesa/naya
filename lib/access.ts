import type { Session } from "next-auth";

export const visibilityLabel = {
  internal: "Internal",
  external: "External",
} as const;

export function canView(
  visibility: "internal" | "external",
  session: Session | null,
) {
  if (visibility === "external") return true;
  return session?.isMember === true;
}
