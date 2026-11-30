// Where "/" sends someone: business accounts open the dashboard; everyone else, signed in or
// browsing as a guest, lands on the map (2026-12-01 decision, replacing the Nov 24 /feed rule).
export function homePath(signedIn: boolean, role: string | null | undefined): "/dashboard" | "/map" {
  return signedIn && role === "business" ? "/dashboard" : "/map";
}
