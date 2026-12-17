import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import {
  getPurchaseByOrderId,
  getPurchaseWithProject,
  markPurchasePaid,
  setPurchaseInviteStatus,
} from "../../../project-sales";

export const runtime = "nodejs";

function verifySignature(orderId: string, paymentId: string, signature: string, secret: string) {
  const expected = createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

async function inviteBuyer(repository: string, username: string) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not configured.");

  const [owner, repo] = repository.split("/");
  const response = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/collaborators/${encodeURIComponent(username)}`,
    {
      method: "PUT",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ permission: "pull" }),
      cache: "no-store",
    },
  );
  return response.status === 201 || response.status === 204;
}

export async function POST(request: Request) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payment verification request." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid payment verification request." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const orderId = typeof input.orderId === "string" ? input.orderId : "";
  const paymentId = typeof input.paymentId === "string" ? input.paymentId : "";
  const signature = typeof input.signature === "string" ? input.signature : "";
  if (!orderId || !paymentId || !/^[a-f0-9]{64}$/i.test(signature)) {
    return NextResponse.json({ error: "Payment details are incomplete." }, { status: 400 });
  }
  if (!verifySignature(orderId, paymentId, signature, keySecret)) {
    return NextResponse.json({ error: "Payment signature is invalid." }, { status: 400 });
  }

  try {
    const purchase = await getPurchaseByOrderId(orderId);
    if (!purchase) return NextResponse.json({ error: "This payment order was not found." }, { status: 404 });

    const paymentResponse = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}` },
      cache: "no-store",
    });
    const paymentBody: unknown = await paymentResponse.json();
    if (
      !paymentResponse.ok ||
      typeof paymentBody !== "object" ||
      paymentBody === null ||
      !("status" in paymentBody) ||
      paymentBody.status !== "captured" ||
      !("order_id" in paymentBody) ||
      paymentBody.order_id !== orderId ||
      !("amount" in paymentBody) ||
      paymentBody.amount !== purchase.amount_paise ||
      !("currency" in paymentBody) ||
      paymentBody.currency !== "INR"
    ) {
      console.error(`Razorpay payment verification failed with status ${paymentResponse.status}.`);
      return NextResponse.json({ error: "Payment is not confirmed as captured. Contact support if money was deducted." }, { status: 409 });
    }

    await markPurchasePaid(orderId, paymentId);
    const fulfilledPurchase = await getPurchaseWithProject(orderId);
    if (!fulfilledPurchase) {
      return NextResponse.json({ error: "Payment was recorded, but project access could not be loaded. Contact support." }, { status: 503 });
    }

    let inviteSent = false;
    try {
      inviteSent = await inviteBuyer(fulfilledPurchase.repository, fulfilledPurchase.github_username);
      await setPurchaseInviteStatus(orderId, inviteSent ? "sent" : "failed");
    } catch (error) {
      console.error("Payment succeeded, but the GitHub invitation could not be sent.", error);
      await setPurchaseInviteStatus(orderId, "failed");
    }

    return NextResponse.json({
      paid: true,
      inviteSent,
      demoUrl: fulfilledPurchase.demo_url,
    });
  } catch (error) {
    console.error("Could not complete project access after payment.", error);
    return NextResponse.json({ error: "Payment was received, but access could not be confirmed. Contact support; do not pay again." }, { status: 503 });
  }
}
