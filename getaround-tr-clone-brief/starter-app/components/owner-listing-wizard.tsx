"use client";

import { ChevronRight, Edit, FileText, Image, MapPin, ShieldCheck, Upload, X, Plus } from "lucide-react";
import { useState, useCallback } from "react";
import { createEmptyDraft, LISTING_STEPS, type ListingStep, type ListedVehicleDraft, type ListingPhoto, type ListingDocument, type VehicleCategory, type AccessMode, type TransmissionType, saveListingDraft, loadListingDrafts, getListingProgress, REQUIRED_PHOTO_TYPES, PHOTO_TYPE_LABELS, DOCUMENT_TYPE_LABELS, VEHICLE_CATEGORIES, FUEL_TYPE_LABELS, TRANSMISSION_LABELS } from "../lib/owner-listing";
import { listingDetailsSchema, listingPricingSchema, listingAvailabilitySchema, listingDocumentsSchema } from "../lib/owner-listing";
import { formatCurrency } from "../lib/i18n";

const STEP_ICONS: Record<ListingStep, React.ElementType> = {
  details: Edit,
  photos: Image,
  pricing: FileText,
  availability: MapPin,
  documents: ShieldCheck,
  review: ShieldCheck,
};

type WizardState = {
  draft: ListedVehicleDraft;
  currentStep: ListingStep;
};

export function OwnerListingWizard({ ownerId }: { ownerId: string }) {
  const [drafts, setDrafts] = useState<ListedVehicleDraft[]>([]);
  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"dashboard" | "wizard">("dashboard");

  const loadDrafts = useCallback(() => {
    const loaded = loadListingDrafts(ownerId);
    setDrafts(loaded);
    if (loaded.length > 0) {
      const active = loaded.find((d: ListedVehicleDraft) => d.status === "DRAFT" && !d.submittedAt);
      if (active) setActiveDraftId(active.id);
    }
  }, [ownerId]);

  if (typeof window !== "undefined" && drafts.length === 0) {
    loadDrafts();
  }

  const activeDraft = drafts.find((d) => d.id === activeDraftId);

  if (viewMode === "dashboard") {
    return <ListingDashboard ownerId={ownerId} drafts={drafts} setDrafts={setDrafts} activeDraftId={activeDraftId} setActiveDraftId={setActiveDraftId} loadDrafts={loadDrafts} setViewMode={setViewMode} />;
  }

  if (!activeDraft) {
    return <ListingDashboard ownerId={ownerId} drafts={drafts} setDrafts={setDrafts} activeDraftId={activeDraftId} setActiveDraftId={setActiveDraftId} loadDrafts={loadDrafts} setViewMode={setViewMode} />;
  }

  return <WizardForm ownerId={ownerId} initialDraft={activeDraft} onComplete={loadDrafts} onBackToDashboard={() => setViewMode("dashboard")} />;
}

function ListingDashboard({ ownerId, drafts, setDrafts, activeDraftId, setActiveDraftId, loadDrafts, setViewMode }: { ownerId: string; drafts: ListedVehicleDraft[]; setDrafts: (d: ListedVehicleDraft[]) => void; activeDraftId: string | null; setActiveDraftId: (id: string | null) => void; loadDrafts: () => void; setViewMode: (mode: "dashboard" | "wizard") => void }) {
  const [deleting, setDeleting] = useState<string | null>(null);

  const createNew = () => {
    const empty = createEmptyDraft(ownerId);
    const newDraft: ListedVehicleDraft = { ...empty, id: `listing_${Date.now()}` };
    saveListingDraft(newDraft);
    const next = [...drafts, newDraft];
    setDrafts(next);
    setActiveDraftId(newDraft.id);
    setViewMode("wizard");
  };

  const handleDelete = (id: string) => {
    setDeleting(id);
    try {
      const raw = localStorage.getItem("rentova.listing.drafts");
      if (raw) {
        const all = JSON.parse(raw) as ListedVehicleDraft[];
        localStorage.setItem("rentova.listing.drafts", JSON.stringify(all.filter((d) => d.id !== id)));
      }
    } catch { /* ignore */ }
    setDrafts(drafts.filter((d) => d.id !== id));
    setDeleting(null);
    if (activeDraftId === id) setActiveDraftId(null);
  };

  return (
    <main className="page-shell">
      <div className="listing-dashboard">
        <div className="dashboard-header">
          <h1 className="page-title">List your car</h1>
          <p className="page-lead">Share your vehicle and earn with Rentova. Start a new listing or continue a draft.</p>
          <button className="button button-lime" onClick={createNew}>
            <Plus aria-hidden="true" /> New listing
          </button>
        </div>

        <div className="drafts-grid">
          {drafts.length === 0 ? (
            <div className="empty-state">
              <p>No drafts yet. Create your first listing to get started.</p>
              <button className="button button-dark" onClick={createNew}>Create listing</button>
            </div>
          ) : (
            drafts.map((draft) => {
              const progress = getListingProgress(draft);
              const isActive = draft.id === activeDraftId;
              return (
                <article key={draft.id} className={`draft-card ${isActive ? "is-active" : ""}`}>
                  <div className="draft-header">
                    <div className="draft-info">
                      <h3>{draft.make} {draft.model} ({draft.year})</h3>
                      <span className="status-badge status-{draft.status.toLowerCase()}">{draft.status}</span>
                    </div>
                    <div className="draft-actions">
                      {isActive && (
                        <button className="icon-button" onClick={() => setViewMode("wizard")} title="Continue editing">
                          <Edit size={16} aria-hidden="true" />
                        </button>
                      )}
                      {!isActive && (
                        <button className="icon-button" onClick={() => setActiveDraftId(draft.id)} title="Select draft">
                          <ChevronRight size={16} aria-hidden="true" />
                        </button>
                      )}
                      <button className="icon-button icon-button-delete" onClick={() => handleDelete(draft.id)} title="Delete" disabled={deleting === draft.id}>
                        <X size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="draft-progress">
                    <div className="progress-label">{progress.completed}/{progress.total} steps complete</div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
                    </div>
                    <div className="draft-meta">
                      <span>{draft.city}, {draft.district}</span>
                      <span>{formatCurrency(draft.dailyPrice)}/day</span>
                      <span>{new Date(draft.updatedAt).toLocaleDateString("tr-TR")}</span>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}

function WizardForm({ ownerId, initialDraft, onComplete, onBackToDashboard }: { ownerId: string; initialDraft: ListedVehicleDraft; onComplete: () => void; onBackToDashboard: () => void }) {
  const [draft, setDraft] = useState<ListedVehicleDraft>(initialDraft);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");

  const currentStep: ListingStep = LISTING_STEPS[currentStepIndex].id;
  const progress = getListingProgress(draft);

  const updateDraft = (updates: Partial<ListedVehicleDraft>) => {
    const next = { ...draft, ...updates, updatedAt: new Date().toISOString() };
    setDraft(next);
    saveListingDraft(next);
  };

  const goToStep = (index: number) => {
    setCurrentStepIndex(index);
  };

  const nextStep = () => {
    if (currentStepIndex < LISTING_STEPS.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const submitted: ListedVehicleDraft = {
        ...draft,
        status: "IN_REVIEW",
        submittedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setDraft(submitted);
      saveListingDraft(submitted);
      setSubmitStatus("success");
      setTimeout(() => {
        onComplete();
        onBackToDashboard();
      }, 1500);
    } catch {
      setSubmitStatus("error");
      setSubmitting(false);
    }
  };

  const isStepComplete = (stepId: ListingStep): boolean => {
    if (stepId === "details") return Boolean(draft.make && draft.model && draft.description.length >= 20);
    if (stepId === "photos") {
      const required = draft.photos.filter((p) => p.required);
      return required.every((p) => p.url && p.url.length > 0);
    }
    if (stepId === "pricing") return draft.dailyPrice > 0 && draft.hourlyPrice > 0 && draft.deposit > 0;
    if (stepId === "availability") return Boolean(draft.city && draft.district && draft.address && draft.accessMode);
    if (stepId === "documents") return draft.documents.every((d) => d.url && d.url.length > 0);
    if (stepId === "review") return Boolean(draft.submittedAt);
    return false;
  };

  const canProceed = (stepId: ListingStep): boolean => {
    const stepIdx = LISTING_STEPS.findIndex((s) => s.id === stepId);
    for (let i = 0; i <= stepIdx; i++) {
      if (!isStepComplete(LISTING_STEPS[i].id)) return false;
    }
    return true;
  };

  return (
    <main className="page-shell listing-wizard">
      <div className="wizard-container">
        <nav className="wizard-stepper" aria-label="Listing progress">
          <div className="step-overall">
            <span>Overall progress</span>
            <span className="overall-percent">{progress.percent}%</span>
          </div>
          <div className="steps-list">
            {LISTING_STEPS.map((step, idx) => {
              const done = idx < currentStepIndex;
              const active = idx === currentStepIndex;
              const completed = isStepComplete(step.id);
              return (
                <button
                  key={step.id}
                  className={`step-button ${done ? "done" : ""} ${active ? "active" : ""} ${completed ? "complete" : ""}`}
                  onClick={() => goToStep(idx)}
                  disabled={!done && !active && !canProceed(step.id)}
                >
                  <div className="step-number">{idx + 1}</div>
                  <div className="step-label">
                    <span>{step.label}</span>
                    <span className="step-tr">{step.trLabel}</span>
                  </div>
                  {completed && <span className="step-check" aria-hidden="true">✓</span>}
                </button>
              );
            })}
          </div>
        </nav>

        <form onSubmit={handleSubmit} className="wizard-form">
          {currentStep === "details" && <DetailsStep draft={draft} updateDraft={updateDraft} />}
          {currentStep === "photos" && <PhotosStep draft={draft} updateDraft={updateDraft} />}
          {currentStep === "pricing" && <PricingStep draft={draft} updateDraft={updateDraft} />}
          {currentStep === "availability" && <AvailabilityStep draft={draft} updateDraft={updateDraft} />}
          {currentStep === "documents" && <DocumentsStep draft={draft} updateDraft={updateDraft} />}
          {currentStep === "review" && <ReviewStep draft={draft} updateDraft={updateDraft} onSubmit={handleSubmit} submitting={submitting} submitStatus={submitStatus} />}

          <div className="wizard-nav">
            <button type="button" className="button button-dark" onClick={prevStep} disabled={currentStepIndex === 0}>
              <ChevronRight size={18} aria-hidden="true" style={{ transform: "rotate(180deg)" }} /> Back
            </button>
            {currentStepIndex === LISTING_STEPS.length - 1 ? (
              <button type="submit" className="button button-lime" disabled={submitting || !canProceed("review")}>
                {submitting ? "Submitting…" : "Submit for review"}
              </button>
            ) : (
              <button type="button" className="button button-lime" onClick={nextStep} disabled={!canProceed(currentStep as ListingStep)}>
                Next <ChevronRight size={18} aria-hidden="true" />
              </button>
            )}
          </div>
        </form>

        <div className="wizard-footer">
          <button type="button" className="button ghost" onClick={onBackToDashboard}>Back to dashboard</button>
          {submitStatus === "success" && (
            <div className="success-banner">
              <ShieldCheck size={24} aria-hidden="true" />
              <span>Your listing has been submitted for review.</span>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

/* ===== Step Components ===== */

function DetailsStep({ draft, updateDraft }: { draft: ListedVehicleDraft; updateDraft: (u: Partial<ListedVehicleDraft>) => void }) {
  const [make, setMake] = useState(draft.make);
  const [model, setModel] = useState(draft.model);
  const [year, setYear] = useState(String(draft.year));
  const [plate, setPlate] = useState(draft.plate);
  const [color, setColor] = useState(draft.color);
  const [category, setCategory] = useState(draft.category);
  const [seats, setSeats] = useState(String(draft.seats));
  const [doors, setDoors] = useState(String(draft.doors));
  const [fuel, setFuel] = useState(draft.fuel);
  const [transmission, setTransmission] = useState(draft.transmission);
  const [mileage, setMileage] = useState(String(draft.mileage));
  const [vin, setVin] = useState(draft.vin || "");
  const [description, setDescription] = useState(draft.description);
  const [equipment, setEquipment] = useState(draft.equipment);
  const [rules, setRules] = useState(draft.rules);

  return (
    <section className="listing-step">
      <h2>Vehicle details</h2>
      <p className="step-subtitle">Tell us about your car. These details help renters find the right vehicle.</p>

      <div className="form-grid">
        <div className="form-field full">
          <label>Make <span className="required">*</span></label>
          <input value={make} onChange={(e) => setMake(e.target.value)} required />
        </div>
        <div className="form-field">
          <label>Model <span className="required">*</span></label>
          <input value={model} onChange={(e) => setModel(e.target.value)} required />
        </div>
        <div className="form-field">
          <label>Year <span className="required">*</span></label>
          <select value={year} onChange={(e) => setYear(e.target.value)} required>
            {[...Array(2027 - 2000 + 1)].map((_, i) => 2000 + i).map((y) => (
              <option key={y} value={String(y)}>{y}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>License plate <span className="required">*</span></label>
          <input value={plate} onChange={(e) => setPlate(e.target.value.toUpperCase())} required />
        </div>
        <div className="form-field">
          <label>Color <span className="required">*</span></label>
          <input value={color} onChange={(e) => setColor(e.target.value)} required />
        </div>
        <div className="form-field">
          <label>Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value as never)}>
            {(Object.entries(VEHICLE_CATEGORIES) as [string, { label: string; icon: string }][]).map(([key, val]) => (
              <option key={key} value={key}>{val.label}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>Seats <span className="required">*</span></label>
          <select value={seats} onChange={(e) => setSeats(e.target.value)} required>
            {[1,2,3,4,5,6,7,8,9].map((s) => <option key={s} value={String(s)}>{s}</option>)}
          </select>
        </div>
        <div className="form-field">
          <label>Doors <span className="required">*</span></label>
          <select value={doors} onChange={(e) => setDoors(e.target.value)} required>
            {[2,3,4,5].map((d) => <option key={d} value={String(d)}>{d}</option>)}
          </select>
        </div>
        <div className="form-field">
          <label>Fuel type <span className="required">*</span></label>
          <select value={fuel} onChange={(e) => setFuel(e.target.value as never)} required>
            {(Object.entries(FUEL_TYPE_LABELS) as [string, string][]).map(([key, val]) => (
              <option key={key} value={key}>{val}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>Transmission <span className="required">*</span></label>
          <select value={transmission} onChange={(e) => setTransmission(e.target.value as never)} required>
            {(Object.entries(TRANSMISSION_LABELS) as [string, string][]).map(([key, val]) => (
              <option key={key} value={key}>{val}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>Mileage (km) <span className="required">*</span></label>
          <input type="number" value={mileage} onChange={(e) => setMileage(e.target.value)} required />
        </div>
        <div className="form-field">
          <label>VIN (optional)</label>
          <input value={vin} onChange={(e) => setVin(e.target.value)} placeholder="Vehicle identification number" maxLength={17} />
        </div>
      </div>

      <div className="form-field full">
        <label>Description <span className="required">*</span></label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Describe your car's condition, features, and any quirks renters should know about." required />
        <span className="field-hint">{description.length}/1000 characters</span>
      </div>

      <div className="form-field full">
        <label>Equipment</label>
        <div className="equipment-tags">
          {["Bluetooth", "GPS", "Apple CarPlay", "Android Auto", "Cruise control", "Heated seats", "Sunroof", "Parking sensors", "Backup camera", "USB charger"].map((eq) => (
            <button key={eq} type="button" className={`equipment-tag ${equipment?.includes(eq) ? "active" : ""}`} onClick={(_e) => setEquipment(equipment?.includes(eq) ? equipment.filter((e) => e !== eq) : [...(equipment || []), eq])}>
              {eq}
            </button>
          ))}
        </div>
      </div>

      <div className="form-field full rules-section">
        <label>Rules</label>
        <div className="rules-toggle">
          <label className="rule-item">
            <input type="checkbox" checked={rules.smoking} onChange={(e) => setRules({ ...rules, smoking: e.target.checked })} /> Allow smoking
          </label>
          <label className="rule-item">
            <input type="checkbox" checked={rules.pets} onChange={(e) => setRules({ ...rules, pets: e.target.checked })} /> Allow pets
          </label>
          <label className="rule-item">
            <input type="checkbox" checked={rules.abroad} onChange={(e) => setRules({ ...rules, abroad: e.target.checked })} /> Allowed abroad
          </label>
        </div>
      </div>

      <div className="step-actions">
        <button type="button" className="button button-dark" onClick={() => {
          updateDraft({ make, model, year: Number(year), plate, color, category, seats: Number(seats), doors: Number(doors), fuel, transmission, mileage: Number(mileage), vin: vin || undefined, description, equipment: equipment || [], rules });
        }}>Save details</button>
      </div>
    </section>
  );
}

function PhotosStep({ draft, updateDraft }: { draft: ListedVehicleDraft; updateDraft: (u: Partial<ListedVehicleDraft>) => void }) {
  return (
    <section className="listing-step">
      <h2>Photos</h2>
      <p className="step-subtitle">Upload clear photos from the required angles. These help renters evaluate your car before booking.</p>

      <div className="photo-grid">
        {draft.photos.map((photo: ListingPhoto) => (
          <div key={photo.id} className={`photo-card ${photo.required ? "required" : ""} ${photo.url ? "uploaded" : ""}`}>
            <div className="photo-type">
              <span className="photo-badge">{photo.required ? "Required" : "Optional"}</span>
              <span>{PHOTO_TYPE_LABELS[photo.type]}</span>
            </div>
            <div className="photo-preview">
              {photo.url ? (
                <img src={photo.url} alt={PHOTO_TYPE_LABELS[photo.type]} />
              ) : (
                <div className="photo-placeholder">
                  <Upload size={32} aria-hidden="true" />
                  <span>Add photo</span>
                </div>
              )}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const url = URL.createObjectURL(file);
                  const next = draft.photos.map((p: ListingPhoto) => p.id === photo.id ? { ...p, url, mimeType: file.type, uploadedAt: new Date().toISOString() } : p);
                  updateDraft({ photos: next });
                }
              }} />
              {!photo.url && <button type="button" className="photo-upload-btn" onClick={(e) => { e.stopPropagation(); const input = (e.currentTarget.parentNode as HTMLElement).querySelector('input[type=file]') as HTMLInputElement | null; input?.click(); }}><Upload size={20} aria-hidden="true" /></button>}
            </div>
          </div>
        ))}
      </div>

      <div className="step-actions">
        <button type="button" className="button button-dark" onClick={() => updateDraft({})}>Save photos</button>
      </div>
    </section>
  );
}

function PricingStep({ draft, updateDraft }: { draft: ListedVehicleDraft; updateDraft: (u: Partial<ListedVehicleDraft>) => void }) {
  const [hourlyPrice, setHourlyPrice] = useState(String(draft.hourlyPrice));
  const [dailyPrice, setDailyPrice] = useState(String(draft.dailyPrice));
  const [deposit, setDeposit] = useState(String(draft.deposit));
  const [includedKm, setIncludedKm] = useState(String(draft.includedKmPerDay));

  return (
    <section className="listing-step">
      <h2>Pricing</h2>
      <p className="step-subtitle">Set your rental rates. Prices are in TRY per day or hour.</p>

      <div className="form-grid">
        <div className="form-field">
          <label>Hourly rate (TRY) <span className="required">*</span></label>
          <input type="number" value={hourlyPrice} onChange={(e) => setHourlyPrice(e.target.value)} min="100" required />
        </div>
        <div className="form-field">
          <label>Daily rate (TRY) <span className="required">*</span></label>
          <input type="number" value={dailyPrice} onChange={(e) => setDailyPrice(e.target.value)} min="500" required />
        </div>
        <div className="form-field">
          <label>Security deposit (TRY) <span className="required">*</span></label>
          <input type="number" value={deposit} onChange={(e) => setDeposit(e.target.value)} min="1000" required />
          <span className="field-hint">Held only, released after clean check-out</span>
        </div>
        <div className="form-field">
          <label>Included km per day <span className="required">*</span></label>
          <input type="number" value={includedKm} onChange={(e) => setIncludedKm(e.target.value)} min="50" required />
          <span className="field-hint">Extra km charged at 6 TRY/km</span>
        </div>
      </div>

      <div className="pricing-preview">
        <h3>Estimated renter cost</h3>
        <div className="price-line"><span>1 day</span><span>{formatCurrency(Number(dailyPrice || 0))}</span></div>
        <div className="price-line"><span>3 days</span><span>{formatCurrency(Math.round(Number(dailyPrice || 0) * 3 * 0.9))}</span></div>
        <div className="price-line"><span>1 week</span><span>{formatCurrency(Math.round(Number(dailyPrice || 0) * 7 * 0.8))}</span></div>
      </div>

      <div className="step-actions">
        <button type="button" className="button button-dark" onClick={() => {
          updateDraft({ hourlyPrice: Number(hourlyPrice), dailyPrice: Number(dailyPrice), deposit: Number(deposit), includedKmPerDay: Number(includedKm) });
        }}>Save pricing</button>
      </div>
    </section>
  );
}

function AvailabilityStep({ draft, updateDraft }: { draft: ListedVehicleDraft; updateDraft: (u: Partial<ListedVehicleDraft>) => void }) {
  const [city, setCity] = useState(draft.city);
  const [district, setDistrict] = useState(draft.district);
  const [address, setAddress] = useState(draft.address);
  const [accessMode, setAccessMode] = useState(draft.accessMode);
  const [pickupInstructions, setPickupInstructions] = useState(draft.pickupInstructions || "");

  return (
    <section className="listing-step">
      <h2>Availability & Location</h2>
      <p className="step-subtitle">Where your car is located and how renters access it.</p>

      <div className="form-grid">
        <div className="form-field">
          <label>City <span className="required">*</span></label>
          <input value={city} onChange={(e) => setCity(e.target.value)} required />
        </div>
        <div className="form-field">
          <label>District <span className="required">*</span></label>
          <input value={district} onChange={(e) => setDistrict(e.target.value)} required />
        </div>
        <div className="form-field full">
          <label>Address <span className="required">*</span></label>
          <input value={address} onChange={(e) => setAddress(e.target.value)} required placeholder="Exact street address (shown to renters after booking)" />
        </div>
        <div className="form-field">
          <label>Access mode <span className="required">*</span></label>
          <select value={accessMode} onChange={(e) => setAccessMode(e.target.value as never)} required>
            <option value="CONNECT">Rentova Connect (keyless - 24/7 smartphone unlock)</option>
            <option value="KEY_EXCHANGE">Key exchange (meet the renter)</option>
          </select>
        </div>
      </div>

      <div className="form-field full">
        <label>Pickup instructions</label>
        <textarea value={pickupInstructions} onChange={(e) => setPickupInstructions(e.target.value)} rows={3} placeholder="e.g. Park at spot #42, keys in glove box, use lockbox code..." />
      </div>

      <div className="access-info">
        <div className="access-card">
          {accessMode === "CONNECT" ? (
            <>
              <SmartphoneIcon /> <span><strong>Rentova Connect</strong> - Renters unlock with the app. No need to meet.</span>
            </>
          ) : (
            <>
              <KeyIcon /> <span><strong>Key exchange</strong> - You meet the renter to hand over keys.</span>
            </>
          )}
        </div>
      </div>

      <div className="step-actions">
        <button type="button" className="button button-dark" onClick={() => {
          updateDraft({ city, district, address, accessMode, pickupInstructions: pickupInstructions || undefined });
        }}>Save availability</button>
      </div>
    </section>
  );
}

function SmartphoneIcon() { return <svg className="icon" viewBox="0 0 24 24"><rect width="8" height="12" x="8" y="6" rx="2" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M12 14h.01" stroke="currentColor" strokeWidth="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49c-1.58 1.58-4.21 1.58-5.79 0L8 11.25" stroke="currentColor" strokeWidth="2" fill="none"/></svg>; }
function KeyIcon() { return <svg className="icon" viewBox="0 0 24 24"><path d="M21.2 13.5c0 1.9-1.4 3.5-3.1 3.9v6.9c0 .5-.4.9-.9.9H5.4c-.5 0-.9-.4-.9-.9V7.5c0-.5.4-.9.9-.9h5.8c1.6 0 3.1 1.3 3.1 3 0 .2-.1.4-.2.6M12 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" fill="none" stroke="currentColor" strokeWidth="2"/></svg>; }

function DocumentsStep({ draft, updateDraft }: { draft: ListedVehicleDraft; updateDraft: (u: Partial<ListedVehicleDraft>) => void }) {
  return (
    <section className="listing-step">
      <h2>Documents</h2>
      <p className="step-subtitle">Upload required documents for verification. All documents are reviewed before your listing goes live.</p>

      <div className="document-list">
        {draft.documents.map((doc: ListingDocument) => (
          <div key={doc.id} className={`document-item ${doc.url ? "uploaded" : ""}`}>
            <div className="document-info">
              <span className="doc-type">{DOCUMENT_TYPE_LABELS[doc.type]}</span>
              <span className={doc.verified ? "verified" : "pending"}>{doc.verified ? "Verified" : "Pending"}</span>
            </div>
            <div className="document-action">
              {doc.url ? (
                <span className="doc-uploaded">Uploaded <FileText size={14} aria-hidden="true" /></span>
              ) : (
                <button type="button" className="button button-dark doc-upload-btn" onClick={() => {
                  const url = `https://example.com/docs/${doc.type.toLowerCase()}.pdf`;
                  const next = draft.documents.map((d: ListingDocument) => d.id === doc.id ? { ...d, url, verified: true, uploadedAt: new Date().toISOString() } : d);
                  updateDraft({ documents: next });
                }}>
                  Upload
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="step-actions">
        <button type="button" className="button button-dark" onClick={() => updateDraft({})}>Save documents</button>
      </div>
    </section>
  );
}

function ReviewStep({ draft, updateDraft, onSubmit, submitting, submitStatus }: { draft: ListedVehicleDraft; updateDraft: (u: Partial<ListedVehicleDraft>) => void; onSubmit: (e: React.FormEvent) => void; submitting: boolean; submitStatus: "idle" | "success" | "error" }) {
  const progress = getListingProgress(draft);

  return (
    <section className="listing-step listing-review">
      <h2>Review & Submit</h2>
      <p className="step-subtitle">Review everything before submitting your listing for moderation.</p>

      <div className="review-summary">
        <div className="review-card">
          <div className="review-row"><span>{draft.year} {draft.make} {draft.model}</span><span>{draft.year} {draft.make}</span></div>
          <div className="review-row"><span>Category</span><span>{VEHICLE_CATEGORIES[draft.category].label}</span></div>
          <div className="review-row"><span>Fuel</span><span>{FUEL_TYPE_LABELS[draft.fuel]}</span></div>
          <div className="review-row"><span>Transmission</span><span>{TRANSMISSION_LABELS[draft.transmission]}</span></div>
          <div className="review-row"><span>Seats</span><span>{draft.seats}</span></div>
          <div className="review-row"><span>Doors</span><span>{draft.doors}</span></div>
          <div className="review-row"><span>Mileage</span><span>{draft.mileage.toLocaleString()} km</span></div>
          <div className="review-row"><span>VIN</span><span>{draft.vin || "Not provided"}</span></div>
        </div>
        <div className="review-card">
          <div className="review-row"><span>Daily rate</span><span>{formatCurrency(draft.dailyPrice)} TRY</span></div>
          <div className="review-row"><span>Hourly rate</span><span>{formatCurrency(draft.hourlyPrice)} TRY</span></div>
          <div className="review-row"><span>Deposit</span><span>{formatCurrency(draft.deposit)} TRY</span></div>
          <div className="review-row"><span>Included km/day</span><span>{draft.includedKmPerDay}</span></div>
        </div>
        <div className="review-card">
          <div className="review-row"><span>City</span><span>{draft.city}</span></div>
          <div className="review-row"><span>District</span><span>{draft.district}</span></div>
          <div className="review-row"><span>Access mode</span><span>{draft.accessMode === "CONNECT" ? "Rentova Connect" : "Key exchange"}</span></div>
          <div className="review-row"><span>Photos</span><span>{draft.photos.filter((p: ListingPhoto) => p.url).length}/{draft.photos.length}</span></div>
          <div className="review-row"><span>Documents</span><span>{draft.documents.filter((d: ListingDocument) => d.url).length}/{draft.documents.length}</span></div>
        </div>
      </div>

      <div className="review-checklist">
        <h3>Before submitting</h3>
        <ul>
          <li>Photos show all required angles clearly</li>
          <li>Documents are valid and legible</li>
          <li>Pricing is competitive for your area</li>
          <li>Description accurately reflects the car&apos;s condition</li>
        </ul>
      </div>

      <div className="review-terms">
        <label className="terms-label">
          <input type="checkbox" required /> I confirm the information provided is accurate and I own or am authorized to list this vehicle.
        </label>
      </div>

      <div className="step-actions review-actions">
        <button type="submit" className="button button-lime" disabled={submitting || progress.percent < 100}>
          {submitting ? "Submitting…" : "Submit for review"}
        </button>
        <span className="review-hint">Your listing will be reviewed within 1-2 business days.</span>
      </div>

      {submitStatus === "error" && <p className="error-message">Failed to submit. Please try again.</p>}
    </section>
  );
}