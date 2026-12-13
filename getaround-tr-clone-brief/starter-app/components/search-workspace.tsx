"use client";

import * as Popover from "@radix-ui/react-popover";
import { ChevronDown, LocateFixed, MapPin, SlidersHorizontal } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import type { Coordinates } from "../lib/geo";
import { parseCoordinates } from "../lib/geo";
import { filterVehicles, type AccessMode, type Vehicle, type VehicleSearchFilters } from "../lib/vehicles";
import { useLocale } from "./locale-provider";
import { SearchExplorer } from "./search-explorer";
import { RentalDatePicker } from "./ui/rental-date-picker";

type LocationState = "idle" | "locating" | "ready" | "denied" | "unsupported" | "error";

export type InitialSearchParams = {
  location?: string;
  category?: string;
  accessMode?: AccessMode | "all";
  transmission?: string;
  fuel?: string;
  instantBook?: boolean;
  maxPrice?: number;
  sort?: "recommended" | "price_asc" | "rating_desc" | "distance_asc";
  pickupDate?: string;
  returnDate?: string;
  pickupTime?: string;
  returnTime?: string;
};

export function SearchWorkspace({
  vehicles,
  initialParams = {},
}: {
  vehicles: Vehicle[];
  initialParams?: InitialSearchParams;
}) {
  const { messages } = useLocale();
  const t = messages.search;

  const [locationInput, setLocationInput] = useState(
    initialParams.location || "Kadıköy, Istanbul",
  );
  const [appliedLocation, setAppliedLocation] = useState(initialParams.location || "");
  const [userLocation, setUserLocation] = useState<Coordinates | null>(() =>
    parseCoordinates(initialParams.location),
  );
  const [locationState, setLocationState] = useState<LocationState>("idle");

  const [category, setCategory] = useState<string>(initialParams.category || "all");
  const [accessMode, setAccessMode] = useState<AccessMode | "all">(
    initialParams.accessMode || "all",
  );
  const [transmission, setTransmission] = useState<string>(
    initialParams.transmission || "all",
  );
  const [fuel, setFuel] = useState<string>(initialParams.fuel || "all");
  const [instantBook, setInstantBook] = useState<boolean>(
    Boolean(initialParams.instantBook),
  );
  const [maxPrice, setMaxPrice] = useState<string>(
    initialParams.maxPrice ? String(initialParams.maxPrice) : "",
  );
  const [sort, setSort] = useState<VehicleSearchFilters["sort"]>(
    initialParams.sort || "recommended",
  );

  const [openMenu, setOpenMenu] = useState<"type" | "transmission" | "more" | null>(null);

  const activeFilters: VehicleSearchFilters = useMemo(
    () => ({
      location: userLocation ? undefined : appliedLocation || undefined,
      coordinates: userLocation,
      category: category === "all" ? undefined : category,
      accessMode: accessMode === "all" ? undefined : accessMode,
      transmission: transmission === "all" ? undefined : transmission,
      fuel: fuel === "all" ? undefined : fuel,
      instantBook: instantBook || undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      sort,
      radiusKm: 35,
    }),
    [userLocation, appliedLocation, category, accessMode, transmission, fuel, instantBook, maxPrice, sort],
  );

  const filteredVehicles = useMemo(
    () => filterVehicles(vehicles, activeFilters),
    [vehicles, activeFilters],
  );

  const activeFilterCount =
    (category !== "all" ? 1 : 0) +
    (accessMode !== "all" ? 1 : 0) +
    (transmission !== "all" ? 1 : 0) +
    (fuel !== "all" ? 1 : 0) +
    (instantBook ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (sort && sort !== "recommended" ? 1 : 0);

  const clearFilters = () => {
    setCategory("all");
    setAccessMode("all");
    setTransmission("all");
    setFuel("all");
    setInstantBook(false);
    setMaxPrice("");
    setSort("recommended");
    setOpenMenu(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextLocation = String(formData.get("location") || "").trim();
    const parsedCoords = parseCoordinates(nextLocation);
    if (parsedCoords) {
      setUserLocation(parsedCoords);
      setAppliedLocation("");
    } else {
      setUserLocation(null);
      setAppliedLocation(nextLocation);
      if (locationState === "ready") setLocationState("idle");
    }
  };

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setLocationState("unsupported");
      return;
    }
    setLocationState("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const nextCoords = { lat: coords.latitude, lng: coords.longitude };
        setUserLocation(nextCoords);
        setAppliedLocation("");
        setLocationInput(`${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`);
        setLocationState("ready");
      },
      (error) =>
        setLocationState(error.code === error.PERMISSION_DENIED ? "denied" : "error"),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    );
  };

  const statusText = {
    idle: "",
    locating: t.locating,
    ready: `${filteredVehicles.length} cars within 35 km`,
    denied: "Location permission was blocked. Enable it in your browser settings.",
    unsupported: "This browser does not support location services.",
    error: "Your location could not be found. Try again.",
  }[locationState];

  return (
    <>
      <form className="search-command-bar" action="/search" onSubmit={handleSubmit}>
        <label className="search-location">
          <MapPin aria-hidden="true" />
          <span>{t.pickupLocation}</span>
          <input
            name="location"
            value={locationInput}
            onChange={(event) => setLocationInput(event.target.value)}
            autoComplete="street-address"
          />
        </label>
        <button
          className="gps-search-button"
          type="button"
          onClick={locate}
          disabled={locationState === "locating"}
        >
          <LocateFixed aria-hidden="true" />
          {locationState === "locating" ? t.locating : t.useMyLocation}
        </button>
        <RentalDatePicker
          initialPickupDate={initialParams.pickupDate}
          initialReturnDate={initialParams.returnDate}
          pickupTime={initialParams.pickupTime}
          returnTime={initialParams.returnTime}
        />
        <button className="search-submit" type="submit">
          {t.updateSearch}
        </button>
      </form>

      {statusText && (
        <div
          className={`gps-status gps-status-${locationState}`}
          role={locationState === "ready" ? "status" : "alert"}
        >
          {statusText}
        </div>
      )}

      <div className="search-filter-bar" aria-label="Search filters">
        <Popover.Root
          open={openMenu === "type"}
          onOpenChange={(open) => setOpenMenu(open ? "type" : null)}
        >
          <Popover.Trigger asChild>
            <button
              type="button"
              className={category !== "all" ? "is-selected" : undefined}
              aria-expanded={openMenu === "type"}
            >
              {category === "all" ? t.vehicleType : `Type: ${category.toUpperCase()}`}{" "}
              <ChevronDown aria-hidden="true" />
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content className="filter-popover" align="start" sideOffset={6}>
              <div className="filter-popover-options">
                {[
                  ["all", "All types"],
                  ["city", "City"],
                  ["suv", "SUV"],
                  ["family", "Family"],
                  ["electric", "Electric"],
                  ["commercial", "Commercial"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={category === value ? "is-active" : undefined}
                    onClick={() => {
                      setCategory(value);
                      setOpenMenu(null);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        <Popover.Root
          open={openMenu === "transmission"}
          onOpenChange={(open) => setOpenMenu(open ? "transmission" : null)}
        >
          <Popover.Trigger asChild>
            <button
              type="button"
              className={transmission !== "all" ? "is-selected" : undefined}
              aria-expanded={openMenu === "transmission"}
            >
              {transmission === "all" ? t.transmission : transmission}{" "}
              <ChevronDown aria-hidden="true" />
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content className="filter-popover" align="start" sideOffset={6}>
              <div className="filter-popover-options">
                {[
                  ["all", "All transmissions"],
                  ["Automatic", "Automatic"],
                  ["Manual", "Manual"],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={transmission === value ? "is-active" : undefined}
                    onClick={() => {
                      setTransmission(value);
                      setOpenMenu(null);
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        <button
          type="button"
          className={instantBook ? "is-selected" : undefined}
          aria-pressed={instantBook}
          onClick={() => setInstantBook((prev) => !prev)}
        >
          {t.instantBooking}
        </button>

        <Popover.Root
          open={openMenu === "more"}
          onOpenChange={(open) => setOpenMenu(open ? "more" : null)}
        >
          <Popover.Trigger asChild>
            <button type="button" className="more-filters" aria-expanded={openMenu === "more"}>
              <SlidersHorizontal aria-hidden="true" /> {t.moreFilters}{" "}
              {activeFilterCount > 0 && <span>{activeFilterCount}</span>}
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content className="filter-popover filter-popover-wide" align="start" sideOffset={6}>
              <div className="filter-popover-grid">
                <label>
                  <span>Access mode</span>
                  <select
                    value={accessMode}
                    onChange={(e) => setAccessMode(e.target.value as AccessMode | "all")}
                  >
                    <option value="all">All access modes</option>
                    <option value="CONNECT">Rentova Connect (keyless)</option>
                    <option value="KEY_EXCHANGE">Meet owner (key exchange)</option>
                  </select>
                </label>
                <label>
                  <span>Fuel type</span>
                  <select value={fuel} onChange={(e) => setFuel(e.target.value)}>
                    <option value="all">All fuel types</option>
                    <option value="Petrol">Petrol</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Electric">Electric</option>
                  </select>
                </label>
                <label>
                  <span>Max daily price (TRY)</span>
                  <input
                    type="number"
                    min="500"
                    step="100"
                    placeholder="e.g. 2000"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />
                </label>
                <label>
                  <span>Sort by</span>
                  <select
                    value={sort}
                    onChange={(e) =>
                      setSort(e.target.value as VehicleSearchFilters["sort"])
                    }
                  >
                    <option value="recommended">Recommended</option>
                    <option value="price_asc">Price: low to high</option>
                    <option value="rating_desc">Highest rated</option>
                    {userLocation && <option value="distance_asc">Nearest first</option>}
                  </select>
                </label>
                <div className="filter-popover-actions">
                  <button type="button" className="filter-clear-btn" onClick={clearFilters}>
                    {t.clearFilters}
                  </button>
                  <button
                    type="button"
                    className="button button-dark"
                    onClick={() => setOpenMenu(null)}
                  >
                    Apply
                  </button>
                </div>
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        {activeFilterCount > 0 && (
          <button type="button" className="filter-reset-inline" onClick={clearFilters}>
            {t.clearFilters}
          </button>
        )}
      </div>

      <SearchExplorer
        vehicles={filteredVehicles}
        filters={activeFilters}
        userLocation={userLocation}
        onClearFilters={activeFilterCount > 0 ? clearFilters : undefined}
      />
    </>
  );
}
