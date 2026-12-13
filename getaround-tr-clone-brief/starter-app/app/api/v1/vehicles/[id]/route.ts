import { NextResponse } from "next/server";
import { getManagedVehicle } from "../../../../../lib/admin-store";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const vehicle = getManagedVehicle(id);
  if (!vehicle || vehicle.moderationStatus !== "ACTIVE") {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Vehicle not found" } },
      { status: 404 },
    );
  }

  return NextResponse.json({
    data: {
      ...vehicle,
      reviews: vehicle.reviews.filter((r) => !r.hidden),
    },
    meta: { provider: "mock" },
  });
}
