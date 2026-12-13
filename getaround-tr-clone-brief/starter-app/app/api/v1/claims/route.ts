import { NextResponse } from "next/server";
import { z } from "zod";

const claimSchema = z.object({
  tripId: z.string().min(1),
  reportedBy: z.enum(["RENTER", "OWNER"]).default("RENTER"),
  description: z.string().trim().min(10, "Describe the incident (at least 10 characters)"),
  distantPhotoName: z.string().trim().min(1, "Distant overview photo is required"),
  closeupPhotoName: z.string().trim().min(1, "Close-up detail photo is required"),
});

type StoredClaim = z.infer<typeof claimSchema> & {
  id: string;
  status: "OPEN";
  deadlineNote: string;
  createdAt: string;
};

const claimsStore: StoredClaim[] = [];

export async function GET() {
  return NextResponse.json({ data: claimsStore, meta: { provider: "mock" } });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_JSON", message: "Request body must be valid JSON" } },
      { status: 400 },
    );
  }

  const parsed = claimSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "INVALID_CLAIM", issues: parsed.error.flatten() } },
      { status: 422 },
    );
  }

  const claim: StoredClaim = {
    id: `clm_${crypto.randomUUID().slice(0, 8)}`,
    ...parsed.data,
    status: "OPEN",
    deadlineNote: "Logged within 5-business-day incident reporting window.",
    createdAt: new Date().toISOString(),
  };
  claimsStore.unshift(claim);

  return NextResponse.json({ data: claim }, { status: 201 });
}
