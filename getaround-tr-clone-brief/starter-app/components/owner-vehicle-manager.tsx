"use client";

import { LocateFixed, MapPin, Plus, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import type { Coordinates } from "../lib/geo";
import { formatCurrency } from "../lib/i18n";
import { ownerVehicleDraftSchema } from "../lib/validation";
import type { AccessMode } from "../lib/vehicles";

type DraftVehicle = {
  id: string;
  name: string;
  district: string;
  city?: string;
  year: number;
  maskedPlate: string;
  accessMode?: AccessMode;
  dailyPrice?: number;
  docsReady?: boolean;
  location: Coordinates;
  createdAt: string;
};
const storageKey = "rentova.ownerVehicleDrafts";

export function OwnerVehicleManager() {
  const [drafts, setDrafts] = useState<DraftVehicle[]>([]);
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [savingMessage, setSavingMessage] = useState("");

  useEffect(() => {
    try {
      setDrafts(JSON.parse(localStorage.getItem(storageKey) || "[]"));
    } catch {
      setDrafts([]);
    }
  }, []);

  const locateVehicle = () => {
    if (!("geolocation" in navigator)) {
      setLocationMessage("Location is not supported by this browser.");
      return;
    }
    setLocationMessage("Finding the vehicle location…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation({
          lat: Number(coords.latitude.toFixed(3)),
          lng: Number(coords.longitude.toFixed(3)),
        });
        setLocationMessage(
          "Approximate location captured. The exact address is not shown publicly.",
        );
      },
      (error) =>
        setLocationMessage(
          error.code === error.PERMISSION_DENIED
            ? "Location permission was blocked. Enable it in browser settings."
            : "The vehicle location could not be captured. Try again.",
        ),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    );
  };

  const saveDraft = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!location) {
      setSavingMessage("Capture the vehicle location before saving the draft.");
      return;
    }
    const data = new FormData(event.currentTarget);
    const parsed = ownerVehicleDraftSchema.safeParse({
      make: data.get("make"),
      model: data.get("model"),
      year: data.get("year"),
      plate: data.get("plate"),
      city: data.get("city"),
      district: data.get("district"),
    });

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Please check the vehicle details.";
      setSavingMessage(firstIssue);
      return;
    }

    const accessMode = (String(data.get("accessMode") || "CONNECT") as AccessMode);
    const dailyPrice = Number(data.get("dailyPrice")) || 1350;
    const docsReady =
      Boolean(data.get("docRegistration")) &&
      Boolean(data.get("docInsurance")) &&
      Boolean(data.get("docInspection"));

    const plate = parsed.data.plate.toUpperCase();
    const draft: DraftVehicle = {
      id: crypto.randomUUID(),
      name: `${parsed.data.make} ${parsed.data.model}`,
      district: parsed.data.district,
      city: parsed.data.city,
      year: parsed.data.year,
      maskedPlate: plate.length > 2 ? `${plate.slice(0, 2)} ••••` : "Hidden",
      accessMode,
      dailyPrice,
      docsReady,
      location,
      createdAt: new Date().toISOString(),
    };
    const next = [draft, ...drafts];
    localStorage.setItem(storageKey, JSON.stringify(next));
    setDrafts(next);
    setSavingMessage(
      "Draft saved on this device. Connect your account to submit it for review.",
    );
    event.currentTarget.reset();
    setLocation(null);
  };

  const removeDraft = (id: string) => {
    const next = drafts.filter((item) => item.id !== id);
    localStorage.setItem(storageKey, JSON.stringify(next));
    setDrafts(next);
  };

  return (
    <section id="vehicles" className="owner-vehicle-section">
      <div className="owner-section-heading">
        <div>
          <h2>Add a vehicle</h2>
          <p>
            Complete vehicle details, choose Rentova Connect or Key Exchange, confirm documents
            and capture an approximate GPS position without exposing your exact address.
          </p>
        </div>
        <span>
          <MapPin aria-hidden="true" /> Address protected
        </span>
      </div>
      <form className="owner-vehicle-form" onSubmit={saveDraft}>
        <label>
          <span>Make</span>
          <input name="make" required placeholder="Toyota" />
        </label>
        <label>
          <span>Model</span>
          <input name="model" required placeholder="Corolla Cross" />
        </label>
        <label>
          <span>Year</span>
          <input name="year" required type="number" min="2000" max="2027" placeholder="2024" />
        </label>
        <label>
          <span>Plate</span>
          <input name="plate" required autoComplete="off" placeholder="34 ABC 123" />
        </label>
        <label>
          <span>City</span>
          <input name="city" required defaultValue="Istanbul" />
        </label>
        <label>
          <span>District</span>
          <input name="district" required placeholder="Kadıköy" />
        </label>
        <label>
          <span>Access mode</span>
          <select name="accessMode" defaultValue="CONNECT">
            <option value="CONNECT">Rentova Connect (24/7 keyless)</option>
            <option value="KEY_EXCHANGE">Key exchange (meet driver)</option>
          </select>
        </label>
        <label>
          <span>Daily rate (TRY)</span>
          <input name="dailyPrice" type="number" min="500" step="50" defaultValue="1350" />
        </label>
        <label>
          <span>Mileage (km)</span>
          <input name="mileage" type="number" min="0" defaultValue="28000" />
        </label>

        <div className="owner-docs-row">
          <label className="walkaround-item">
            <input type="checkbox" name="docRegistration" defaultChecked />
            Ruhsat (Registration) ready
          </label>
          <label className="walkaround-item">
            <input type="checkbox" name="docInsurance" defaultChecked />
            Traffic insurance active
          </label>
          <label className="walkaround-item">
            <input type="checkbox" name="docInspection" defaultChecked />
            Vehicle inspection valid
          </label>
        </div>

        <div className="owner-location-control">
          <button type="button" className="button location-button" onClick={locateVehicle}>
            <LocateFixed aria-hidden="true" />
            Capture vehicle location
          </button>
          <p role="status">
            {locationMessage || "Location is requested only when you press the button."}
          </p>
        </div>
        <button className="button button-dark owner-save-button" type="submit">
          <Plus aria-hidden="true" />
          Save vehicle draft
        </button>
        {savingMessage && (
          <p className="owner-form-message" role="status">
            {savingMessage}
          </p>
        )}
      </form>
      <div className="owner-drafts">
        <h3>Vehicle drafts on this device</h3>
        {drafts.length ? (
          <div className="owner-draft-list">
            {drafts.map((draft) => (
              <article key={draft.id}>
                <div>
                  <strong>{draft.name}</strong>
                  <span>
                    {draft.year} · {draft.maskedPlate} ·{" "}
                    {draft.accessMode === "KEY_EXCHANGE" ? "Key exchange" : "Rentova Connect"}
                  </span>
                </div>
                <div>
                  <span>
                    {draft.district}
                    {draft.city ? `, ${draft.city}` : ""}
                    {draft.dailyPrice ? ` · ${formatCurrency(draft.dailyPrice)}/day` : ""}
                  </span>
                  <small>
                    {draft.location.lat.toFixed(3)}, {draft.location.lng.toFixed(3)}
                  </small>
                </div>
                <div className="owner-draft-actions">
                  <b>Draft</b>
                  <button
                    type="button"
                    className="owner-draft-delete"
                    onClick={() => removeDraft(draft.id)}
                    aria-label={`Remove ${draft.name} draft`}
                  >
                    <Trash2 aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p>No local drafts yet.</p>
        )}
      </div>
    </section>
  );
}
