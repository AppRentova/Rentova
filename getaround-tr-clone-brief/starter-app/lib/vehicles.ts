import { distanceInKilometers, formatDistance, parseCoordinates, type Coordinates } from "./geo";

export type VehicleCategory = "city" | "suv" | "family" | "electric" | "commercial";
export type AccessMode = "CONNECT" | "KEY_EXCHANGE";

export type VehicleReview = {
  id: string;
  author: string;
  date: string;
  rating: number;
  tripSummary: string;
  comment: string;
  tags: string[];
  hidden?: boolean;
};

export type Vehicle = {
  id: string;
  name: string;
  district: string;
  city: string;
  category: VehicleCategory;
  accessMode: AccessMode;
  reservedParking: boolean;
  year: number;
  mileage: number;
  mileageRange: string;
  image: string;
  images: string[];
  dailyPrice: number;
  hourlyPrice: number;
  deposit: number;
  includedKmPerDay: number;
  freeCancellationHours: number;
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
  isProOwner: boolean;
  ownerProgram?: string;
  ownerRating: number;
  ownerReviewsCount: number;
  pickupNote: string;
  description: string;
  equipment: string[];
  rules: { smoking: boolean; pets: boolean; abroad: boolean };
  reviews: VehicleReview[];
  location: Coordinates;
};

const BASE_REVIEWS: VehicleReview[] = [
  {
    id: "rev_1",
    author: "Elif P.",
    date: "3 Nov 2026",
    rating: 5,
    tripSummary: "9-hour rental in November 2026",
    comment: "Clean car, smooth contactless unlock and clear parking instructions on return.",
    tags: ["Clear instructions", "Clean car", "Matched the listing", "Car in good condition"],
  },
  {
    id: "rev_2",
    author: "Can K.",
    date: "21 Oct 2026",
    rating: 5,
    tripSummary: "2-day rental in October 2026",
    comment: "Fuel efficient in city traffic and easy pickup right on schedule.",
    tags: ["Clean car", "Car in good condition"],
  },
  {
    id: "rev_3",
    author: "Merve T.",
    date: "12 Oct 2026",
    rating: 4,
    tripSummary: "1-day rental in October 2026",
    comment: "Great vehicle condition, check-in photo flow took under two minutes.",
    tags: ["Clear instructions", "Matched the listing"],
  },
];

export const vehicles: Vehicle[] = [
  {
    id: "renault-clio-kadikoy",
    name: "Renault Clio",
    district: "Kadıköy",
    city: "Istanbul",
    category: "city",
    accessMode: "CONNECT",
    reservedParking: true,
    year: 2024,
    mileage: 24500,
    mileageRange: "0-50,000 km",
    image: "/vehicles/car-one.png",
    images: ["/vehicles/car-one.png", "/vehicles/car-two.png", "/vehicles/car-three.png"],
    dailyPrice: 1250,
    hourlyPrice: 145,
    deposit: 3000,
    includedKmPerDay: 250,
    freeCancellationHours: 48,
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
    isProOwner: false,
    ownerRating: 4.9,
    ownerReviewsCount: 64,
    pickupNote: "Caferağa Mah., Moda Cad. No: 42 (unlocked via Rentova Connect)",
    description:
      "Non-smoking compact hatchback inspected and cleaned regularly. Ideal for Kadıköy city errands and weekend trips across Istanbul with smooth automatic transmission, Apple CarPlay and dedicated return parking.",
    equipment: ["Cruise control", "Bluetooth audio", "GPS", "Air conditioning", "Apple CarPlay", "Android Auto"],
    rules: { smoking: false, pets: false, abroad: false },
    reviews: BASE_REVIEWS,
    location: { lat: 40.9906, lng: 29.0271 },
  },
  {
    id: "toyota-corolla-besiktas",
    name: "Toyota Corolla Cross",
    district: "Beşiktaş",
    city: "Istanbul",
    category: "suv",
    accessMode: "CONNECT",
    reservedParking: true,
    year: 2024,
    mileage: 18200,
    mileageRange: "0-50,000 km",
    image: "/vehicles/car-two.png",
    images: ["/vehicles/car-two.png", "/vehicles/car-three.png", "/vehicles/car-one.png"],
    dailyPrice: 1480,
    hourlyPrice: 175,
    deposit: 3500,
    includedKmPerDay: 250,
    freeCancellationHours: 48,
    minAge: 23,
    minLicenseYears: 2,
    rating: 4.8,
    reviewsCount: 29,
    distance: "620 m",
    transmission: "Automatic",
    fuel: "Hybrid",
    seats: 5,
    instantBook: true,
    ownerName: "Selin Mobility",
    isProOwner: true,
    ownerProgram: "Rentova Partner Fleet",
    ownerRating: 4.8,
    ownerReviewsCount: 412,
    pickupNote: "Sinanpaşa Mah., Ihlamurdere Cad. No: 18 (keys in glovebox)",
    description:
      "Spacious hybrid crossover maintained on a professional schedule. Low fuel consumption in urban traffic, spacious trunk for weekend luggage, and reserved parking spot in Beşiktaş.",
    equipment: ["Cruise control", "Bluetooth audio", "GPS", "Air conditioning", "Apple CarPlay", "Android Auto"],
    rules: { smoking: false, pets: true, abroad: false },
    reviews: BASE_REVIEWS,
    location: { lat: 41.0433, lng: 29.0094 },
  },
  {
    id: "bmw-3-atasehir",
    name: "BMW 3 Series",
    district: "Ataşehir",
    city: "Istanbul",
    category: "family",
    accessMode: "KEY_EXCHANGE",
    reservedParking: false,
    year: 2023,
    mileage: 31400,
    mileageRange: "0-50,000 km",
    image: "/vehicles/car-three.png",
    images: ["/vehicles/car-three.png", "/vehicles/car-two.png", "/vehicles/car-one.png"],
    dailyPrice: 2100,
    hourlyPrice: 240,
    deposit: 5000,
    includedKmPerDay: 200,
    freeCancellationHours: 48,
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
    isProOwner: false,
    ownerRating: 4.9,
    ownerReviewsCount: 34,
    pickupNote: "Barbaros Mah., Watergarden West Gate (meet owner with physical licence)",
    description:
      "Well-kept executive sedan for business travel or highway journeys. Handed over in person at Watergarden West Gate after quick physical driving licence inspection.",
    equipment: ["Cruise control", "Bluetooth audio", "GPS", "Air conditioning", "Apple CarPlay"],
    rules: { smoking: false, pets: false, abroad: false },
    reviews: BASE_REVIEWS,
    location: { lat: 40.9923, lng: 29.1244 },
  },
  {
    id: "fiat-egea-uskudar",
    name: "Fiat Egea",
    district: "Üsküdar",
    city: "Istanbul",
    category: "city",
    accessMode: "CONNECT",
    reservedParking: false,
    year: 2023,
    mileage: 41200,
    mileageRange: "0-50,000 km",
    image: "/vehicles/car-one.png",
    images: ["/vehicles/car-one.png", "/vehicles/car-three.png", "/vehicles/car-two.png"],
    dailyPrice: 1180,
    hourlyPrice: 135,
    deposit: 2500,
    includedKmPerDay: 300,
    freeCancellationHours: 48,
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
    isProOwner: false,
    ownerRating: 4.7,
    ownerReviewsCount: 51,
    pickupNote: "Mimar Sinan Mah., Hakimiyeti Milliye Cad. (keyless 24/7 pickup)",
    description:
      "Economical manual hatchback with generous 300 km daily allowance and 24/7 keyless Rentova Connect access near Üsküdar Marmaray.",
    equipment: ["Bluetooth audio", "Air conditioning", "USB-C fast charge"],
    rules: { smoking: false, pets: true, abroad: false },
    reviews: BASE_REVIEWS,
    location: { lat: 41.0264, lng: 29.0153 },
  },
  {
    id: "hyundai-i20-sisli",
    name: "Hyundai i20",
    district: "Şişli",
    city: "Istanbul",
    category: "city",
    accessMode: "CONNECT",
    reservedParking: true,
    year: 2024,
    mileage: 19800,
    mileageRange: "0-50,000 km",
    image: "/vehicles/car-two.png",
    images: ["/vehicles/car-two.png", "/vehicles/car-one.png", "/vehicles/car-three.png"],
    dailyPrice: 1320,
    hourlyPrice: 155,
    deposit: 3000,
    includedKmPerDay: 250,
    freeCancellationHours: 48,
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
    isProOwner: false,
    ownerRating: 4.8,
    ownerReviewsCount: 47,
    pickupNote: "Halaskargazi Cad. No: 112 (Rentova Connect smartphone unlock)",
    description:
      "Nimble city hatchback with rear camera, Apple CarPlay and dedicated garage return spot in Şişli.",
    equipment: ["Cruise control", "Bluetooth audio", "Air conditioning", "Apple CarPlay", "Android Auto"],
    rules: { smoking: false, pets: false, abroad: false },
    reviews: BASE_REVIEWS,
    location: { lat: 41.0602, lng: 28.9877 },
  },
  {
    id: "volvo-xc40-bakirkoy",
    name: "Volvo XC40",
    district: "Bakırköy",
    city: "Istanbul",
    category: "suv",
    accessMode: "KEY_EXCHANGE",
    reservedParking: true,
    year: 2024,
    mileage: 14900,
    mileageRange: "0-50,000 km",
    image: "/vehicles/car-three.png",
    images: ["/vehicles/car-three.png", "/vehicles/car-one.png", "/vehicles/car-two.png"],
    dailyPrice: 2350,
    hourlyPrice: 265,
    deposit: 5500,
    includedKmPerDay: 200,
    freeCancellationHours: 48,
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
    isProOwner: false,
    ownerRating: 4.9,
    ownerReviewsCount: 28,
    pickupNote: "Ataköy 7-8-9. Kısım (owner handover or Marmaray station delivery)",
    description:
      "Premium hybrid SUV with adaptive cruise control, safety suite and flexible Bakırköy Marmaray hand-off.",
    equipment: ["Cruise control", "Bluetooth audio", "GPS", "Air conditioning", "Apple CarPlay", "Android Auto"],
    rules: { smoking: false, pets: false, abroad: false },
    reviews: BASE_REVIEWS,
    location: { lat: 40.9819, lng: 28.8721 },
  },
  {
    id: "renault-megane-kagithane",
    name: "Renault Megane",
    district: "Kağıthane",
    city: "Istanbul",
    category: "family",
    accessMode: "CONNECT",
    reservedParking: false,
    year: 2023,
    mileage: 36100,
    mileageRange: "0-50,000 km",
    image: "/vehicles/car-one.png",
    images: ["/vehicles/car-one.png", "/vehicles/car-two.png", "/vehicles/car-three.png"],
    dailyPrice: 1410,
    hourlyPrice: 165,
    deposit: 3000,
    includedKmPerDay: 250,
    freeCancellationHours: 48,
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
    isProOwner: false,
    ownerRating: 4.6,
    ownerReviewsCount: 26,
    pickupNote: "Merkez Mah., Cendere Cad. No: 29 (24/7 keyless pickup)",
    description:
      "Comfortable family sedan with large luggage capacity, ideal for airport runs and weekend road trips.",
    equipment: ["Cruise control", "Bluetooth audio", "Air conditioning", "Android Auto"],
    rules: { smoking: false, pets: true, abroad: false },
    reviews: BASE_REVIEWS,
    location: { lat: 41.0811, lng: 28.9722 },
  },
  {
    id: "toyota-yaris-fatih",
    name: "Toyota Yaris",
    district: "Fatih",
    city: "Istanbul",
    category: "commercial",
    accessMode: "CONNECT",
    reservedParking: true,
    year: 2024,
    mileage: 54200,
    mileageRange: "50-100,000 km",
    image: "/vehicles/car-two.png",
    images: ["/vehicles/car-two.png", "/vehicles/car-three.png", "/vehicles/car-one.png"],
    dailyPrice: 1290,
    hourlyPrice: 148,
    deposit: 2800,
    includedKmPerDay: 300,
    freeCancellationHours: 48,
    minAge: 21,
    minLicenseYears: 1,
    rating: 4.8,
    reviewsCount: 52,
    distance: "3.1 km",
    transmission: "Automatic",
    fuel: "Hybrid",
    seats: 5,
    instantBook: true,
    ownerName: "Yıldız Filo A.Ş.",
    isProOwner: true,
    ownerProgram: "Rentova Partner Fleet",
    ownerRating: 4.8,
    ownerReviewsCount: 1290,
    pickupNote: "Vatan Cad., Aksaray Metro exit (fleet Rentova Connect zone)",
    description:
      "Fleet-serviced hybrid compact with 300 km daily allowance, inspected and sanitized multiple times per week.",
    equipment: ["Cruise control", "Bluetooth audio", "GPS", "Air conditioning", "Apple CarPlay", "Android Auto"],
    rules: { smoking: false, pets: false, abroad: false },
    reviews: BASE_REVIEWS,
    location: { lat: 41.0186, lng: 28.9497 },
  },
  {
    id: "peugeot-2008-beyoglu",
    name: "Peugeot 2008",
    district: "Beyoğlu",
    city: "Istanbul",
    category: "suv",
    accessMode: "KEY_EXCHANGE",
    reservedParking: false,
    year: 2023,
    mileage: 28900,
    mileageRange: "0-50,000 km",
    image: "/vehicles/car-three.png",
    images: ["/vehicles/car-three.png", "/vehicles/car-two.png", "/vehicles/car-one.png"],
    dailyPrice: 1720,
    hourlyPrice: 198,
    deposit: 4000,
    includedKmPerDay: 250,
    freeCancellationHours: 48,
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
    isProOwner: false,
    ownerRating: 4.7,
    ownerReviewsCount: 21,
    pickupNote: "Cihangir Mah., Sıraselviler Cad. (in-person key exchange)",
    description:
      "Elevated compact SUV in central Beyoğlu with panoramic visibility and modern cockpit.",
    equipment: ["Cruise control", "Bluetooth audio", "Air conditioning", "Apple CarPlay"],
    rules: { smoking: false, pets: false, abroad: false },
    reviews: BASE_REVIEWS,
    location: { lat: 41.0351, lng: 28.9744 },
  },
  {
    id: "tesla-model-3-maltepe",
    name: "Tesla Model 3",
    district: "Maltepe",
    city: "Istanbul",
    category: "electric",
    accessMode: "CONNECT",
    reservedParking: true,
    year: 2025,
    mileage: 9800,
    mileageRange: "0-50,000 km",
    image: "/vehicles/car-two.png",
    images: ["/vehicles/car-two.png", "/vehicles/car-three.png", "/vehicles/car-one.png"],
    dailyPrice: 2480,
    hourlyPrice: 285,
    deposit: 6000,
    includedKmPerDay: 250,
    freeCancellationHours: 48,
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
    isProOwner: true,
    ownerProgram: "Rentova EV Fleet",
    ownerRating: 5.0,
    ownerReviewsCount: 84,
    pickupNote: "Bağdat Cad., Küçükyalı (app unlock + supercharger card inside)",
    description:
      "All-electric Model 3 with Autopilot cruise assist, built-in navigation and reserved charging bay in Maltepe.",
    equipment: ["Cruise control", "Bluetooth audio", "GPS", "Air conditioning"],
    rules: { smoking: false, pets: false, abroad: false },
    reviews: BASE_REVIEWS,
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
