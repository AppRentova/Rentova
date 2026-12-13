import { z } from "zod";

export type ListingStep = "details" | "photos" | "pricing" | "availability" | "documents" | "review";

export type ListingStatus = "DRAFT" | "IN_REVIEW" | "ACTIVE" | "PAUSED" | "REJECTED";

export type AccessMode = "CONNECT" | "KEY_EXCHANGE";

export type VehicleCategory = "city" | "suv" | "family" | "electric" | "commercial";

export type FuelType = "Petrol" | "Hybrid" | "Electric" | "Diesel";

export type TransmissionType = "Automatic" | "Manual";

export interface ListedVehicleDraft {
  id: string;
  ownerId: string;
  status: ListingStatus;
  make: string;
  model: string;
  year: number;
  plate: string;
  color: string;
  category: VehicleCategory;
  seats: number;
  doors: number;
  fuel: FuelType;
  transmission: TransmissionType;
  mileage: number;
  vin?: string;
  description: string;
  equipment: string[];
  rules: { smoking: boolean; pets: boolean; abroad: boolean };
  photos: ListingPhoto[];
  hourlyPrice: number;
  dailyPrice: number;
  deposit: number;
  includedKmPerDay: number;
  currency: string;
  city: string;
  district: string;
  address: string;
  approximateLatitude?: number;
  approximateLongitude?: number;
  accessMode: AccessMode;
  pickupInstructions?: string;
  documents: ListingDocument[];
  submittedAt?: string;
  moderationNote?: string;
  rejectedReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ListingPhoto {
  id: string;
  type: "EXTERIOR_FRONT" | "EXTERIOR_REAR" | "EXTERIOR_LEFT" | "EXTERIOR_RIGHT" | "INTERIOR_DASHBOARD" | "INTERIOR_SEATS" | "ODOMETER" | "FUEL_LEVEL" | "PLATE_CLOSEUP" | "OTHER";
  url: string;
  mimeType: string;
  required: boolean;
  uploadedAt: string;
}

export interface ListingDocument {
  id: string;
  type: "REGISTRATION" | "INSURANCE" | "INSPECTION" | "OWNER_ID";
  url: string;
  mimeType: string;
  verified: boolean;
  uploadedAt: string;
}

export const REQUIRED_PHOTO_TYPES: Array<ListingPhoto["type"]> = [
  "EXTERIOR_FRONT",
  "EXTERIOR_REAR",
  "EXTERIOR_LEFT",
  "EXTERIOR_RIGHT",
  "INTERIOR_DASHBOARD",
  "ODOMETER",
  "FUEL_LEVEL",
  "PLATE_CLOSEUP",
];

export const PHOTO_TYPE_LABELS: Record<ListingPhoto["type"], string> = {
  EXTERIOR_FRONT: "Ön görünüm (Front)",
  EXTERIOR_REAR: "Arka görünüm (Rear)",
  EXTERIOR_LEFT: "Sol taraf (Left side)",
  EXTERIOR_RIGHT: "Sağ taraf (Right side)",
  INTERIOR_DASHBOARD: "İçerik / panel (Dashboard)",
  INTERIOR_SEATS: "Koltuklar (Seats)",
  ODOMETER: "Kilometre (Odometer)",
  FUEL_LEVEL: "Yakıt seviyesi (Fuel level)",
  PLATE_CLOSEUP: "Plaka close-up (Plate)",
  OTHER: "Diğer (Other)",
};

export const PHOTO_TYPE_REQUIRED: Record<ListingPhoto["type"], boolean> = {
  EXTERIOR_FRONT: true,
  EXTERIOR_REAR: true,
  EXTERIOR_LEFT: true,
  EXTERIOR_RIGHT: true,
  INTERIOR_DASHBOARD: true,
  INTERIOR_SEATS: false,
  ODOMETER: true,
  FUEL_LEVEL: true,
  PLATE_CLOSEUP: true,
  OTHER: false,
};

export const DOCUMENT_TYPE_LABELS: Record<ListingDocument["type"], string> = {
  REGISTRATION: "Ruhsat (Registration)",
  INSURANCE: "Trafik sigortası (Insurance)",
  INSPECTION: "Muayene raporu (Inspection)",
  OWNER_ID: "Kimlik / ehliyet (Owner ID)",
};

export const FUEL_TYPE_LABELS: Record<FuelType, string> = {
  Petrol: "Benzin",
  Hybrid: "Hibrit",
  Electric: "Elektrik",
  Diesel: "Dizel",
};

export const TRANSMISSION_LABELS: Record<TransmissionType, string> = {
  Automatic: "Otomatik",
  Manual: "Manuel",
};

export const VEHICLE_CATEGORIES: Record<VehicleCategory, { label: string; icon: string }> = {
  city: { label: "Şehir arabası", icon: "Car" },
  suv: { label: "SUV", icon: "Truck" },
  family: { label: "Aile arabası", icon: "Car" },
  electric: { label: "Elektrikli", icon: "Zap" },
  commercial: { label: "Ticari", icon: "Package" },
};

export const LISTING_STEPS: Array<{ id: ListingStep; label: string; trLabel: string }> = [
  { id: "details", label: "Vehicle details", trLabel: "Araç bilgileri" },
  { id: "photos", label: "Photos", trLabel: "Fotoğraflar" },
  { id: "pricing", label: "Pricing", trLabel: "Fiyatlandırma" },
  { id: "availability", label: "Availability & Location", trLabel: "Müsunuriyet & konum" },
  { id: "documents", label: "Documents", trLabel: "Belgeler" },
  { id: "review", label: "Review & Submit", trLabel: "Görünüş & gönder" },
];

export const listingDetailsSchema = z.object({
  make: z.string().trim().min(2, "Enter vehicle make"),
  model: z.string().trim().min(1, "Enter vehicle model"),
  year: z.coerce.number().int().min(2000).max(2027, "Year must be between 2000 and 2027"),
  plate: z.string().trim().min(4, "Enter a valid plate number"),
  color: z.string().trim().min(2, "Enter vehicle color"),
  category: z.string().min(1, "Select a category"),
  seats: z.coerce.number().int().min(1).max(9, "Seats must be between 1 and 9"),
  doors: z.coerce.number().int().min(2).max(5, "Doors must be between 2 and 5"),
  fuel: z.string().min(1, "Select fuel type"),
  transmission: z.string().min(1, "Select transmission type"),
  mileage: z.coerce.number().int().min(0).max(1000000, "Enter valid mileage"),
  vin: z.string().trim().max(17, "VIN max 17 characters").optional().or(z.literal("")),
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(1000),
  equipment: z.array(z.string()).optional(),
  rules: z.object({
    smoking: z.boolean(),
    pets: z.boolean(),
    abroad: z.boolean(),
  }),
});

export const listingPricingSchema = z.object({
  hourlyPrice: z.coerce.number().int().min(100, "Minimum hourly rate 100 TRY"),
  dailyPrice: z.coerce.number().int().min(500, "Minimum daily rate 500 TRY"),
  deposit: z.coerce.number().int().min(1000, "Minimum deposit 1000 TRY"),
  includedKmPerDay: z.coerce.number().int().min(50, "Minimum 50 km per day"),
  currency: z.string().default("TRY"),
});

export const listingAvailabilitySchema = z.object({
  city: z.string().trim().min(2, "Enter city"),
  district: z.string().trim().min(2, "Enter district"),
  address: z.string().trim().min(5, "Enter address"),
  accessMode: z.enum(["CONNECT", "KEY_EXCHANGE"]),
  pickupInstructions: z.string().trim().max(500).optional(),
});

export const listingDocumentsSchema = z.object({
  registration: z.string().min(1, "Registration document is required"),
  insurance: z.string().min(1, "Insurance document is required"),
  inspection: z.string().min(1, "Inspection document is required"),
  ownerId: z.string().min(1, "Owner ID document is required"),
});

export type ListingDetailsInput = z.infer<typeof listingDetailsSchema>;
export type ListingPricingInput = z.infer<typeof listingPricingSchema>;
export type ListingAvailabilityInput = z.infer<typeof listingAvailabilitySchema>;
export type ListingDocumentsInput = z.infer<typeof listingDocumentsSchema>;

export function createEmptyDraft(ownerId: string): Omit<ListedVehicleDraft, "id"> {
  return {
    ownerId,
    status: "DRAFT",
    make: "",
    model: "",
    year: new Date().getFullYear(),
    plate: "",
    color: "",
    category: "city",
    seats: 5,
    doors: 4,
    fuel: "Petrol",
    transmission: "Automatic",
    mileage: 0,
    vin: "",
    description: "",
    equipment: [],
    rules: { smoking: false, pets: false, abroad: false },
    photos: REQUIRED_PHOTO_TYPES.map((type) => ({
      id: crypto.randomUUID(),
      type,
      url: "",
      mimeType: "image/jpeg",
      required: PHOTO_TYPE_REQUIRED[type] ?? false,
      uploadedAt: "",
    })),
    hourlyPrice: 150,
    dailyPrice: 1350,
    deposit: 3000,
    includedKmPerDay: 250,
    currency: "TRY",
    city: "",
    district: "",
    address: "",
    accessMode: "CONNECT",
    pickupInstructions: "",
    documents: [
      { id: crypto.randomUUID(), type: "REGISTRATION", url: "", mimeType: "application/pdf", verified: false, uploadedAt: "" },
      { id: crypto.randomUUID(), type: "INSURANCE", url: "", mimeType: "application/pdf", verified: false, uploadedAt: "" },
      { id: crypto.randomUUID(), type: "INSPECTION", url: "", mimeType: "application/pdf", verified: false, uploadedAt: "" },
      { id: crypto.randomUUID(), type: "OWNER_ID", url: "", mimeType: "application/pdf", verified: false, uploadedAt: "" },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function getListingProgress(draft: ListedVehicleDraft): { step: ListingStep; percent: number; completed: number; total: number } {
  let completed = 0;
  const total = LISTING_STEPS.length;

  if (draft.make && draft.model && draft.description.length >= 20) completed++;

  const requiredPhotos = draft.photos.filter((p) => p.required);
  const uploadedRequired = requiredPhotos.filter((p) => p.url && p.url.length > 0);
  if (uploadedRequired.length === requiredPhotos.length) completed++;

  if (draft.dailyPrice > 0 && draft.hourlyPrice > 0 && draft.deposit > 0) completed++;

  if (draft.city && draft.district && draft.address && draft.accessMode) completed++;

  const allDocsUploaded = draft.documents.every((d) => d.url && d.url.length > 0);
  if (allDocsUploaded) completed++;

  if (draft.submittedAt) completed++;

  const percent = Math.round((completed / total) * 100);

  let currentStep: ListingStep = "details";
  for (const step of LISTING_STEPS) {
    if (step.id === "details" && !(draft.make && draft.model && draft.description.length >= 20)) { currentStep = "details"; break; }
    if (step.id === "photos" && uploadedRequired.length < requiredPhotos.length) { currentStep = "photos"; break; }
    if (step.id === "pricing" && !(draft.dailyPrice > 0 && draft.hourlyPrice > 0 && draft.deposit > 0)) { currentStep = "pricing"; break; }
    if (step.id === "availability" && !(draft.city && draft.district && draft.address && draft.accessMode)) { currentStep = "availability"; break; }
    if (step.id === "documents" && !allDocsUploaded) { currentStep = "documents"; break; }
    if (step.id === "review" && !draft.submittedAt) { currentStep = "review"; break; }
    currentStep = step.id;
  }

  return { step: currentStep, percent, completed, total };
}

export const STORAGE_KEY = "rentova.listing.drafts";

export function loadListingDrafts(ownerId: string): ListedVehicleDraft[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const all = JSON.parse(raw) as ListedVehicleDraft[];
    return all.filter((d) => d.ownerId === ownerId);
  } catch {
    return [];
  }
}

export function saveListingDraft(draft: ListedVehicleDraft): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const all: ListedVehicleDraft[] = raw ? JSON.parse(raw) : [];
    const existingIndex = all.findIndex((d) => d.id === draft.id);
    const next = { ...draft, updatedAt: new Date().toISOString() };
    if (existingIndex >= 0) {
      all[existingIndex] = next;
    } else {
      all.push(next);
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    /* ignore storage errors */
  }
}

export function removeListingDraft(id: string): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const all: ListedVehicleDraft[] = JSON.parse(raw);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all.filter((d) => d.id !== id)));
  } catch {
    /* ignore */
  }
}