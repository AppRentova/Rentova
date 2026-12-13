"use client";

import { useEffect, useRef } from "react";
import type { Map as MapLibreMap } from "maplibre-gl";
import type { Coordinates } from "../lib/geo";

const DEFAULT_MAP_STYLE = "https://tiles.openfreemap.org/styles/bright";

export function CarLocationMap({
  location,
  label,
}: {
  location: Coordinates;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);

  useEffect(() => {
    let disposed = false;

    async function init() {
      if (!ref.current || mapRef.current) return;
      const maplibre = await import("maplibre-gl");
      if (disposed || !ref.current) return;
      maplibre.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
      const map = new maplibre.Map({
        container: ref.current,
        style: process.env.NEXT_PUBLIC_MAP_STYLE_URL || DEFAULT_MAP_STYLE,
        center: [location.lng, location.lat],
        zoom: 13.4,
        interactive: false,
        attributionControl: { compact: true },
      });
      mapRef.current = map;

      map.on("load", () => {
        if (disposed) return;
        map.addSource("car-pin", {
          type: "geojson",
          data: {
            type: "FeatureCollection",
            features: [
              {
                type: "Feature",
                properties: {},
                geometry: { type: "Point", coordinates: [location.lng, location.lat] },
              },
            ],
          },
        });
        map.addLayer({
          id: "car-pin-halo",
          type: "circle",
          source: "car-pin",
          paint: { "circle-radius": 20, "circle-color": "#8c01de", "circle-opacity": 0.16 },
        });
        map.addLayer({
          id: "car-pin-dot",
          type: "circle",
          source: "car-pin",
          paint: {
            "circle-radius": 9,
            "circle-color": "#8c01de",
            "circle-stroke-width": 3,
            "circle-stroke-color": "#ffffff",
          },
        });
      });
    }

    init();
    return () => {
      disposed = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [location.lat, location.lng]);

  return <div ref={ref} className="detail-mini-map" aria-label={`Map near ${label}`} />;
}
