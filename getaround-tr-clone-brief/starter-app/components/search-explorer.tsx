"use client";

import { useQuery } from "@tanstack/react-query";
import { List, Map } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Coordinates } from "../lib/geo";
import { fetchVehicles } from "../lib/vehicle-api";
import type { Vehicle, VehicleSearchFilters } from "../lib/vehicles";
import { useLocale } from "./locale-provider";
import { SearchResultCard } from "./search-result-card";
import { VehicleMapShell } from "./vehicle-map-shell";

export function SearchExplorer({
  vehicles,
  filters,
  userLocation,
  onClearFilters,
}: {
  vehicles: Vehicle[];
  filters: VehicleSearchFilters;
  userLocation: Coordinates | null;
  onClearFilters?: () => void;
}) {
  const { messages } = useLocale();
  const t = messages.search;
  const mountedAtRef = useRef(Date.now());

  const queryKeySignature = [
    "vehicles",
    "search",
    filters.location ?? "",
    filters.category ?? "",
    filters.accessMode ?? "",
    filters.transmission ?? "",
    filters.fuel ?? "",
    Boolean(filters.instantBook),
    filters.maxPrice ?? "",
    filters.sort ?? "",
    userLocation?.lat ?? "",
    userLocation?.lng ?? "",
  ] as const;

  const isInitialKey =
    !filters.location &&
    !filters.category &&
    !filters.accessMode &&
    !filters.transmission &&
    !filters.fuel &&
    !filters.instantBook &&
    !filters.maxPrice &&
    (!filters.sort || filters.sort === "recommended") &&
    !userLocation;

  const remoteVehicles = useQuery({
    queryKey: queryKeySignature,
    queryFn: () => fetchVehicles(filters),
    initialData: vehicles,
    initialDataUpdatedAt: isInitialKey ? mountedAtRef.current : 0,
  });

  const displayedVehicles = remoteVehicles.data ?? vehicles;
  const [activeId, setActiveId] = useState(displayedVehicles[0]?.id ?? null);
  const [mobileView, setMobileView] = useState<"list" | "map">("list");

  useEffect(() => {
    if (!displayedVehicles.some((vehicle) => vehicle.id === activeId)) {
      setActiveId(displayedVehicles[0]?.id ?? null);
    }
  }, [activeId, displayedVehicles]);

  return (
    <>
      <div className="search-view-switch" aria-label="Search view">
        <button
          type="button"
          className={mobileView === "list" ? "is-active" : ""}
          onClick={() => setMobileView("list")}
        >
          <List aria-hidden="true" /> List
        </button>
        <button
          type="button"
          className={mobileView === "map" ? "is-active" : ""}
          onClick={() => setMobileView("map")}
        >
          <Map aria-hidden="true" /> Map
        </button>
      </div>
      <div className="search-explorer" data-mobile-view={mobileView}>
        <section className="search-results-pane" aria-label="Available cars">
          <div className="results-heading">
            <strong>
              {displayedVehicles.length} {t.carsNearby}
            </strong>
            <span>{userLocation ? t.sortedByGps : t.liveInventory}</span>
          </div>
          <div className="search-results-scroll">
            {displayedVehicles.length ? (
              displayedVehicles.map((vehicle, index) => (
                <SearchResultCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  active={vehicle.id === activeId}
                  priority={index < 2}
                  onActive={setActiveId}
                />
              ))
            ) : (
              <div className="empty-results">
                <Map aria-hidden="true" />
                <strong>{t.noCarsTitle}</strong>
                <p>{t.noCarsDesc}</p>
                {onClearFilters && (
                  <button
                    type="button"
                    className="button button-dark"
                    style={{ marginTop: 14 }}
                    onClick={onClearFilters}
                  >
                    {t.clearFilters}
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
        <VehicleMapShell
          vehicles={displayedVehicles}
          activeId={activeId}
          onActive={setActiveId}
          visible={mobileView === "map"}
          userLocation={userLocation}
        />
      </div>
    </>
  );
}
