"use client";

import Link from "next/link";
import { ArrowRight, Check, KeyRound, MapPin, ShieldCheck } from "lucide-react";
import type { Vehicle } from "../lib/vehicles";
import { useLocale } from "./locale-provider";
import { SearchPanel } from "./search-panel";
import { VehicleRow } from "./vehicle-row";

export function HomePageContent({ featuredVehicles }: { featuredVehicles: Vehicle[] }) {
  const { locale, messages } = useLocale();
  const home = messages.home;

  const categories =
    locale === "tr"
      ? [
          ["city", "Şehir"],
          ["suv", "SUV"],
          ["family", "Aile"],
          ["electric", "Elektrikli"],
          ["commercial", "Ticari"],
        ]
      : [
          ["city", "City"],
          ["suv", "SUV"],
          ["family", "Family"],
          ["electric", "Electric"],
          ["commercial", "Commercial"],
        ];

  const steps =
    locale === "tr"
      ? [
          { icon: MapPin, title: "Seç", text: "Konum ve zaman belirle." },
          { icon: ShieldCheck, title: "Doğrula", text: "Kimlik ve ehliyetini onayla." },
          { icon: KeyRound, title: "Sür", text: "Fotoğraflı teslimle yola çık." },
          { icon: Check, title: "İade et", text: "Yakıt ve kilometreyi kaydet." },
        ]
      : [
          { icon: MapPin, title: "Choose", text: "Set location and time." },
          { icon: ShieldCheck, title: "Verify", text: "Confirm identity and licence." },
          { icon: KeyRound, title: "Drive", text: "Check in with photos." },
          { icon: Check, title: "Return", text: "Record fuel and mileage." },
        ];

  return (
    <main>
      <section className="hero-grid">
        <div className="journey-panel">
          <h1>{home.title}</h1>
          <p className="hero-copy">{home.description}</p>
          <SearchPanel />
        </div>
        <div className="inventory-panel">
          <div className="section-heading inverse">
            <div>
              <h2>{home.nearbyTitle}</h2>
              <p>{home.nearbyDescription}</p>
            </div>
            <Link href="/search">
              {home.viewAll} <ArrowRight aria-hidden="true" />
            </Link>
          </div>
          <div className="vehicle-ledger">
            {featuredVehicles.map((vehicle, index) => (
              <VehicleRow key={vehicle.id} vehicle={vehicle} priority={index === 0} />
            ))}
          </div>
        </div>
        <div className="search-commitment">
          <strong>{home.readyPlan}</strong>
          <Link className="button button-dark" href="/search">
            {home.searchCars} <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="content-section categories-section">
        <div className="section-heading">
          <div>
            <h2>{home.categoriesTitle}</h2>
            <p>{home.categoriesSubtitle}</p>
          </div>
          <Link href="/search">
            {home.exploreInventory} <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className="category-ledger">
          {categories.map(([slug, label], index) => (
            <Link href={`/search?category=${slug}`} key={slug} className="category-entry">
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{label}</strong>
              <small>
                {locale === "tr" ? "Temsili envanter" : "Illustrative inventory"}
              </small>
              <ArrowRight aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="process-section">
        <div>
          <h2>{home.processTitle}</h2>
          <p>{home.processSubtitle}</p>
        </div>
        <ol>
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <li key={step.title}>
                <Icon />
                <strong>{step.title}</strong>
                <span>{step.text}</span>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="owner-section">
        <div>
          <h2>{home.ownerTitle}</h2>
          <p>{home.ownerSubtitle}</p>
        </div>
        <Link className="button button-lime" href="/owner">
          {home.ownerCta} <ArrowRight />
        </Link>
      </section>
    </main>
  );
}
