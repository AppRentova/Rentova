import { NextResponse } from "next/server";
import { paymentRequestSchema } from "../../../../lib/validation";

type PaymentResult = {
  id: string;
  bookingId: string;
  amount: number;
  currency: "TRY";
  status: "AUTHORIZED";
  provider: "mock";
  idempotencyKey: string;
};

const paymentIdempotencyStore = new Map<string, PaymentResult>();

export async function POST(request: Request) {
  const key = request.headers.get("idempotency-key")?.trim();
  if (!key) {
    return NextResponse.json(
      {
        error: {
          code: "IDEMPOTENCY_KEY_REQUIRED",
          message: "Provide the Idempotency-Key header",
        },
      },
      { status: 400 },
    );
  }

  const existing = paymentIdempotencyStore.get(key);
  if (existing) {
    return NextResponse.json({ data: existing, meta: { idempotentReplay: true } });
  }

  let body: unknown = {};
  const rawBody = await request.text();
  if (rawBody.trim()) {
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { error: { code: "INVALID_JSON", message: "Request body must be valid JSON" } },
        { status: 400 },
      );
    }
    const parsed = paymentRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: { code: "INVALID_PAYMENT", issues: parsed.error.flatten() } },
        { status: 422 },
      );
    }
    const payment: PaymentResult = {
      id: `pay_${key.slice(0, 8)}`,
      bookingId: parsed.data.bookingId,
      amount: parsed.data.amount,
      currency: parsed.data.currency,
      status: "AUTHORIZED",
      provider: "mock",
      idempotencyKey: key,
    };
    paymentIdempotencyStore.set(key, payment);
    return NextResponse.json({ data: payment });
  }

  return NextResponse.json({
    data: { status: "AUTHORIZED", provider: "mock", idempotencyKey: key },
  });
}
