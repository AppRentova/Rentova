import { distanceInKilometers, formatDistance, parseCoordinates, type Coordinates } from "./geo";

export type VehicleCategory = "city" | "suv" | "family" | "electric" | "commercial";
export type AccessMode = "CONNECT" | "KEY_EXCHANGE";

export type Vehicle = {
  id: string;
  name: string;
  district: string;
  city: string;
  category: VehicleCategory;
  accessMode: AccessMode;
  year: number;
  mileage: number;
  image: string;
  dailyPrice: number;
  hourlyPrice: number;
  deposit: number;
  includedKmPerDay: number;
  minAge: number;
  minLicenseYears: number;
  rating: number;
  reviewsCount: number;
  distance: string;
  transmission: "Automatic" | "Manual";
  fuel: "Petrol" | "Hybrid" | "Electric";
  seats: number;
  instantBook: boolean;
  ownerName: string;
  pickupNote: string;
  rules: { smoking: boolean; pets: boolean; abroad: boolean };
  location: Coordinates;
};

export const vehicles: Vehicle[] = [
  {
    id: "renault-clio-kadikoy",
    name: "Renault Clio",
    district: "Kadıköy",
    city: "Istanbul",
    category: "city",
    accessMode: "CONNECT",
    year: 2024,
    mileage: 24500,
    image: "/vehicles/car-one.png",
    dailyPrice: 1250,
    hourlyPrice: 145,
    deposit: 3000,
    includedKmPerDay: 250,
    minAge: 21,
    minLicenseYears: 1,
    rating: 4.9,
    reviewsCount: 38,
    distance: "350 m",
    transmission: "Automatic",
    fuel: "Petrol",
    seats: 5,
    instantBook: true,
    ownerName: "Mert K.",
    pickupNote: "Caferağa Mah., Moda Cad. No: 42 (unlocked via Rentova Connect)",
    rules: { smoking: false, pets: false, abroad: false },
    location: { lat: 40.9906, lng: 29.0271 },
  },
  {
    id: "toyota-corolla-besiktas",
    name: "Toyota Corolla Cross",
    district: "Beşiktaş",
    city: "Istanbul",
    category: "suv",
    accessMode: "CONNECT",
    year: 2024,
    mileage: 18200,
    image: "/vehicles/car-two.png",
    dailyPrice: 1480,
    hourlyPrice: 175,
    deposit: 3500,
    includedKmPerDay: 250,
    minAge: 23,
    minLicenseYears: 2,
    rating: 4.8,
    reviewsCount: 29,
    distance: "620 m",
    transmission: "Automatic",
    fuel: "Hybrid",
    seats: 5,
    instantBook: true,
    ownerName: "Selin A.",
    pickupNote: "Sinanpaşa Mah., Ihlamurdere Cad. No: 18 (keys in glovebox)",
    rules: { smoking: false, pets: true, abroad: false },
    location: { lat: 41.0433, lng: 29.0094 },
  },
  {
    id: "bmw-3-atasehir",
    name: "BMW 3 Series",
    district: "Ataşehir",
    city: "Istanbul",
    category: "family",
    accessMode: "KEY_EXCHANGE",
    year: 2023,
    mileage: 31400,
    image: "/vehicles/car-three.png",
    dailyPrice: 2100,
    hourlyPrice: 240,
    deposit: 5000,
    includedKmPerDay: 200,
    minAge: 25,
    minLicenseYears: 3,
    rating: 4.9,
    reviewsCount: 19,
    distance: "780 m",
    transmission: "Automatic",
    fuel: "Petrol",
    seats: 5,
    instantBook: false,
    ownerName: "Kerem Y.",
    pickupNote: "Barbaros Mah., Watergarden West Gate (meet owner with physical licence)",
    rules: { smoking: false, pets: false, abroad: false },
    location: { lat: 40.9923, lng: 29.1244 },
  },
  {
    id: "fiat-egea-uskudar",
    name: "Fiat Egea",
    district: "Üsküdar",
    city: "Istanbul",
    category: "city",
    accessMode: "CONNECT",
    year: 2023,
    mileage: 41200,
    image: "/vehicles/car-one.png",
    dailyPrice: 1180,
    hourlyPrice: 135,
    deposit: 2500,
    includedKmPerDay: 300,
    minAge: 21,
    minLicenseYears: 1,
    rating: 4.7,
    reviewsCount: 44,
    distance: "1.1 km",
    transmission: "Manual",
    fuel: "Petrol",
    seats: 5,
    instantBook: true,
    ownerName: "Burak T.",
    pickupNote: "Mimar Sinan Mah., Hakimiyeti Milliye Cad. (keyless 24/7 pickup)",
    rules: { smoking: false, pets: true, abroad: false },
    location: { lat: 41.0264, lng: 29.0153 },
  },
  {
    id: "hyundai-i20-sisli",
    name: "Hyundai i20",
    district: "Şişli",
    city: "Istanbul",
    category: "city",
    accessMode: "CONNECT",
    year: 2024,
    mileage: 19800,
    image: "/vehicles/car-two.png",
    dailyPrice: 1320,
    hourlyPrice: 155,
    deposit: 3000,
    includedKmPerDay: 250,
    minAge: 21,
    minLicenseYears: 1,
    rating: 4.8,
    reviewsCount: 31,
    distance: "1.3 km",
    transmission: "Automatic",
    fuel: "Petrol",
    seats: 5,
    instantBook: true,
    ownerName: "Deniz E.",
    pickupNote: "Halaskargazi Cad. No: 112 (Rentova Connect smartphone unlock)",
    rules: { smoking: false, pets: false, abroad: false },
    location: { lat: 41.0602, lng: 28.9877 },
  },
  {
    id: "volvo-xc40-bakirkoy",
    name: "Volvo XC40",
    district: "Bakırköy",
    city: "Istanbul",
    category: "suv",
    accessMode: "KEY_EXCHANGE",
    year: 2024,
    mileage: 14900,
    image: "/vehicles/car-three.png",
    dailyPrice: 2350,
    hourlyPrice: 265,
    deposit: 5500,
    includedKmPerDay: 200,
    minAge: 25,
    minLicenseYears: 3,
    rating: 4.9,
    reviewsCount: 15,
    distance: "2.4 km",
    transmission: "Automatic",
    fuel: "Hybrid",
    seats: 5,
    instantBook: false,
    ownerName: "Emre S.",
    pickupNote: "Ataköy 7-8-9. Kısım (owner handover or Marmaray station delivery)",
    rules: { smoking: false, pets: false, abroad: false },
    location: { lat: 40.9819, lng: 28.8721 },
  },
  {
    id: "renault-megane-kagithane",
    name: "Renault Megane",
    district: "Kağıthane",
    city: "Istanbul",
    category: "family",
    accessMode: "CONNECT",
    year: 2023,
    mileage: 36100,
    image: "/vehicles/car-one.png",
    dailyPrice: 1410,
    hourlyPrice: 165,
    deposit: 3000,
    includedKmPerDay: 250,
    minAge: 21,
    minLicenseYears: 2,
    rating: 4.6,
    reviewsCount: 22,
    distance: "2.7 km",
    transmission: "Automatic",
    fuel: "Petrol",
    seats: 5,
    instantBook: true,
    ownerName: "Okan B.",
    pickupNote: "Merkez Mah., Cendere Cad. No: 29 (24/7 keyless pickup)",
    rules: { smoking: false, pets: true, abroad: false },
    location: { lat: 41.0811, lng: 28.9722 },
  },
  {
    id: "toyota-yaris-fatih",
    name: "Toyota Yaris",
    district: "Fatih",
    city: "Istanbul",
    category: "commercial",
    accessMode: "CONNECT",
    year: 2024,
    mileage: 27400,
    image: "/vehicles/car-two.png",
    dailyPrice: 1290,
    hourlyPrice: 148,
    deposit: 2800,
    includedKmPerDay: 300,
    minAge: 21,
    minLicenseYears: 1,
    rating: 4.8,
    reviewsCount: 52,
    distance: "3.1 km",
    transmission: "Automatic",
    fuel: "Hybrid",
    seats: 5,
    instantBook: true,
    ownerName: "Yıldız Filo",
    pickupNote: "Vatan Cad., Aksaray Metro exit (fleet Rentova Connect zone)",
    rules: { smoking: false, pets: false, abroad: false },
    location: { lat: 41.0186, lng: 28.9497 },
  },
  {
    id: "peugeot-2008-beyoglu",
    name: "Peugeot 2008",
    district: "Beyoğlu",
    city: "Istanbul",
    category: "suv",
    accessMode: "KEY_EXCHANGE",
    year: 2023,
    mileage: 28900,
    image: "/vehicles/car-three.png",
    dailyPrice: 1720,
    hourlyPrice: 198,
    deposit: 4000,
    includedKmPerDay: 250,
    minAge: 23,
    minLicenseYears: 2,
    rating: 4.7,
    reviewsCount: 18,
    distance: "3.5 km",
    transmission: "Automatic",
    fuel: "Petrol",
    seats: 5,
    instantBook: false,
    ownerName: "Caner D.",
    pickupNote: "Cihangir Mah., Sıraselviler Cad. (in-person key exchange)",
    rules: { smoking: false, pets: false, abroad: false },
    location: { lat: 41.0351, lng: 28.9744 },
  },
  {
    id: "tesla-model-3-maltepe",
    name: "Tesla Model 3",
    district: "Maltepe",
    city: "Istanbul",
    category: "electric",
    accessMode: "CONNECT",
    year: 2025,
    mileage: 9800,
    image: "/vehicles/car-two.png",
    dailyPrice: 2480,
    hourlyPrice: 285,
    deposit: 6000,
    includedKmPerDay: 250,
    minAge: 25,
    minLicenseYears: 2,
    rating: 5.0,
    reviewsCount: 14,
    distance: "4.2 km",
    transmission: "Automatic",
    fuel: "Electric",
    seats: 5,
    instantBook: true,
    ownerName: "Zeynep M.",
    pickupNote: "Bağdat Cad., Küçükyalı (app unlock + supercharger card inside)",
    rules: { smoking: false, pets: false, abroad: false },
    location: { lat: 40.9357, lng: 29.1551 },
  },
];

export type VehicleSearchFilters = {
  location?: string;
  category?: string;
  accessMode?: AccessMode | "all";
  transmission?: string;
  fuel?: string;
  instantBook?: boolean;
  maxPrice?: number;
  sort?: "recommended" | "price_asc" | "rating_desc" | "distance_asc";
  coordinates?: Coordinates | null;
  radiusKm?: number;
};

/** Normalizes Turkish diacritics and casing so district/city queries match reliably. */
export function normalizeSearchText(value: string): string {
  return value
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function filterVehicles(list: Vehicle[], filters: VehicleSearchFilters = {}): Vehicle[] {
  const radiusKm = filters.radiusKm ?? 35;
  const parsedCoords = filters.coordinates ?? parseCoordinates(filters.location);

  let results = list.map((vehicle) => {
    if (!parsedCoords) return { vehicle, distanceKm: undefined as number | undefined };
    const distanceKm = distanceInKilometers(parsedCoords, vehicle.location);
    return {
      vehicle: { ...vehicle, distance: formatDistance(distanceKm) },
      distanceKm,
    };
  });

  if (parsedCoords) {
    results = results.filter((item) => (item.distanceKm ?? 0) <= radiusKm);
  } else if (filters.location) {
    const rawLocation = normalizeSearchText(filters.location);
    const primaryToken = rawLocation.split(",")[0]?.trim() ?? "";
    const isDefaultArea =
      rawLocation === "kadikoy, istanbul" ||
      rawLocation === "kadikoy,istanbul" ||
      rawLocation === "istanbul";

    if (isDefaultArea) {
      results = results.filter(({ vehicle }) => normalizeSearchText(vehicle.city) === "istanbul");
    } else if (primaryToken) {
      results = results.filter(({ vehicle }) => {
        const haystack = normalizeSearchText(`${vehicle.district} ${vehicle.city} ${vehicle.name}`);
        return haystack.includes(primaryToken);
      });
    }
  }

  if (filters.category && filters.category !== "all") {
    const normalizedCat = normalizeSearchText(filters.category);
    results = results.filter(({ vehicle }) => {
      if (normalizedCat === "electric") return vehicle.fuel === "Electric" || vehicle.category === "electric";
      return vehicle.category === normalizedCat;
    });
  }

  if (filters.accessMode && filters.accessMode !== "all") {
    results = results.filter(({ vehicle }) => vehicle.accessMode === filters.accessMode);
  }

  if (filters.transmission && filters.transmission !== "all") {
    const target = filters.transmission.toLowerCase();
    results = results.filter(({ vehicle }) => vehicle.transmission.toLowerCase() === target);
  }

  if (filters.fuel && filters.fuel !== "all") {
    const target = filters.fuel.toLowerCase();
    results = results.filter(({ vehicle }) => vehicle.fuel.toLowerCase() === target);
  }

  if (filters.instantBook) {
    results = results.filter(({ vehicle }) => vehicle.instantBook);
  }

  if (typeof filters.maxPrice === "number" && Number.isFinite(filters.maxPrice) && filters.maxPrice > 0) {
    results = results.filter(({ vehicle }) => vehicle.dailyPrice <= filters.maxPrice!);
  }

  const sortMode = filters.sort ?? (parsedCoords ? "distance_asc" : "recommended");
  if (sortMode === "distance_asc" && parsedCoords) {
    results.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
  } else if (sortMode === "price_asc") {
    results.sort((a, b) => a.vehicle.dailyPrice - b.vehicle.dailyPrice);
  } else if (sortMode === "rating_desc") {
    results.sort((a, b) => b.vehicle.rating - a.vehicle.rating);
  }

  return results.map((item) => item.vehicle);
}

export function getVehicle(id: string) {
  return vehicles.find((vehicle) => vehicle.id === id);
}
