import { Suspense } from "react";
import { MapExplorer } from "@/components/map/map-explorer";

export default function MapPage() {
  return (
    <Suspense fallback={null}>
      <MapExplorer />
    </Suspense>
  );
}
