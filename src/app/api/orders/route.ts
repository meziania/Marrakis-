import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { recordOrder } from "@/lib/store";

export async function POST(request: Request) {
  const ip = clientIp(
    request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip"),
  );
  if (!rateLimit(`order:${ip}`, 8, 10 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: "Too many orders. Try again shortly." },
      { status: 429 },
    );
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      productId?: string;
      quantity?: number;
      items?: Parameters<typeof recordOrder>[0]["items"];
    };
    const saved = await recordOrder({
      name: body.name ?? "",
      phone: body.phone ?? "",
      email: body.email ?? "",
      productId: body.productId ?? "",
      items: body.items,
      quantity: body.quantity ?? 1,
    });
    return NextResponse.json({
      ok: true,
      orderId: saved.order.id,
      total: saved.order.total,
    });
  } catch (error) {
    const conflict =
      error instanceof Error && error.message === "Price changed.";
    return NextResponse.json(
      {
        ok: false,
        error: conflict ? "Price changed." : "Could not save order.",
      },
      { status: conflict ? 409 : 400 },
    );
  }
}
