import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createPendingPurchase, getProjectSale } from "../../../project-sales";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret || !process.env.GITHUB_TOKEN) {
    return NextResponse.json({ error: "Razorpay or GitHub access is not configured on this server." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const projectKey = typeof input.projectKey === "string" ? input.projectKey.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const githubUsername = typeof input.githubUsername === "string" ? input.githubUsername.trim() : "";

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(projectKey)) {
    return NextResponse.json({ error: "Invalid project." }, { status: 400 });
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (!/^[A-Za-z0-9-]{1,39}$/.test(githubUsername)) {
    return NextResponse.json({ error: "Enter a valid GitHub username." }, { status: 400 });
  }

  try {
    const sale = await getProjectSale(projectKey);
    if (!sale || !sale.listed || sale.pricePaise <= 0 || !sale.repositoryPrivate) {
      return NextResponse.json({ error: "This paid project is not available." }, { status: 404 });
    }

    const purchaseId = randomUUID();
    const razorpayResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: sale.pricePaise,
        currency: "INR",
        receipt: purchaseId,
        notes: { projectKey: sale.projectKey },
      }),
      cache: "no-store",
    });

    const orderBody: unknown = await razorpayResponse.json();
    if (
      !razorpayResponse.ok ||
      typeof orderBody !== "object" ||
      orderBody === null ||
      !("id" in orderBody) ||
      typeof orderBody.id !== "string"
    ) {
      console.error(`Razorpay order creation failed with status ${razorpayResponse.status}.`);
      return NextResponse.json({ error: "Could not start payment. Please try again." }, { status: 502 });
    }

    await createPendingPurchase(purchaseId, projectKey, sale.repository, sale.demoUrl, email, githubUsername, sale.pricePaise, orderBody.id);
    return NextResponse.json({
      keyId,
      orderId: orderBody.id,
      amount: sale.pricePaise,
      currency: "INR",
      projectName: sale.title,
    });
  } catch (error) {
    console.error("Could not create project purchase.", error);
    return NextResponse.json({ error: "Checkout is temporarily unavailable." }, { status: 503 });
  }
}
