export const locales = ["en", "tr"] as const;
export type Locale = (typeof locales)[number];

const messages = {
  en: {
    navigation: {
      cars: "Cars",
      howItWorks: "How it works",
      owners: "For owners",
      admin: "Admin demo",
      help: "Help",
      signIn: "Sign in",
      signUp: "Create account",
      profile: "My profile",
    },
    home: {
      title: "Choose the car. Keep the freedom.",
      description: "Nearby cars from verified owners, available by the hour or day.",
      nearbyTitle: "Available near you",
      nearbyDescription: "Illustrative inventory for the MVP",
      viewAll: "View all",
      readyPlan: "Ready when your plans are.",
      searchCars: "Search cars",
      categoriesTitle: "Whatever moves you.",
      categoriesSubtitle: "Choose by the trip, not by the badge.",
      exploreInventory: "Explore inventory",
      processTitle: "One clear route from search to return.",
      processSubtitle: "Each step records what matters, so renters and owners always know what happens next.",
      ownerTitle: "Your car can work around your calendar.",
      ownerSubtitle: "Set availability, approve requests and track earnings from one owner workspace.",
      ownerCta: "Open owner workspace",
    },
    search: {
      pickupLocation: "Pick-up location",
      useMyLocation: "Use my location",
      locating: "Locating…",
      updateSearch: "Update search",
      vehicleType: "Vehicle type",
      transmission: "Transmission",
      instantBooking: "Instant booking",
      moreFilters: "More filters",
      carsNearby: "cars nearby",
      sortedByGps: "Sorted by GPS distance",
      liveInventory: "Live API inventory",
      noCarsTitle: "No cars found nearby",
      noCarsDesc: "Try a typed location or reset your active filters.",
      clearFilters: "Reset filters",
    },
  },
  tr: {
    navigation: {
      cars: "Araçlar",
      howItWorks: "Nasıl çalışır",
      owners: "Araç sahipleri",
      admin: "Operasyon",
      help: "Yardım",
      signIn: "Giriş yap",
      signUp: "Hesap oluştur",
      profile: "Profilim",
    },
    home: {
      title: "Aracını seç. Özgürlüğün sende kalsın.",
      description: "Doğrulanmış sahiplerden yakındaki araçları saatlik veya günlük kirala.",
      nearbyTitle: "Yakınındaki araçlar",
      nearbyDescription: "MVP için temsili envanter",
      viewAll: "Tümünü gör",
      readyPlan: "Planların hazır olduğunda araç da hazır.",
      searchCars: "Araç ara",
      categoriesTitle: "İhtiyacına göre seç.",
      categoriesSubtitle: "Rozete göre değil, yolculuğuna göre karar ver.",
      exploreInventory: "Envanteri incele",
      processTitle: "Aramadan iadeye net bir akış.",
      processSubtitle: "Her adım kayıt altındadır; kiralayan da araç sahibi de sıradaki adımı bilir.",
      ownerTitle: "Aracın takvimine göre kazanç sağlasın.",
      ownerSubtitle: "Tek panelden uygunluk belirle, talepleri onayla ve kazancını takip et.",
      ownerCta: "Araç sahibi panelini aç",
    },
    search: {
      pickupLocation: "Teslim alma konumu",
      useMyLocation: "Konumumu kullan",
      locating: "Konum alınıyor…",
      updateSearch: "Aramayı güncelle",
      vehicleType: "Araç tipi",
      transmission: "Vites",
      instantBooking: "Anında rezervasyon",
      moreFilters: "Diğer filtreler",
      carsNearby: "araç bulundu",
      sortedByGps: "GPS mesafesine göre sıralı",
      liveInventory: "Canlı API envanteri",
      noCarsTitle: "Yakında araç bulunamadı",
      noCarsDesc: "Farklı bir konum yazın veya filtreleri sıfırlayın.",
      clearFilters: "Filtreleri sıfırla",
    },
  },
} satisfies Record<Locale, unknown>;

export function getMessages(locale: Locale = "en") {
  return messages[locale];
}

export function formatCurrency(value: number, locale: Locale = "tr") {
  return new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-GB", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(value);
}
