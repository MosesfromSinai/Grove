// Where "/" sends someone (#170, Nov 24 decision): signed-out visitors browse the public
// feed, business accounts open the dashboard, and signed-in students land on the map.
export function homePath(signedIn: boolean, role: string | null | undefined): "/feed" | "/dashboard" | "/map" {
  if (!signedIn) return "/feed";
  return role === "business" ? "/dashboard" : "/map";
}
