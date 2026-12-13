"use client";

import { OwnerListingWizard } from "../../../components/owner-listing-wizard";
import { useAuth } from "../../../components/auth-provider";

export default function OwnerListPage() {
  const { user } = useAuth();

  if (!user) {
    return (
      <main className="page-shell">
        <h1 className="page-title">Please sign in to list your car</h1>
        <p>You need to be signed in before you can list your vehicle on Rentova.</p>
      </main>
    );
  }

  return <OwnerListingWizard ownerId={user.id} />;
}