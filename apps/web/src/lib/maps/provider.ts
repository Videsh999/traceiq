/**
 * Map provider abstraction.
 * Swap LocalSvgCampusMap for Google Maps / Mapbox when credentials exist.
 */

export type MapProviderKind = "local_svg_demo" | "google_maps" | "mapbox";

export type MapPoint = {
  id: string;
  lat?: number;
  lng?: number;
  x?: number;
  y?: number;
  label: string;
};

export function resolveMapProvider(): {
  kind: MapProviderKind;
  status: "demonstration" | "pending_integration" | "live";
  message: string;
} {
  if (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()) {
    return {
      kind: "google_maps",
      status: "pending_integration",
      message: "Google Maps key present — adapter wiring pending.",
    };
  }
  return {
    kind: "local_svg_demo",
    status: "demonstration",
    message: "Using labelled local SVG campus map (no live geo provider).",
  };
}
