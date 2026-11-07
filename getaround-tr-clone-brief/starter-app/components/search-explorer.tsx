"use client";

import { List, Map } from "lucide-react";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Coordinates } from "../lib/geo";
import type { Vehicle } from "../lib/vehicles";
import { SearchResultCard } from "./search-result-card";
import { VehicleMapShell } from "./vehicle-map-shell";
import { fetchVehicles } from "../lib/vehicle-api";

export function SearchExplorer({ vehicles, userLocation }: { vehicles: Vehicle[]; userLocation: Coordinates | null }) {
  const remoteVehicles = useQuery({ queryKey: ["vehicles", "search"], queryFn: () => fetchVehicles(), initialData: vehicles });
  const displayedVehicles = remoteVehicles.data;
  const [activeId, setActiveId] = useState(displayedVehicles[0]?.id ?? null);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");

  useEffect(() => {
    if (!displayedVehicles.some((vehicle) => vehicle.id === activeId)) setActiveId(displayedVehicles[0]?.id ?? null);
  }, [activeId, displayedVehicles]);

  return <>
    <div className="search-view-switch" aria-label="Search view">
      <button type="button" className={mobileView === "list" ? "is-active" : ""} onClick={() => setMobileView("list")}><List aria-hidden="true" /> List</button>
      <button type="button" className={mobileView === "map" ? "is-active" : ""} onClick={() => setMobileView("map")}><Map aria-hidden="true" /> Map</button>
    </div>
    <div className="search-explorer" data-mobile-view={mobileView}>
      <section className="search-results-pane" aria-label="Available cars">
        <div className="results-heading"><strong>{displayedVehicles.length} cars nearby</strong><span>{userLocation ? "Sorted by GPS distance" : "Live API inventory"}</span></div>
        <div className="search-results-scroll">{displayedVehicles.length ? displayedVehicles.map((vehicle, index) => <SearchResultCard key={vehicle.id} vehicle={vehicle} active={vehicle.id === activeId} priority={index < 2} onActive={setActiveId} />) : <div className="empty-results"><Map aria-hidden="true" /><strong>No cars found nearby</strong><p>Try a typed location or increase the search area.</p></div>}</div>
      </section>
      <VehicleMapShell vehicles={displayedVehicles} activeId={activeId} onActive={setActiveId} visible={mobileView === "map"} userLocation={userLocation} />
    </div>
  </>;
}
