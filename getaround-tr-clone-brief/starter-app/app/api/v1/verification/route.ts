import { NextResponse } from "next/server";
import { z } from "zod";

const fullVerificationSchema = z.object({
  documentType: z.enum(["DRIVING_LICENSE", "IDENTITY_CARD"]).default("DRIVING_LICENSE"),
  licenceNumber: z.string().trim().min(4).max(32).optional(),
  licenseFrontReady: z.boolean().optional(),
  licenseBackReady: z.boolean().optional(),
  idDocumentReady: z.boolean().optional(),
  selfieVerified: z.boolean().optional(),
});

let mockVerificationState: {
  status: "PENDING" | "IN_REVIEW" | "APPROVED";
  documentType: "DRIVING_LICENSE" | "IDENTITY_CARD" | null;
  licenseFrontReady: boolean;
  licenseBackReady: boolean;
  idDocumentReady: boolean;
  selfieVerified: boolean;
  updatedAt: string;
} = {
  status: "PENDING",
  documentType: null,
  licenseFrontReady: false,
  licenseBackReady: false,
  idDocumentReady: false,
  selfieVerified: false,
  updatedAt: new Date().toISOString(),
};

export async function GET() {
  return NextResponse.json({
    data: { ...mockVerificationState, provider: "mock" },
  });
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

  const parsed = fullVerificationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "INVALID_VERIFICATION", issues: parsed.error.flatten() } },
      { status: 422 },
    );
  }

  mockVerificationState = {
    status: "APPROVED",
    documentType: parsed.data.documentType,
    licenseFrontReady: parsed.data.licenseFrontReady ?? true,
    licenseBackReady: parsed.data.licenseBackReady ?? true,
    idDocumentReady: parsed.data.idDocumentReady ?? true,
    selfieVerified: parsed.data.selfieVerified ?? true,
    updatedAt: new Date().toISOString(),
  };

  return NextResponse.json(
    { data: { ...mockVerificationState, provider: "mock" } },
    { status: 201 },
  );
}
