"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { useAuth } from "./auth-provider";
import { useLocale } from "./locale-provider";

export function SiteHeader() {
  const { locale, toggleLocale, messages } = useLocale();
  const m = messages.navigation;
  const { user } = useAuth();
  const account = user ? (
    <Link className="button button-dark" href="/profile">
      {m.profile}
    </Link>
  ) : (
    <>
      <Link href="/login">{m.signIn}</Link>
      <Link className="button button-dark" href="/register">
        {m.signUp}
      </Link>
    </>
  );

  const localeLabel = locale === "en" ? "Language: English (switch to Turkish)" : "Dil: Türkçe (İngilizceye geç)";

  return (
    <header className="site-header">
      <Link className="brand" href="/" translate="no">
        Rentova
      </Link>
      <nav aria-label="Primary navigation">
        <Link href="/search">{m.cars}</Link>
        <Link href="/trips">{locale === "tr" ? "Yolculuklar" : "Trips"}</Link>
        <Link href="/trust">{locale === "tr" ? "Güven & Sigorta" : "Trust & Insurance"}</Link>
        <Link href="/owner">{m.owners}</Link>
        <Link href="/admin">{m.admin}</Link>
      </nav>
      <div className="account-actions">
        <button
          className="locale-button"
          type="button"
          onClick={toggleLocale}
          aria-label={localeLabel}
          title={localeLabel}
        >
          {locale.toUpperCase()}
        </button>
        {account}
      </div>
      <details className="mobile-navigation">
        <summary aria-label="Open navigation menu">
          <Menu aria-hidden="true" />
        </summary>
        <nav aria-label="Mobile navigation">
          <Link href="/search">{m.cars}</Link>
          <Link href="/trips">{locale === "tr" ? "Yolculuklar" : "Trips"}</Link>
          <Link href="/trust">{locale === "tr" ? "Güven & Sigorta" : "Trust & Insurance"}</Link>
          <Link href="/owner">{m.owners}</Link>
          <Link href="/admin">{m.admin}</Link>
          <button
            className="locale-button mobile-locale-button"
            type="button"
            onClick={toggleLocale}
            aria-label={localeLabel}
          >
            {locale === "en" ? "Switch to TR" : "EN'ye geç"}
          </button>
          {account}
        </nav>
      </details>
    </header>
  );
}
